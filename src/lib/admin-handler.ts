// v1.E — server-side handlers for /api/admin/* (Cloudflare Pages Functions),
// kept outside functions/ so they are unit-testable
// (src/__tests__/admin-handler.test.ts).
//
// Auth is defense in depth: Cloudflare Access guards nicene.forum/admin* and
// /api/admin*, but *.pages.dev and preview URLs bypass Access, so every
// request must carry a valid Access JWT (Cf-Access-Jwt-Assertion) signed by
// the team's keys, for this app's AUD, whose email is on ADMIN_EMAILS.
//
// Bindings (Pages project → Settings → Variables and secrets / Bindings):
//   DB                  D1 database (migrations/0001_join_requests.sql)
//   ACCESS_TEAM_DOMAIN  e.g. "<team>.cloudflareaccess.com"
//   ACCESS_AUD          Access application's Audience (AUD) tag
//   ADMIN_EMAILS        comma-separated allowlist (case-insensitive)

export const requestStatuses = ["pending", "invited", "declined"] as const;
export type RequestStatus = (typeof requestStatuses)[number];

export interface JoinRequestRow {
  id: string;
  created_at: string;
  name: string;
  email: string;
  location: string;
  tradition: string;
  area: string;
  message: string;
  source: "join" | "gathering";
  status: RequestStatus;
  invited_at: string | null;
}

/** Minimal slice of the D1 API these handlers use. */
export interface AdminD1Like {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      all<T = unknown>(): Promise<{ results: T[] }>;
      run(): Promise<unknown>;
      first<T = unknown>(): Promise<T | null>;
    };
  };
}

export interface AdminEnv {
  DB?: AdminD1Like;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ADMIN_EMAILS?: string;
}

export interface AdminDeps {
  fetch?: typeof fetch;
  /** Milliseconds since epoch (injectable for tests). */
  now?: () => number;
}

export const LIST_LIMIT = 500;
const MAX_BODY_BYTES = 1024;
const CLOCK_SKEW_S = 60;
const JWKS_REFETCH_COOLDOWN_MS = 30_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const COLUMNS =
  "id, created_at, name, email, location, tradition, area, message, source, status, invited_at";

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

// ---------------------------------------------------------------- JWT / JWKS

type JwksCache = { domain: string; keys: Map<string, CryptoKey>; fetchedAt: number };
let jwksCache: JwksCache | null = null;

/** Test hook: forget the per-isolate JWKS cache. */
export function resetJwksCache(): void {
  jwksCache = null;
}

function normalizeDomain(raw: string): string {
  return raw.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

function b64urlToBytes(s: string): Uint8Array<ArrayBuffer> {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=");
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function decodeJson(part: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(new TextDecoder().decode(b64urlToBytes(part)));
    return typeof v === "object" && v !== null && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

async function fetchJwks(domain: string, fetchImpl: typeof fetch, now: number): Promise<JwksCache> {
  const res = await fetchImpl(`https://${domain}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`JWKS fetch failed: ${res.status}`);
  const data = (await res.json()) as { keys?: Array<JsonWebKey & { kid?: string }> };
  const keys = new Map<string, CryptoKey>();
  for (const jwk of data.keys ?? []) {
    if (jwk.kty !== "RSA" || typeof jwk.kid !== "string") continue;
    try {
      const key = await crypto.subtle.importKey(
        "jwk",
        { kty: jwk.kty, n: jwk.n, e: jwk.e },
        { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
        false,
        ["verify"],
      );
      keys.set(jwk.kid, key);
    } catch {
      // skip malformed keys
    }
  }
  return { domain, keys, fetchedAt: now };
}

async function getKey(
  domain: string,
  kid: string,
  fetchImpl: typeof fetch,
  now: number,
): Promise<CryptoKey | null> {
  if (!jwksCache || jwksCache.domain !== domain) {
    jwksCache = await fetchJwks(domain, fetchImpl, now);
    return jwksCache.keys.get(kid) ?? null;
  }
  const cached = jwksCache.keys.get(kid);
  if (cached) return cached;
  // Unknown kid: keys may have rotated — refetch once (rate-limited so forged
  // kids can't turn every request into a JWKS fetch).
  if (now - jwksCache.fetchedAt < JWKS_REFETCH_COOLDOWN_MS) return null;
  jwksCache = await fetchJwks(domain, fetchImpl, now);
  return jwksCache.keys.get(kid) ?? null;
}

type AuthResult = { ok: true; email: string } | { ok: false; response: Response };

function parseAllowlist(raw: string): Set<string> {
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

/** Verify the Access JWT on `request` and check the admin allowlist. */
export async function authorizeAdmin(
  request: Request,
  env: AdminEnv,
  deps: AdminDeps = {},
): Promise<AuthResult> {
  const fetchImpl = deps.fetch ?? fetch;
  const nowMs = (deps.now ?? Date.now)();
  const deny = (status: number, error: string): AuthResult => ({
    ok: false,
    response: json(status, { error }),
  });

  const domain = normalizeDomain(env.ACCESS_TEAM_DOMAIN ?? "");
  const aud = (env.ACCESS_AUD ?? "").trim();
  const allow = parseAllowlist(env.ADMIN_EMAILS ?? "");
  if (!env.DB || !domain || !aud || allow.size === 0) {
    return deny(503, "Admin is not configured.");
  }

  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return deny(401, "Not signed in.");
  const parts = token.split(".");
  if (parts.length !== 3) return deny(401, "Invalid sign-in token.");
  const header = decodeJson(parts[0]);
  const payload = decodeJson(parts[1]);
  if (!header || !payload) return deny(401, "Invalid sign-in token.");
  if (header.alg !== "RS256" || typeof header.kid !== "string") {
    return deny(401, "Invalid sign-in token.");
  }

  let key: CryptoKey | null;
  try {
    key = await getKey(domain, header.kid, fetchImpl, nowMs);
  } catch {
    return deny(503, "Could not verify sign-in. Please try again.");
  }
  if (!key) return deny(401, "Invalid sign-in token.");

  let valid = false;
  try {
    valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      b64urlToBytes(parts[2]),
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
    );
  } catch {
    valid = false;
  }
  if (!valid) return deny(401, "Invalid sign-in token.");

  const nowS = Math.floor(nowMs / 1000);
  if (typeof payload.exp !== "number" || nowS > payload.exp + CLOCK_SKEW_S) {
    return deny(401, "Sign-in expired.");
  }
  if (typeof payload.nbf === "number" && nowS < payload.nbf - CLOCK_SKEW_S) {
    return deny(401, "Invalid sign-in token.");
  }
  if (payload.iss !== `https://${domain}`) return deny(401, "Invalid sign-in token.");
  const audClaim = payload.aud;
  const auds = Array.isArray(audClaim) ? audClaim : [audClaim];
  if (!auds.includes(aud)) return deny(401, "Invalid sign-in token.");

  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (!email || !allow.has(email)) return deny(403, "This account is not an admin.");
  return { ok: true, email };
}

// ---------------------------------------------------------------- handlers

/** GET /api/admin/requests?status=pending|invited|declined|all (default pending). */
export async function handleListRequests(
  request: Request,
  env: AdminEnv,
  deps: AdminDeps = {},
): Promise<Response> {
  const auth = await authorizeAdmin(request, env, deps);
  if (!auth.ok) return auth.response;

  const status = new URL(request.url).searchParams.get("status") ?? "pending";
  if (status !== "all" && !(requestStatuses as readonly string[]).includes(status)) {
    return json(400, { error: "Unknown status filter." });
  }
  const sql =
    status === "all"
      ? `SELECT ${COLUMNS} FROM join_requests ORDER BY created_at DESC LIMIT ?`
      : `SELECT ${COLUMNS} FROM join_requests WHERE status = ? ORDER BY created_at DESC LIMIT ?`;
  const binds = status === "all" ? [LIST_LIMIT] : [status, LIST_LIMIT];
  try {
    const { results } = await env.DB!.prepare(sql)
      .bind(...binds)
      .all<JoinRequestRow>();
    return json(200, { requests: results ?? [] });
  } catch {
    return json(500, { error: "Could not load requests." });
  }
}

/** PATCH /api/admin/requests/:id with JSON {status}. */
export async function handleUpdateRequest(
  request: Request,
  env: AdminEnv,
  id: string,
  deps: AdminDeps = {},
): Promise<Response> {
  const auth = await authorizeAdmin(request, env, deps);
  if (!auth.ok) return auth.response;

  if (!UUID_RE.test(id)) return json(400, { error: "Invalid request id." });
  if (!(request.headers.get("Content-Type") ?? "").toLowerCase().startsWith("application/json")) {
    return json(415, { error: "Expected application/json." });
  }
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json(413, { error: "Body too large." });
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: "Body could not be read." });
  }
  const status = (body as { status?: unknown } | null)?.status;
  if (typeof status !== "string" || !(requestStatuses as readonly string[]).includes(status)) {
    return json(400, { error: "Status must be pending, invited, or declined." });
  }

  // invited → stamp invited_at; pending → clear it; declined → keep it.
  const nowIso = new Date((deps.now ?? Date.now)()).toISOString();
  const [sql, binds]: [string, unknown[]] =
    status === "invited"
      ? [`UPDATE join_requests SET status = ?, invited_at = ? WHERE id = ? RETURNING ${COLUMNS}`, [status, nowIso, id]]
      : status === "pending"
        ? [`UPDATE join_requests SET status = ?, invited_at = NULL WHERE id = ? RETURNING ${COLUMNS}`, [status, id]]
        : [`UPDATE join_requests SET status = ? WHERE id = ? RETURNING ${COLUMNS}`, [status, id]];
  try {
    const row = await env.DB!.prepare(sql)
      .bind(...binds)
      .first<JoinRequestRow>();
    if (!row) return json(404, { error: "Request not found." });
    return json(200, { request: row });
  } catch {
    return json(500, { error: "Could not update the request." });
  }
}
