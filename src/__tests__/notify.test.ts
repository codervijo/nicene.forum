// @vitest-environment node
// v1.D — admin notify: message builder (workers/notify) + handleJoin → NOTIFY.
import { describe, it, expect, vi, afterEach } from "vitest";
import { handleJoin, type D1Like, type JoinEnv } from "../lib/join-handler";
import {
  buildMessage,
  encodeHeaderWord,
  parsePayload,
  type NotifyPayload,
} from "../../workers/notify/src/message";

const payload: NotifyPayload = {
  id: "11111111-2222-3333-4444-555555555555",
  name: "Test Person",
  email: "test@example.com",
  location: "Kochi, India",
  tradition: "Orthodox",
  area: "Apologetics",
  message: "Hello\nthere",
  source: "gathering",
};
const opts = { date: new Date("2026-12-01T12:00:00Z"), messageId: "aaaa-bbbb" };
const headersOf = (raw: string) => raw.split("\r\n\r\n")[0].split("\r\n");
const bodyOf = (raw: string) => raw.split("\r\n\r\n").slice(1).join("\r\n\r\n");

describe("buildMessage", () => {
  it("writes the expected headers", () => {
    const h = headersOf(buildMessage(payload, opts));
    expect(h).toEqual([
      'From: "The Nicene Forum" <noreply@nicene.forum>',
      "To: hello@lamill.io",
      "Reply-To: test@example.com",
      "Subject: New join request: Test Person (Inaugural Gathering)",
      "Date: Tue, 01 Dec 2026 12:00:00 +0000",
      "Message-ID: <aaaa-bbbb@nicene.forum>",
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: 8bit",
    ]);
  });
  it("labels plain join requests", () => {
    expect(buildMessage({ ...payload, source: "join" }, opts)).toContain(
      "Subject: New join request: Test Person (Join)\r\n",
    );
  });
  it("lists every field in the body with CRLF line endings", () => {
    const body = bodyOf(buildMessage(payload, opts));
    for (const v of Object.values(payload).filter((v) => !v.includes("\n"))) expect(body).toContain(v);
    expect(body).toContain("Hello\r\nthere");
    expect(body).toContain("pending review in D1 `nicene-forum` → `join_requests`");
    expect(body.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
  });
  it("strips CR/LF from header values (header-injection guard)", () => {
    const raw = buildMessage({ ...payload, name: "Eve\r\nBcc: victim@example.com" }, opts);
    const h = headersOf(raw);
    expect(h.some((l) => l.startsWith("Bcc:"))).toBe(false);
    expect(h).toContain("Subject: New join request: Eve Bcc: victim@example.com (Inaugural Gathering)");
    const raw2 = buildMessage({ ...payload, email: "a@b.com\r\nBcc: x@y.com" }, opts);
    expect(headersOf(raw2).some((l) => l.startsWith("Bcc:"))).toBe(false);
    expect(headersOf(raw2).some((l) => l.startsWith("Reply-To:"))).toBe(false);
  });
  it("RFC 2047-encodes a non-ASCII subject", () => {
    const raw = buildMessage({ ...payload, name: "José Müller" }, opts);
    const subj = headersOf(raw).find((l) => l.startsWith("Subject: "))!.slice(9);
    const m = /^=\?UTF-8\?B\?([A-Za-z0-9+/=]+)\?=$/.exec(subj);
    expect(m).not.toBeNull();
    expect(Buffer.from(m![1], "base64").toString("utf8")).toBe(
      "New join request: José Müller (Inaugural Gathering)",
    );
    expect(encodeHeaderWord("plain ascii")).toBe("plain ascii");
  });
  it("keeps body lines under the RFC 5322 limit", () => {
    const body = bodyOf(buildMessage({ ...payload, message: "x".repeat(3000) }, opts));
    expect(Math.max(...body.split("\r\n").map((l) => l.length))).toBeLessThanOrEqual(998);
  });
});

describe("parsePayload", () => {
  it("accepts a stored row and rejects junk", () => {
    expect(parsePayload(payload)).toEqual(payload);
    expect(parsePayload({ ...payload, tradition: undefined, message: undefined })).toEqual({
      ...payload,
      tradition: "",
      message: "",
    });
    expect(parsePayload(null)).toBeNull();
    expect(parsePayload([])).toBeNull();
    expect(parsePayload({ ...payload, id: "" })).toBeNull();
    expect(parsePayload({ ...payload, email: 1 })).toBeNull();
  });
});

// ── handleJoin → NOTIFY ────────────────────────────────────────────────

const valid = {
  name: "Test Person",
  email: "test@example.com",
  location: "Kochi, India",
  tradition: "",
  area: "Apologetics",
  message: "",
  source: "join",
  website: "",
  turnstileToken: "tok",
};
const post = (body: unknown) =>
  new Request("https://nicene.forum/api/join", { method: "POST", body: JSON.stringify(body) });
const okFetch = vi.fn(async () => new Response(JSON.stringify({ success: true }))) as unknown as typeof fetch;

function fakeDB(fail = false) {
  const runs: unknown[][] = [];
  const db: D1Like = {
    prepare: () => ({
      bind: (...v: unknown[]) => ({
        run: async () => {
          if (fail) throw new Error("D1 down");
          runs.push(v);
        },
      }),
    }),
  };
  return { db, runs };
}
function fakeNotify(impl?: () => Promise<Response>) {
  const fetch = vi.fn(impl ?? (async () => new Response(null, { status: 204 })));
  return { NOTIFY: { fetch } as unknown as NonNullable<JoinEnv["NOTIFY"]>, fetch };
}

afterEach(() => vi.restoreAllMocks());

describe("handleJoin admin notify", () => {
  it("POSTs the stored fields (with the generated id) once after insert", async () => {
    const { db, runs } = fakeDB();
    const { NOTIFY, fetch } = fakeNotify();
    const res = await handleJoin(post(valid), { DB: db, TURNSTILE_SECRET_KEY: "s", NOTIFY }, okFetch);
    expect(res.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://notify/");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({
      id: runs[0][0],
      name: "Test Person",
      email: "test@example.com",
      location: "Kochi, India",
      tradition: "",
      area: "Apologetics",
      message: "",
      source: "join",
    });
  });
  it("schedules the notify with waitUntil when given", async () => {
    const { db } = fakeDB();
    const { NOTIFY, fetch } = fakeNotify();
    const waitUntil = vi.fn();
    const res = await handleJoin(post(valid), { DB: db, TURNSTILE_SECRET_KEY: "s", NOTIFY }, okFetch, waitUntil);
    expect(res.status).toBe(200);
    expect(waitUntil).toHaveBeenCalledTimes(1);
    await waitUntil.mock.calls[0][0];
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("does not notify when the insert fails", async () => {
    const { db } = fakeDB(true);
    const { NOTIFY, fetch } = fakeNotify();
    const res = await handleJoin(post(valid), { DB: db, TURNSTILE_SECRET_KEY: "s", NOTIFY }, okFetch);
    expect(res.status).toBe(500);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("does not notify when validation fails", async () => {
    const { db } = fakeDB();
    const { NOTIFY, fetch } = fakeNotify();
    const res = await handleJoin(post({ ...valid, website: "spam" }), { DB: db, TURNSTILE_SECRET_KEY: "s", NOTIFY }, okFetch);
    expect(res.status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("still returns 200 when the notify Worker throws or errors", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const { db } = fakeDB();
    const throwing = fakeNotify(async () => {
      throw new Error("boom");
    });
    expect((await handleJoin(post(valid), { DB: db, TURNSTILE_SECRET_KEY: "s", NOTIFY: throwing.NOTIFY }, okFetch)).status).toBe(200);
    const failing = fakeNotify(async () => new Response("x", { status: 502 }));
    expect((await handleJoin(post(valid), { DB: db, TURNSTILE_SECRET_KEY: "s", NOTIFY: failing.NOTIFY }, okFetch)).status).toBe(200);
    expect(err).toHaveBeenCalledTimes(2);
  });
  it("is a no-op without the NOTIFY binding", async () => {
    const { db, runs } = fakeDB();
    const res = await handleJoin(post(valid), { DB: db, TURNSTILE_SECRET_KEY: "s" }, okFetch);
    expect(res.status).toBe(200);
    expect(runs).toHaveLength(1);
  });
});
