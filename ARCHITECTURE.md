# FitMind AI architecture

## Delivered architecture

The route inventory below records the initial audit. In the delivered app, `lib/domain.ts` defines the validated workspace model; `UserContext` serializes mutations and shows confirmed saves. Local mode writes a revisioned browser snapshot; cloud mode uses `/api/workspace`, server-verified Supabase auth, RLS and compare-and-swap revisions. Private cloud records are not cached in browser storage.

The workspace contains a profile with optional targets, foods, one measurement per day, schedules, workout sessions/sets, meal plans and hydration, plus missions, check-ins, dated goals, saved routines, favorite portions, prep tasks, grocery checks, weekly challenge choices and private coaching notes. New collections default empty in version 2. No seeded histories or derived medical scores exist. Pages share accessible UI/forms and the supplied cream/forest/sage visual system, with local fonts/media, glass navigation and a public landing hero. Analytics and personal records calculate only from recorded entries. Exports neutralize CSV formulas and escape/fold ICS values.

`proxy.ts` handles protected-page session refresh and leaves the landing/account/privacy pages public; APIs independently authorize requests and reject cross-site writes. The unsigned local-mode cookie only permits browser-local workspace access. `/api/chat` validates and bounds messages, checks an atomic database quota, includes profile/activity only with explicit consent and calls only the configured provider with a timeout. `/api/health` is liveness/configuration status rather than a dependency guarantee.

`db/setup.sql` creates the v2 tables/functions. `db/harden-legacy.sql` removes public legacy policies, consolidates ownership checks, restricts trigger-function execution, adds indexes and fixes signup username collisions. Both were applied to the restored project with migration history. Existing records were preserved. The read-only legacy bridge paginates original data; new writes use the v2 workspace. Legacy duplicate same-day measurements resolve to the latest available created timestamp while original rows remain intact.

The original debug endpoint, fake measured results, prototype assets and unused SDK dependencies remain removed. Restored shared studios organize routines/library/rest, recipes/planning/groceries/prep, calendars, body maps, goals, intelligence, community and motion. `/scroll-showcase` is interactive; `/leaderboard` adds optional real community aggregates while retaining private personal records. See VERIFICATION.md for live and automated evidence and remaining external-service limits.

## Initial architecture (2026-11-12)

Next.js 16.2.2 / React 19 / strict TypeScript monolith. `app/layout.tsx` mounts UserProvider, onboarding, sidebar/mobile navigation, cursor and scroll effects. Pages are large client components containing state, inline styles, generated examples, and some real context reads. Global CSS supplies the dark/neon visual system.

`app/context/UserContext.tsx` owns profile, body_stats, food_entries, scheduled_protocols, and exercise_library. Browser Supabase clients query each by authenticated user ID. Authentication middleware refreshes cookies and redirects anonymous requests; an unsigned guest cookie bypasses page authentication. Database authorization must come from RLS, not that cookie. Guest mode originally creates synthetic records and loses changes on reload. Partial profile fields are overridden from localStorage rather than synced.

## Route and flow inventory

| Route                     | Initial state / purpose                                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `/`                       | Dashboard: real food totals, mostly synthetic readiness/tasks/history; quick logging does not await persistence |
| `/login`                  | Email/password signup/login, Google/GitHub OAuth, password reset, guest cookie                                  |
| `/auth/callback`          | PKCE exchange and default profile upsert; redirect input needs validation                                       |
| `/auth/reset-password`    | Recovery tokens/session and password update; incomplete rejection handling                                      |
| `/food-log`               | Actual food inserts/deletes; optimistic success despite errors; fake hydration/adherence                        |
| `/body-stats`             | Actual logged history plus synthetic charts and device connections; guest writes broken                         |
| `/workouts`               | Set tracking/timers in memory; generated workout templates; synthetic history/heart rate                        |
| `/schedule`               | Synthetic week/month; in-memory completion/reschedule; ICS export                                               |
| `/meal-plans`             | Recipe catalog and generated example plan; swaps/checklist not persisted                                        |
| `/progress`, `/analytics` | Mostly invented scores, charts, correlations, predictions, and achievements                                     |
| `/leaderboard`            | Invented athletes, competition, reactions, and challenge success                                                |
| `/coach`                  | Client stream parser and API chat; invented initial telemetry/reasoning and fallback answers                    |
| `/celebration`            | Fixed example workout summary                                                                                   |
| `/scroll-showcase`        | Development animation playground linked in main navigation                                                      |

## Initial API inventory

All accept POST JSON except noted. API authorization is not enforced independently of page middleware.

- `/api/ai/calculate`: sends simple arithmetic to NVIDIA; no validation; conflates lean mass and skeletal muscle.
- `/api/ai/insights`: returns hardcoded readiness, protein, load and completion claims.
- `/api/ai/meals`: OpenRouter JSON; wrong food field names (`calories`/`fat` versus `cals`/`fats`), no daily filter or timeout.
- `/api/ai/workouts`: static equipment/duration/difficulty template with invented PRs and lifting loads.
- `/api/chat`: tries obsolete model candidates; lossy chunk parser; static fallback presented as AI.
- `/api/debug-db` (GET): discloses account/schema information and performs writes; remove.

## Initial data model and gaps

Profile: id, username, current_phase, body_weight, body_fat, active_streak; optional age, height, targets, split and onboarding. BodyStat: id, user_id, log_date, weight, fat_percentage, muscle_mass, hrv_score. FoodEntry: id, user_id, log_date, meal_type, food_name, cals, protein, carbs, fats. ScheduledProtocol: id, user_id, scheduled_date, protocol_name, is_completed. ExerciseLibrary: id, user_id, exercise_name, mechanic_type, muscle_group, default_sets/reps.

Only an RLS patch exists; table DDL, uniqueness, constraints, migrations, workout history, meal-plan persistence, hydration, CI, and meaningful tests are absent. `test_ai.js` is a credential-dependent manual NVIDIA request, not a test suite.

## Intended repair boundaries

Keep the Next.js application and dark/neon design. Replace fabricated product claims with user-entered records and computed aggregates. Centralize validated persistence, isolate local mode from authenticated cloud records, require server-verified auth for private/cost-bearing APIs, document the schema and service setup, and add repeatable regression/browser checks. Community uses an additive migration in `db/community.sql`; private-schema RPC code authenticates internally and exposes only chosen aliases and aggregate counts. No caller-supplied owner ID is accepted. The current project has been migrated and tested; fresh deployments follow README setup.
