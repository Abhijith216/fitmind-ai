# FitMind AI

A fitness workspace for adults tracking their own meals, hydration, workout sets, training schedule and body measurements. The supplied cream/forest/sage design, responsive glass navigation, keyboard-accessible forms, real analytics and portable exports.

**Local tracking works without external services. Cloud accounts and AI require configuration and live acceptance testing.** No histories, device connections, community rankings or health predictions are fabricated.

## Run locally

Use Node.js **24 LTS**. From this directory:

```sh
npm ci
npm run dev
```

Open http://localhost:3000 and choose **Try it Live** on the public landing page, or **Continue in local mode** on the account page. No environment file is needed for local tracking. On Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`.

Local mode saves to this browser's localStorage. It is not encrypted or automatically backed up. Use Settings - Export JSON backup regularly. Signing out retains local records; clearing site data removes them. Local and cloud workspaces are deliberately separate and never auto-merge.

## Configure cloud accounts

The existing project was restored and the v2 setup plus legacy security hardening were applied during this repair. Do not rerun setup on that project. The following steps describe a fresh deployment; recorded evidence is in VERIFICATION.md.

1. Copy `.env.example` to `.env.local` (PowerShell: `Copy-Item .env.example .env.local`).
2. Set the Supabase project URL and publishable key. A legacy anonymous key is supported. Never use a service-role key in the app.
3. Use an **active test project** first. Back up any existing database before setup.
4. Run `db/setup.sql` once in the Supabase SQL editor. This creates a new private-per-user workspace table and a protected hourly AI quota. For an existing legacy FitMind database, inspect it and apply `db/harden-legacy.sql` to replace unsafe policies with owner-only access. Neither script deletes tracking records. Existing setup policy names cause the transaction to fail safely rather than silently replace policies.
5. In Supabase Auth - URL Configuration, set the Site URL and allow these redirect URLs for each deployment origin:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/auth/callback?next=/auth/reset-password`
   - the corresponding HTTPS production URLs.
6. Configure email delivery/confirmation and password policy. Test signup, confirmation, sign-in, sign-out and password recovery in a test account.
7. Enable Google/GitHub only if needed; add enabled provider names to `NEXT_PUBLIC_AUTH_PROVIDERS` after configuring them. No provider buttons appear by default.
8. Restart/rebuild after editing public environment values.

The read-only legacy bridge imports existing `user_profiles`, `food_entries`, `body_stats`, and `scheduled_protocols` the first time an account without a v2 workspace loads. Original rows remain intact. Invalid/inaccessible legacy records cause an explicit load failure, not silent data loss. Changes in the v2 UI are written to `fitmind_workspaces`, not back to legacy tables. Legacy profiles only stored in another browser's localStorage cannot be recovered from the server.

Cloud writes are validated, limited to 2 MB, scoped to the server-verified user and guarded by a revision check. Another tab's save produces a reload prompt instead of silently overwriting records. Browser-side data is shown as saved only after confirmation. Do not modify the v2 workspace directly through the Data API.

## Optional AI coaching

Set `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` on the server, and set a spend cap in the provider account. Consult the provider's model list for an available model. The previous NVIDIA integration and static fallback answers were removed. The local configuration now selects `openrouter/free`; no paid credits were purchased. Free capacity is variable, so choose appropriate provider capacity before a public launch.

AI requests require a verified cloud session, the quota function in `db/setup.sql`, and an available configured provider. The quota is 20 requests per account per UTC hour, atomically shared across app instances. Failed provider requests count toward quota. Provider calls time out after 25 seconds and are capped at 2,000 output tokens with minimal reasoning. The app shares the conversation; saved profile targets and seven-day aggregate activity are included only when the user explicitly selects those options. Routine generation shares only the selected equipment, focus, duration and intensity plus catalogue movements. It does not claim to diagnose or act on your records.

Local mode never sends records to an AI provider. Without configuration the UI clearly shows unavailable status. No external service is needed for core tracking.

## Features and routes

- `/`: public video landing page and guided tour; local/cloud workspace with daily totals, quick logs, missions, check-ins, workout/meal previews, activity timeline, weekly view and guided setup
- `/food-log`: create/edit/delete nutrition, date and meal filters, saved-food search, favorites, reusable recent portions and CSV
- `/workouts`: gym/home/bodyweight template builder, optional live AI drafts, exercise library/technique, saved editable routines, durable planned/custom sets, rest timers and history
- `/celebration`: latest completed workout summary
- `/schedule`: session CRUD, rescheduling/completion, search/date/status filters, ICS export
- `/meal-plans`: recipes/servings, seven-day planner, swaps/copy/fill, combined groceries, prep checks, nutrition insights and revision-safe food logging
- `/body-stats`: extended measurements, metric/range charts, comparison, reference body maps and validated CSV import
- `/progress`: recorded weight changes, dated editable goals, training/protein charts, achievements and full measurement CSV
- `/analytics`: metric/range/period comparison charts, evidence-gated correlations, observed weight trend, training distribution, actual timeline, planning scenarios and CSV/print reports
- `/leaderboard`: opt-in weekly aggregate rankings, profiles, kudos, rival invitations, weekly challenges, achievements, share cards and private personal records
- `/settings`: profile/goals, JSON export and validated local backup restore
- `/coach`: optional AI conversation, explicit context choices, quick questions, situation report, missions, private notes and planning scenarios
- `/privacy`: data handling and retention explanation
- `/login`, `/auth/callback`, `/auth/reset-password`: accounts and recovery
- `/api/workspace` GET/PUT: verified-account workspace with conflict checks
- `/api/chat` POST: validated, quota-limited AI endpoint
- `/api/ai/workouts` POST: authenticated, quota-limited generation of validated editable routines
- `/api/community` GET/POST: optional alias/aggregate leaderboard, kudos and recipient-controlled invitations
- `/api/health` GET: process liveness and configuration flags, **not** a dependency connectivity guarantee

Unknown pages use a custom 404. The motion lab is restored at `/scroll-showcase` with interactive shapes, pause controls and reduced-motion support. The diagnostic endpoint remains removed.

## Optional community setup

For a fresh project, apply `db/community.sql` once after `db/setup.sql`. The configured project already has this migration. Community membership starts disabled and private tracking remains owner-only. Private-schema functions return only opted-in aliases and weekly counts; emails, measurements, meal names, notes and exercise loads are excluded. No service-role key is used. Invitations and reactions stay inside the app. Public launch requires an operator for aliases and account support.

## Restoration and integration limits

See `RESTORATION.md` for the original-to-current feature map. Recipe values are authored estimates, body diagrams are references, check-in scores are self-reports and trend extrapolations are explicitly exploratory. Automatic wearables, camera/barcode/OCR and voice nutrition parsing were simulated originally and need real integration work before they can return data. None is shown as connected or successful.

## Test

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm audit
```

`npm run check` runs lint, type checks and unit/database tests. Unit tests include validation, dates, conflict-safe storage, exports, request limits and redirect hardening. Embedded PostgreSQL (PGlite) runs the real setup SQL and checks two-user RLS ownership, anonymous denial and protected AI quotas. No live user data is used.

Playwright starts its own production server on port **3100** and tests desktop, tablet and mobile. A built app is required first. Local runs use installed Google Chrome; CI uses Playwright Chromium (`npx playwright install --with-deps chromium`). Tests cover logging, editing, refreshing, sessions, plans, exports, storage failures, auth boundaries, responsive overflow, axe accessibility and console errors. Reports: `playwright-report/index.html`.

CI runs clean install, all checks, dependency audit, production build and browser tests. Cloud/email/OAuth/provider success paths still require an active test deployment and two test users; passing local tests is not proof those integrations work live.

## Production deployment

For a Node host:

```sh
npm ci
npm run check
npm run build
npm run test:e2e
npm run start -- --hostname 0.0.0.0 --port 3000
```

Terminate HTTPS at your host/reverse proxy and set `APP_ORIGIN` to the public origin. Configure the same public Supabase values at build time and private AI values at runtime. Run one instance per process manager or use your platform's Next.js support. Avoid caching private pages or API responses at a CDN. Use `/api/health` for liveness; perform a separate authenticated read/write smoke test for readiness.

For a managed Next.js host, import this repository, use Node 24, configure environment/redirects, and use `npm run build` as the build command. No deployment was performed by this repair.

Before launch: verify your production origin and callbacks, configure custom SMTP and retest the recovery email round trip, choose provider capacity and a retention/account-deletion owner, and complete `QA_CHECKLIST.md`. The existing project is already restored, migrated and ownership-tested.

### Rollback

Keep the previous deployment artifact and a Supabase backup. Roll back the app through the hosting platform. The setup is additive, so legacy tables are untouched. After v2 saves exist, do not switch to a legacy writer as though it contained those new records: export v2 workspaces and plan a data migration first. Do not drop the workspace table as a rollback shortcut.

## Design and operations

Lucide icons and the supplied landscape hero, pill navigation, sliding drawer and light cream/forest/sage design across all product pages. Neue Haas Text, Inter, video and poster assets are served locally. The paused landscape video follows scroll position in a short pinned hero, rewinds when scrolling up and never autoplays or loops. Motion has pause controls, reduced-motion/data-saving support and poster fallback. The supplied Display font URL is unavailable; the specified Text/Helvetica fallback is used. See `UI_REDESIGN.md` for coverage. No third-party font fetches, trackers, forced custom cursor or simulated loading delays. CSP, frame denial, content-type, referrer and permissions headers are configured. Private app routes use noindex metadata. JSON exports and CSV files contain personal records; store them appropriately.

See `ARCHITECTURE.md`, `STACK.md`, `ISSUES.md`, `FEATURES.md`, `PROGRESS.md`, and `QA_CHECKLIST.md` for audit details and verification evidence.

References: [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [OpenRouter API](https://openrouter.ai/docs/api_reference/overview), [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting), [Playwright CI](https://playwright.dev/docs/ci-intro).
