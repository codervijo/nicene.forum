// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import { handleJoin, type D1Like } from "../lib/join-handler";
import { sourceFromSearch, joinRequestSchema } from "../lib/join";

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

function fakeDB() {
  const runs: unknown[][] = [];
  const db: D1Like = {
    prepare: () => ({ bind: (...v: unknown[]) => ({ run: async () => runs.push(v) }) }),
  };
  return { db, runs };
}
const okFetch = (success: boolean) =>
  vi.fn(async () => new Response(JSON.stringify({ success }))) as unknown as typeof fetch;
const post = (body: unknown) =>
  new Request("https://nicene.forum/api/join", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("sourceFromSearch", () => {
  it("maps ?interest=gathering", () => expect(sourceFromSearch("?interest=gathering")).toBe("gathering"));
  it("defaults to join", () => {
    expect(sourceFromSearch("")).toBe("join");
    expect(sourceFromSearch("?interest=x")).toBe("join");
  });
});

describe("joinRequestSchema", () => {
  it("rejects unknown areas and extra fields", () => {
    const { turnstileToken: _t, ...f } = valid;
    expect(joinRequestSchema.safeParse({ ...f, area: "Politics" }).success).toBe(false);
    expect(joinRequestSchema.safeParse({ ...f, status: "invited" }).success).toBe(false);
  });
});

describe("handleJoin", () => {
  it("503 when bindings are missing", async () => {
    expect((await handleJoin(post(valid), {})).status).toBe(503);
  });
  it("stores a valid request as pending (no status from client)", async () => {
    const { db, runs } = fakeDB();
    const res = await handleJoin(post(valid), { DB: db, TURNSTILE_SECRET_KEY: "s" }, okFetch(true));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(runs).toHaveLength(1);
    expect(runs[0].slice(1)).toEqual(["Test Person", "test@example.com", "Kochi, India", "", "Apologetics", "", "join"]);
  });
  it("rejects a filled honeypot without storing", async () => {
    const { db, runs } = fakeDB();
    const res = await handleJoin(post({ ...valid, website: "spam" }), { DB: db, TURNSTILE_SECRET_KEY: "s" }, okFetch(true));
    expect(res.status).toBe(400);
    expect(runs).toHaveLength(0);
  });
  it("rejects a failed Turnstile check without storing", async () => {
    const { db, runs } = fakeDB();
    const res = await handleJoin(post(valid), { DB: db, TURNSTILE_SECRET_KEY: "s" }, okFetch(false));
    expect(res.status).toBe(403);
    expect(runs).toHaveLength(0);
  });
  it("rejects a missing Turnstile token", async () => {
    const { db } = fakeDB();
    const { turnstileToken: _t, ...noToken } = valid;
    expect((await handleJoin(post(noToken), { DB: db, TURNSTILE_SECRET_KEY: "s" }, okFetch(true))).status).toBe(400);
  });
  it("rejects malformed JSON", async () => {
    const { db } = fakeDB();
    expect((await handleJoin(post("{nope"), { DB: db, TURNSTILE_SECRET_KEY: "s" }, okFetch(true))).status).toBe(400);
  });
  it("rejects oversized bodies", async () => {
    const { db } = fakeDB();
    const big = { ...valid, message: "x".repeat(20_000) };
    expect((await handleJoin(post(big), { DB: db, TURNSTILE_SECRET_KEY: "s" }, okFetch(true))).status).toBe(413);
  });
});
