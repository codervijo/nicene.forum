// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  LIST_LIMIT,
  authorizeAdmin,
  handleListRequests,
  handleUpdateRequest,
  resetJwksCache,
  type AdminD1Like,
  type AdminEnv,
} from "../lib/admin-handler";
import { MEET_PLACEHOLDER, invitationEmail, invitationMailto } from "../lib/admin-invite";
import { inauguralGathering } from "../lib/gathering";

const TEAM = "team.cloudflareaccess.com";
const AUD = "aud-tag-123";
const NOW = Date.parse("2026-12-01T12:00:00Z");
const nowS = Math.floor(NOW / 1000);
const ID = "3f2b8c1e-5a6d-4e7f-8a9b-0c1d2e3f4a5b";

const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");

let keyA: CryptoKeyPair;
let keyB: CryptoKeyPair;
let jwkA: JsonWebKey;
let jwkB: JsonWebKey;

async function genKey() {
  return (await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"],
  )) as CryptoKeyPair;
}

beforeAll(async () => {
  [keyA, keyB] = await Promise.all([genKey(), genKey()]);
  jwkA = await crypto.subtle.exportKey("jwk", keyA.publicKey);
  jwkB = await crypto.subtle.exportKey("jwk", keyB.publicKey);
});
beforeEach(() => resetJwksCache());

async function sign(
  claims: Record<string, unknown> = {},
  opts: { kid?: string; key?: CryptoKey } = {},
): Promise<string> {
  const header = enc({ alg: "RS256", kid: opts.kid ?? "kid-a", typ: "JWT" });
  const payload = enc({
    aud: [AUD],
    email: "Admin@Example.com",
    exp: nowS + 3600,
    iat: nowS,
    nbf: nowS,
    iss: `https://${TEAM}`,
    sub: "user-1",
    ...claims,
  });
  const sig = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    opts.key ?? keyA.privateKey,
    new TextEncoder().encode(`${header}.${payload}`),
  );
  return `${header}.${payload}.${Buffer.from(sig).toString("base64url")}`;
}

function jwksFetch(keys: () => Array<[string, JsonWebKey]>) {
  return vi.fn(async (url: RequestInfo | URL) => {
    expect(String(url)).toBe(`https://${TEAM}/cdn-cgi/access/certs`);
    return new Response(
      JSON.stringify({ keys: keys().map(([kid, k]) => ({ ...k, kid, alg: "RS256", use: "sig" })) }),
    );
  });
}

type Call = { sql: string; binds: unknown[] };
function fakeDB(opts: { rows?: unknown[]; first?: unknown } = {}) {
  const calls: Call[] = [];
  const db: AdminD1Like = {
    prepare: (sql: string) => ({
      bind: (...binds: unknown[]) => {
        calls.push({ sql, binds });
        return {
          all: async <T,>() => ({ results: (opts.rows ?? []) as T[] }),
          run: async () => ({}),
          first: async <T,>() =>
            ("first" in opts ? opts.first : { id: binds.at(-1), status: binds[0] }) as T,
        };
      },
    }),
  };
  return { db, calls };
}

function envWith(db: AdminD1Like, over: Partial<AdminEnv> = {}): AdminEnv {
  return {
    DB: db,
    ACCESS_TEAM_DOMAIN: TEAM,
    ACCESS_AUD: AUD,
    ADMIN_EMAILS: " admin@example.com , other@example.com",
    ...over,
  };
}

const get = (token?: string, qs = "") =>
  new Request(`https://nicene.forum/api/admin/requests${qs}`, {
    headers: token ? { "Cf-Access-Jwt-Assertion": token } : {},
  });
const patch = (token: string, body: unknown, id = ID) =>
  new Request(`https://nicene.forum/api/admin/requests/${id}`, {
    method: "PATCH",
    headers: { "Cf-Access-Jwt-Assertion": token, "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("authorizeAdmin", () => {
  const deps = (f: typeof fetch, now = NOW) => ({ fetch: f, now: () => now });
  const fA = () => jwksFetch(() => [["kid-a", jwkA]]) as unknown as typeof fetch;

  it("accepts a valid token (email case-insensitive)", async () => {
    const r = await authorizeAdmin(get(await sign()), envWith(fakeDB().db), deps(fA()));
    expect(r).toEqual({ ok: true, email: "admin@example.com" });
  });

  it("accepts a string aud and a team domain given with https://", async () => {
    const r = await authorizeAdmin(
      get(await sign({ aud: AUD })),
      envWith(fakeDB().db, { ACCESS_TEAM_DOMAIN: `https://${TEAM}/` }),
      deps(fA()),
    );
    expect(r.ok).toBe(true);
  });

  it("caches the JWKS per isolate", async () => {
    const f = fA();
    const env = envWith(fakeDB().db);
    await authorizeAdmin(get(await sign()), env, deps(f));
    await authorizeAdmin(get(await sign()), env, deps(f));
    expect(f).toHaveBeenCalledTimes(1);
  });

  const status = async (token: string | undefined, env?: Partial<AdminEnv>, f = fA(), now = NOW) => {
    const r = await authorizeAdmin(get(token), envWith(fakeDB().db, env), deps(f, now));
    return r.ok ? 200 : r.response.status;
  };

  it("401 without a token", async () => expect(await status(undefined)).toBe(401));
  it("401 on garbage token", async () => expect(await status("a.b.c")).toBe(401));
  it("401 on wrong aud", async () => expect(await status(await sign({ aud: ["other"] }))).toBe(401));
  it("401 when expired", async () =>
    expect(await status(await sign({ exp: nowS - 3600 }))).toBe(401));
  it("401 when not yet valid", async () =>
    expect(await status(await sign({ nbf: nowS + 3600 }))).toBe(401));
  it("401 on wrong iss", async () =>
    expect(await status(await sign({ iss: "https://evil.cloudflareaccess.com" }))).toBe(401));
  it("401 on a bad signature (signed by another key under a known kid)", async () =>
    expect(await status(await sign({}, { key: keyB.privateKey }))).toBe(401));
  it("401 on alg none", async () => {
    const t = `${enc({ alg: "none", kid: "kid-a" })}.${enc({ email: "admin@example.com" })}.`;
    expect(await status(t)).toBe(401);
  });

  it("401 on unknown kid, after one refetch", async () => {
    const f = fA();
    expect(await status(await sign({}, { kid: "kid-x" }), {}, f)).toBe(401);
    // first fetch fills the cache; an unknown kid in a fresh cache is not refetched
    expect(f).toHaveBeenCalledTimes(1);
    // past the cooldown, an unknown kid triggers exactly one refetch
    expect(await status(await sign({}, { kid: "kid-x" }), {}, f, NOW + 60_000)).toBe(401);
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("refetches the JWKS when keys rotate", async () => {
    let keys: Array<[string, JsonWebKey]> = [["kid-a", jwkA]];
    const f = jwksFetch(() => keys) as unknown as typeof fetch;
    expect(await status(await sign(), {}, f)).toBe(200);
    keys = [["kid-b", jwkB]];
    const t = await sign({}, { kid: "kid-b", key: keyB.privateKey });
    expect(await status(t, {}, f, NOW + 60_000)).toBe(200);
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("503 when the JWKS can't be fetched", async () => {
    const f = vi.fn(async () => new Response("down", { status: 500 })) as unknown as typeof fetch;
    expect(await status(await sign(), {}, f)).toBe(503);
  });

  it("403 when email is not on the allowlist", async () =>
    expect(await status(await sign({ email: "someone@example.com" }))).toBe(403));
  it("403 when token has no email (service token)", async () =>
    expect(await status(await sign({ email: undefined }))).toBe(403));

  it.each([
    ["ACCESS_TEAM_DOMAIN", { ACCESS_TEAM_DOMAIN: "" }],
    ["ACCESS_AUD", { ACCESS_AUD: undefined }],
    ["ADMIN_EMAILS", { ADMIN_EMAILS: " , " }],
    ["DB", { DB: undefined }],
  ])("503 when %s is missing", async (_n, over) => {
    const f = fA();
    expect(await status(await sign(), over as Partial<AdminEnv>, f)).toBe(503);
    expect(f).not.toHaveBeenCalled();
  });
});

describe("handleListRequests", () => {
  const deps = () => ({
    fetch: jwksFetch(() => [["kid-a", jwkA]]) as unknown as typeof fetch,
    now: () => NOW,
  });

  it("defaults to pending, newest first, limited", async () => {
    const rows = [{ id: ID, name: "A" }];
    const { db, calls } = fakeDB({ rows });
    const res = await handleListRequests(get(await sign()), envWith(db), deps());
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({ requests: rows });
    expect(calls[0].sql).toMatch(/WHERE status = \? ORDER BY created_at DESC LIMIT \?/);
    expect(calls[0].binds).toEqual(["pending", LIST_LIMIT]);
    expect(LIST_LIMIT).toBe(500);
  });

  it("status=all has no WHERE", async () => {
    const { db, calls } = fakeDB();
    await handleListRequests(get(await sign(), "?status=all"), envWith(db), deps());
    expect(calls[0].sql).not.toMatch(/WHERE/);
    expect(calls[0].binds).toEqual([LIST_LIMIT]);
  });

  it("status=declined filters", async () => {
    const { db, calls } = fakeDB();
    await handleListRequests(get(await sign(), "?status=declined"), envWith(db), deps());
    expect(calls[0].binds).toEqual(["declined", LIST_LIMIT]);
  });

  it("400 on unknown status", async () => {
    const { db, calls } = fakeDB();
    const res = await handleListRequests(get(await sign(), "?status=x"), envWith(db), deps());
    expect(res.status).toBe(400);
    expect(calls).toHaveLength(0);
  });

  it("401 without a token never touches the DB", async () => {
    const { db, calls } = fakeDB();
    const res = await handleListRequests(get(), envWith(db), deps());
    expect(res.status).toBe(401);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(calls).toHaveLength(0);
  });
});

describe("handleUpdateRequest", () => {
  const deps = () => ({
    fetch: jwksFetch(() => [["kid-a", jwkA]]) as unknown as typeof fetch,
    now: () => NOW,
  });

  it("invited sets invited_at to now", async () => {
    const { db, calls } = fakeDB();
    const res = await handleUpdateRequest(patch(await sign(), { status: "invited" }), envWith(db), ID, deps());
    expect(res.status).toBe(200);
    expect(calls[0].sql).toMatch(/SET status = \?, invited_at = \? WHERE id = \?/);
    expect(calls[0].binds).toEqual(["invited", new Date(NOW).toISOString(), ID]);
  });

  it("pending clears invited_at", async () => {
    const { db, calls } = fakeDB();
    await handleUpdateRequest(patch(await sign(), { status: "pending" }), envWith(db), ID, deps());
    expect(calls[0].sql).toMatch(/invited_at = NULL/);
    expect(calls[0].binds).toEqual(["pending", ID]);
  });

  it("declined keeps invited_at", async () => {
    const { db, calls } = fakeDB();
    await handleUpdateRequest(patch(await sign(), { status: "declined" }), envWith(db), ID, deps());
    expect(calls[0].sql).not.toMatch(/invited_at =/);
    expect(calls[0].binds).toEqual(["declined", ID]);
  });

  it("404 when the id does not exist", async () => {
    const { db } = fakeDB({ first: null });
    const res = await handleUpdateRequest(patch(await sign(), { status: "declined" }), envWith(db), ID, deps());
    expect(res.status).toBe(404);
  });

  it.each([
    ["bad status", { status: "approved" }, ID],
    ["missing status", {}, ID],
    ["non-JSON body", "nope", ID],
    ["non-UUID id", { status: "invited" }, "1; DROP TABLE join_requests"],
  ])("400 on %s", async (_n, body, id) => {
    const { db, calls } = fakeDB();
    const res = await handleUpdateRequest(patch(await sign(), body, ID), envWith(db), id, deps());
    expect(res.status).toBe(400);
    expect(calls).toHaveLength(0);
  });

  it("415 without a JSON content type", async () => {
    const { db } = fakeDB();
    const req = new Request(`https://nicene.forum/api/admin/requests/${ID}`, {
      method: "PATCH",
      headers: { "Cf-Access-Jwt-Assertion": await sign() },
      body: JSON.stringify({ status: "invited" }),
    });
    expect((await handleUpdateRequest(req, envWith(db), ID, deps())).status).toBe(415);
  });

  it("403 for a non-admin never touches the DB", async () => {
    const { db, calls } = fakeDB();
    const t = await sign({ email: "x@example.com" });
    const res = await handleUpdateRequest(patch(t, { status: "invited" }), envWith(db), ID, deps());
    expect(res.status).toBe(403);
    expect(calls).toHaveLength(0);
  });
});

describe("invitation mailto", () => {
  const before = new Date("2026-12-01T00:00:00Z");
  const after = new Date("2026-12-10T00:00:00Z");

  it("gathering invites mention the gathering and the Meet placeholder", () => {
    const { subject, body } = invitationEmail(
      { name: "Anna Mathew", email: "a@example.com", source: "gathering" },
      after,
    );
    expect(subject).toContain(inauguralGathering.title);
    expect(body).toContain("Dear Anna,");
    expect(body).toContain(inauguralGathering.when);
    expect(body).toContain(MEET_PLACEHOLDER);
    expect(body).not.toMatch(/meet\.google\.com/);
  });

  it("join invites mention the gathering only until it ends", () => {
    const t = { name: "Ben", email: "b@example.com", source: "join" as const };
    expect(invitationEmail(t, before).body).toContain(MEET_PLACEHOLDER);
    expect(invitationEmail(t, after).body).not.toContain(inauguralGathering.title);
  });

  it("encodes subject/body and keeps the address readable", () => {
    const url = invitationMailto({ name: "C", email: "c+x@example.com", source: "gathering" }, before);
    expect(url.startsWith("mailto:c+x@example.com?subject=")).toBe(true);
    const params = new URLSearchParams(url.slice(url.indexOf("?") + 1).replace(/\+/g, "%2B"));
    expect(params.get("body")).toContain(`\r\n${MEET_PLACEHOLDER}\r\n`);
  });
});
