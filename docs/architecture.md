# Architecture — nicene.forum

How this site is built. Mechanisms, schemas, modules, and integrations. The "HOW" companion to `docs/prd.md`'s "WHY / WHAT".

## 1. Project layout

- `src/pages/` — one `.astro` file per route (static, server-rendered at build)
- `src/__tests__/` — vitest SEO + smoke tests
- `public/` — static assets served as-is (`robots.txt`, `favicon.svg`, `_headers`)
- `docs/` — PRD, architecture (this file), growth log, prompt log, bugs, shipping history
- `lamill.toml` — lamill's per-site declaration (deploy platform, analytics, content)
- `wrangler.jsonc` — Cloudflare config (when deployed to Cloudflare)

(Update when adding or moving major directories.)

## 2. Core mechanisms

(The main flows this site implements — page generation, data loading, forms. Walk through each end-to-end.)

## 3. Data shapes / schemas

(Data files the site reads — `src/data/*`, content collections — with field meanings + invariants.)

## 4. Modules

(One subsection per significant component or layout. Purpose, props, where it's used.)

## 5. UX surface

(Routes, navigation, key page templates.)

## 6. Integrations / external APIs

- Deploy target: see `lamill.toml [deploy]` (`lamill new deploy nicene.forum`).
- Analytics: GA4 when `lamill.toml [analytics] ga4_id` is set.
- Search: Google Search Console, managed by lamill.

(Add any other service this site calls: auth model, rate limits, failure modes.)

## 7. Stack baselines

- Astro ≥5 + Vite, static output; sitemap from `@astrojs/sitemap`.
- pnpm only — no `package-lock.json` / `yarn.lock` / `bun.lockb`.
- Builds run in the shared Docker builder: the `Makefile` forwards to `../Makefile` (`make buildsh`, then `make build`).

## 8. Active implementation plans

(Phase-by-phase plan for in-progress work. Move shipped phases to `shipping-history.md`.)

## 9. Risks

(Known fragilities and assumptions future-you should know before changing related code.)

## 10. Tracked refactors

Work known to be queued at the architectural level. Each entry: **trigger**, **risk**, **cost**.

(Log `// TODO`s here as you write them.)
