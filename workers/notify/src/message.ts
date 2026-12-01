// v1.D — pure RFC 5322 message builder for the admin-notify Worker.
// No `cloudflare:email` import here so vitest can exercise it directly
// (src/__tests__/notify.test.ts).

export const NOTIFY_FROM = "noreply@nicene.forum";
export const NOTIFY_FROM_NAME = "The Nicene Forum";
export const NOTIFY_TO = "hello@lamill.io";

/** A stored join_requests row as posted by src/lib/join-handler.ts. */
export interface NotifyPayload {
  id: string;
  name: string;
  email: string;
  location: string;
  tradition: string;
  area: string;
  message: string;
  source: string;
}

const REQUIRED = ["id", "name", "email", "location", "area", "source"] as const;
const OPTIONAL = ["tradition", "message"] as const;

/** Returns a normalised payload, or null if the body isn't a valid one. */
export function parsePayload(body: unknown): NotifyPayload | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  for (const k of REQUIRED) if (typeof b[k] !== "string" || !b[k]) return null;
  for (const k of OPTIONAL) if (b[k] !== undefined && typeof b[k] !== "string") return null;
  return {
    id: b.id as string,
    name: b.name as string,
    email: b.email as string,
    location: b.location as string,
    tradition: (b.tradition as string | undefined) ?? "",
    area: b.area as string,
    message: (b.message as string | undefined) ?? "",
    source: b.source as string,
  };
}

/** Header-injection guard: no CR/LF may survive into a header value. */
export function headerValue(v: string): string {
  return v.replace(/[\r\n]+/g, " ").trim();
}

/** RFC 2047 encoded-word for non-ASCII header text; printable ASCII passes through. */
export function encodeHeaderWord(v: string): string {
  if (/^[\x20-\x7e]*$/.test(v)) return v;
  const bytes = new TextEncoder().encode(v);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return `=?UTF-8?B?${btoa(bin)}?=`;
}

/** Bare address for Reply-To; anything that isn't a plain addr-spec is dropped. */
function safeAddress(v: string): string | null {
  const a = headerValue(v);
  return /^[^\s<>()",;:@]+@[^\s<>()",;:@]+$/.test(a) ? a : null;
}

export function sourceLabel(source: string): string {
  return source === "gathering" ? "Inaugural Gathering" : "Join";
}

export function subjectFor(p: NotifyPayload): string {
  return `New join request: ${headerValue(p.name)} (${sourceLabel(p.source)})`;
}

/** Body: CRLF line endings, hard-wrapped below the RFC 5322 998-octet line limit. */
function bodyText(p: NotifyPayload): string {
  const lines = [
    "A new request was submitted on nicene.forum.",
    "",
    `Name:      ${p.name}`,
    `Email:     ${p.email}`,
    `Location:  ${p.location}`,
    `Tradition: ${p.tradition || "(not given)"}`,
    `Area:      ${p.area}`,
    `Source:    ${sourceLabel(p.source)} (${p.source})`,
    `ID:        ${p.id}`,
    "",
    "Why would you like to join?",
    p.message || "(not given)",
    "",
    "--",
    "This request is pending review in D1 `nicene-forum` → `join_requests`.",
    "Reply to this email to answer the requester directly.",
  ];
  const out: string[] = [];
  for (const line of lines.join("\n").split(/\r\n|\r|\n/)) {
    if (line.length === 0) out.push("");
    for (let i = 0; i < line.length; i += 300) out.push(line.slice(i, i + 300));
  }
  return out.join("\r\n") + "\r\n";
}

export interface BuildOptions {
  date?: Date;
  /** UUID for the Message-ID local part (defaults to crypto.randomUUID()). */
  messageId?: string;
}

/** Full raw RFC 5322 message (headers + plain-text body). */
export function buildMessage(p: NotifyPayload, opts: BuildOptions = {}): string {
  const date = opts.date ?? new Date();
  const id = (opts.messageId ?? crypto.randomUUID()).replace(/[^A-Za-z0-9-]/g, "");
  const replyTo = safeAddress(p.email);
  const headers = [
    `From: "${NOTIFY_FROM_NAME}" <${NOTIFY_FROM}>`,
    `To: ${NOTIFY_TO}`,
    ...(replyTo ? [`Reply-To: ${replyTo}`] : []),
    `Subject: ${encodeHeaderWord(subjectFor(p))}`,
    `Date: ${date.toUTCString().replace("GMT", "+0000")}`,
    `Message-ID: <${id}@nicene.forum>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: 8bit",
  ];
  return headers.join("\r\n") + "\r\n\r\n" + bodyText(p);
}
