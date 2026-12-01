// v1.C — POST /api/join (Cloudflare Pages Function).
// Validates the request, verifies Turnstile, stores it in D1 as `pending`.
// Requests are never auto-approved and never returned to the browser.
//
// Bindings (Pages project → Settings → Bindings / Variables and secrets):
//   DB                    D1 database with migrations/0001_join_requests.sql
//   TURNSTILE_SECRET_KEY  Turnstile secret for the site key in PUBLIC_TURNSTILE_SITE_KEY
//   NOTIFY                (v1.D, optional) service binding → Worker nicene-forum-notify
import { handleJoin, type JoinEnv } from "../../src/lib/join-handler";

export const onRequestPost = (context: {
  request: Request;
  env: JoinEnv;
  waitUntil(p: Promise<unknown>): void;
}) => handleJoin(context.request, context.env, fetch, context.waitUntil.bind(context));
