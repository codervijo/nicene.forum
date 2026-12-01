// v1.C — server-side handler for POST /api/join, kept outside functions/
// so it is unit-testable (src/__tests__/join-handler.test.ts).
import { joinRequestSchema } from "./join";

/** Minimal slice of the D1 API this handler uses. */
export interface D1Like {
  prepare(sql: string): { bind(...values: unknown[]): { run(): Promise<unknown> } };
}

export interface JoinEnv {
  DB?: D1Like;
  TURNSTILE_SECRET_KEY?: string;
  /** v1.D — Pages service binding → Worker `nicene-forum-notify` (workers/notify/). */
  NOTIFY?: { fetch(input: Request | string, init?: RequestInit): Promise<Response> };
}

const MAX_BODY_BYTES = 16_384;
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export async function verifyTurnstile(
  secret: string,
  token: string,
  ip: string | null,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  try {
    const res = await fetchImpl(SITEVERIFY, { method: "POST", body: form });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function handleJoin(
  request: Request,
  env: JoinEnv,
  fetchImpl: typeof fetch = fetch,
  waitUntil?: (p: Promise<unknown>) => void,
): Promise<Response> {
  if (!env.DB || !env.TURNSTILE_SECRET_KEY) {
    return json(503, { error: "Requests are temporarily unavailable. Please try again later." });
  }
  const length = Number(request.headers.get("Content-Length") ?? "0");
  if (length > MAX_BODY_BYTES) return json(413, { error: "Your request is too long." });

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json(413, { error: "Your request is too long." });
    body = JSON.parse(raw);
    if (typeof body !== "object" || body === null || Array.isArray(body)) throw new Error();
  } catch {
    return json(400, { error: "Your request could not be read. Please try again." });
  }

  const { turnstileToken, ...fields } = body;
  const parsed = joinRequestSchema.safeParse(fields);
  if (!parsed.success) {
    return json(400, { error: parsed.error.issues[0]?.message ?? "Please check your details." });
  }
  if (typeof turnstileToken !== "string" || !turnstileToken) {
    return json(400, { error: "Please complete the verification check." });
  }
  const ip = request.headers.get("CF-Connecting-IP");
  if (!(await verifyTurnstile(env.TURNSTILE_SECRET_KEY, turnstileToken, ip, fetchImpl))) {
    return json(403, { error: "Verification failed. Please refresh the page and try again." });
  }

  const r = parsed.data;
  const id = crypto.randomUUID();
  try {
    await env.DB.prepare(
      `INSERT INTO join_requests (id, name, email, location, tradition, area, message, source)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(id, r.name, r.email, r.location, r.tradition, r.area, r.message, r.source)
      .run();
  } catch {
    return json(500, { error: "Your request could not be saved. Please try again shortly." });
  }
  if (env.NOTIFY) {
    const { website: _honeypot, ...stored } = r;
    const p = notifyAdmin(env.NOTIFY, { id, ...stored });
    if (waitUntil) waitUntil(p);
    else await p;
  }
  return json(200, { ok: true });
}

/** v1.D — best-effort admin email via the notify Worker; never throws. */
async function notifyAdmin(notify: NonNullable<JoinEnv["NOTIFY"]>, payload: Record<string, string>) {
  try {
    const res = await notify.fetch("https://notify/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) console.error(`notify: worker responded ${res.status}`);
  } catch (e) {
    console.error("notify: request failed", e);
  }
}
