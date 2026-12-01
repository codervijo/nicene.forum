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
- DONE (v1.C, 2026-12-01): `genai/src/lib/forum.functions.ts#registerInterest`
  and its browser-side Supabase replacement are gone. `/join/` posts to the
  `functions/api/join.ts` Pages Function (D1 + Turnstile); the Contact page
  redirects to `/join/` (`astro.config.mjs` `redirects`).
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
