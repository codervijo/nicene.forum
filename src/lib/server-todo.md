# Server code dropped in the TanStack Start → Astro (static) port

Astro here is `output: 'static'`; nothing below runs at request time.

- TODO: `genai/src/server.ts` — SSR error-wrapper entry (+ `src/start.ts`,
  `src/router.tsx`, `routeTree.gen.ts`). Dropped; no SSR. Cloudflare serves
  `404.astro` for unknown paths.
- TODO: `genai/src/lib/forum.functions.ts#getContent` (createServerFn GET) →
  replaced by build-time fetch in `src/lib/content.ts`. Articles/events are
  frozen at build: new or unpublished rows need a rebuild, and past events
  stay listed until the next build. Needs `SUPABASE_URL` +
  `SUPABASE_PUBLISHABLE_KEY` in the build env, else empty-state copy renders.
  Decide: scheduled rebuild / deploy hook on content change, or client-side
  fetch island for events.
- TODO: `genai/src/lib/forum.functions.ts#registerInterest` (createServerFn
  POST) → replaced by browser-side Supabase REST insert in `src/lib/register.ts`
  (anon INSERT already allowed by RLS in
  `genai/drizzle/migrations/0000_*.sql`). Needs `PUBLIC_SUPABASE_URL` +
  `PUBLIC_SUPABASE_PUBLISHABLE_KEY` at build; without them the form shows
  "Registration service is unavailable". Server-side zod re-validation is
  lost (RLS only checks `cardinality(interests) <= 8`) — consider a
  Cloudflare Worker / Supabase Edge Function if stricter validation or
  rate limiting is needed.
- TODO: `genai/src/integrations/supabase/*` (auth middleware, cron auth,
  service-role client, preview auth storage) — dropped; unused by any page.
- TODO: `genai/src/lib/error-capture.ts`, `error-page.ts`,
  `lovable-error-reporting.ts` + root `ErrorComponent` — Lovable runtime
  error reporting; dropped.
- TODO: `genai/drizzle/*`, `genai/supabase/config.toml` — DB schema and
  migrations live outside the site build; keep managing them in Supabase.
- NOTE: only the shadcn/ui primitives actually used (button, input,
  textarea) were ported; the other ~43 in `genai/src/components/ui/` were
  unused by any route.
