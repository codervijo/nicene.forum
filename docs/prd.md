---
project: nicene.forum
prd_version: 1
project_version: v1.A
status: planned
owner: Vijo
last_updated: 2026-12-01
---

# nicene.forum — PRD

## 1. Problem

<1-2 sentence problem statement — fill in: what user-facing problem
does this site solve? Who has it? Why does it matter?>

## 2. Users

<who uses this — target user, what they care about, rough audience size>

## 3. Goals & non-goals

**Goals:**
- <fill in>

**Non-goals:**
- <fill in>

## 4. Versions

Two-level versioning convention (canonical: `sites/portfolio/AI_AGENTS.md`):

- `vN` = major capability tier; SemVer-MAJOR semantics.
- `vN.X` = phase letter within a tier; internal slicing.

| Version | Theme | Acceptance |
|---|---|---|
| v0 | scaffold | local builds, CF wrangler.jsonc + public/_headers in place, repo initialized |
| v1 | Launch: Inaugural Gathering + Join requests | Visitors see the inaugural gathering (Isaac John, Apologetics Canada) on home + Events and can request to join via `/join/`; admins are notified, review requests, and send invitations manually — all on Cloudflare's free tier (Pages Functions, D1, Turnstile, Access, Email Routing) |

## 5. Phases

| Phase | Theme | Features | Status |
|---|---|---|---|
| **v0.A** | scaffolded | `portfolio new bootstrap` ran; standard files written; git initialized | ✅ |
| **v1.A** | decisions lock | Locked 2026-12-01 (Cloudflare free tier; supersedes the same-day Supabase choices — see § 6): `/join/` replaces the Contact-page form; storage = D1 via a Pages Function; spam = honeypot + Turnstile verified in the Function; admin auth = Cloudflare Access (email OTP) on `/admin/*` + `/api/admin/*`; admin notify = Function → `send_email` to the Email Routing-verified `hello@lamill.io`; invitations = admin page opens a prefilled `mailto:` in the admin's own mail client; inaugural gathering content hard-coded (no Supabase in v1) | ✅ |
| **v1.B** | Inaugural Gathering | Event announcement card on homepage + Events page: "The Nicene Forum — Inaugural Gathering", guest speaker Isaac John (Apologetics Canada), supplied description, Online via Google Meet, Date & Time Thu 3 Dec 2026, 7:30–8:30 PM PT (operator's Google Calendar event, 2026-12-01; was "To be announced"; calendar/Meet link kept private). Homepage CTAs: **Request to Join** (primary) + **Attend Our First Gathering** (secondary), both → `/join/` with interest pre-identified. No invented credentials, dates, or endorsements | ✅ shipped 2026-12-01 |
| **v1.C** | Join the Forum page | `/join/` form: full name, email, country/city, tradition/denomination (optional), area of interest (Apologetics, Theology, Church History, Campus Ministry, Other), "Why would you like to join?" (optional). Submit "Request to Join"; supplied confirmation message. `POST /api/join` Pages Function: validate, verify Turnstile, insert into D1 (`join_requests`, status `pending`); never publicly readable, never auto-approved. `/contact/` form removed → `/join/`; browser→Supabase insert (`src/lib/register.ts`) removed | ✅ shipped 2026-12-01 (live end-to-end check passed on a preview deploy) |
| **v1.D** | admin notify | On each new request the Function emails `hello@lamill.io` (Email Routing `send_email` binding; verified destination only) | in progress — Worker `nicene-forum-notify` deployed + Pages `NOTIFY` binding 2026-12-01; preview smoke run invoked it without error; awaiting confirmation the email reached hello@lamill.io |
| **v1.E** | admin review | `/admin/` behind Cloudflare Access: list requests, set status (pending / invited / declined), "Send invitation" opens a prefilled `mailto:` and records `invited_at` | in progress — built + deployed 2026-12-01; blocked on Cloudflare Access (Zero Trust not enabled; token lacks Access edit) + admin email list |

## 6. Open questions

- *(append-only log; mark answered with date but never delete)*
- 2026-12-01 (v1.A) — Admin auth for the review interface: Supabase Auth magic link restricted to an admin allowlist? Answered 2026-12-01: recommended option chosen (see v1.A).
- 2026-12-01 (v1.A) — Admin notification channel: Supabase Database Webhook → Edge Function → transactional email provider? Which provider / which admin address? Answered 2026-12-01: recommended option chosen (see v1.A).
- 2026-12-01 (v1.A) — Spam protection: honeypot (exists) + Cloudflare Turnstile verified server-side in a Supabase Edge Function (then revoke direct anon INSERT)? Answered 2026-12-01: recommended option chosen (see v1.A).
- 2026-12-01 (v1.A) — Schema: extend `public.registrations` (add tradition, source = join|gathering, status, invited_at) vs a new `join_requests` table. Answered 2026-12-01: recommended option chosen (see v1.A).
- 2026-12-01 (v1.C) — Replacing the Contact form removes the general-enquiry path; add a `mailto:` once email routing is verified (CHECK_165)? Answered 2026-12-01: CHECK_165 ✓, footer links `mailto:hello@nicene.forum` (forwards to hello@lamill.io).
- 2026-12-01 (v1.A) — Backend switched from Supabase to Cloudflare free tier (operator: "why dont we use CF's free offerings?"). Supabase came only from the Lovable export (`genai/`); the four Supabase-based answers above are superseded by the v1.A row. Answered 2026-12-01.
- 2026-12-01 (v1.C) — Operator-side Cloudflare setup needed before `/join/` works live: create the D1 database, Turnstile site + secret key, Pages bindings/secrets; `wrangler.jsonc` is Workers-shaped (`assets`, no `pages_build_output_dir`) — confirm how the live project is deployed before adding bindings. Partly answered 2026-12-01: deploys as CF Pages (`nicene-forum`); D1 `nicene-forum` created, migration 0001 applied, bound as `DB` (production + preview). Turnstile widget `nicene.forum join` created 2026-12-01 (token gained Turnstile edit); `TURNSTILE_SECRET_KEY` (secret) + `PUBLIC_TURNSTILE_SITE_KEY` set on production + preview; redeployed. Answered 2026-12-01.
- 2026-12-01 (v1.E) — Which email addresses does the Cloudflare Access policy allow for `/admin/`? Open.
- 2026-12-01 (v1) — Supabase build-time content fetch (`src/lib/content.ts`, articles/events) is untouched by v1; migrate or drop later. Open.
