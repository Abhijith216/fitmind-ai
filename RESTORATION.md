# Original feature restoration

The prior repair removed too much product functionality. This pass compares the original Git HEAD with the repaired working tree and restores those capabilities on the validated persistence/security foundation.

## Impact and compatibility

- Affected: all original product pages, shared UI/navigation, domain validation, authenticated AI endpoints and optional community services.
- Existing food, measurements, workouts, schedules and targets stay intact. New fields are additive/optional, new collections default empty, and workspace version 2 remains readable. Server saves preserve extension fields omitted by older clients. No existing records are seeded or reset.
- Existing auth, origin checks, quotas and ownership policies remain. Community adds explicit opt-in public summaries; private tracking records never become public.
- Baseline recovery copy: `Diet/.snapshots/fitmind-before-restoration`. Original source is also available at Git HEAD. Stop the app and restore that snapshot for application rollback; preserve/export any data written after restoration. Never drop tracking tables to roll back UI.
- Verification: retain the existing 42-flow suite; add regression coverage for generated routines, recipes/week planning, groceries, mission/check-in persistence, calendar navigation, correlations, goals, community boundaries and motion preferences.

| Module     | Original capabilities to restore                                                                                   | Implementation status    |
| ---------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------ |
| Dashboard  | Mission checklist, quick logs, readiness/check-in, activity, workout/meal previews, proactive insights             | Implemented and verified |
| Workouts   | Home/gym/duration/difficulty builder, library, instructions, custom routines, planned sets, rest timer, PR context | Implemented and verified |
| Meal plans | Strategies, recipe browser/details, 7-day grid, swaps/copy, groceries, meal prep, macro/adherence views            | Implemented and verified |
| Food log   | Favorites, reusable quick entries, nutrition analysis and logging modes                                            | Implemented and verified |
| Schedule   | Week/month calendars, drag/reschedule, timeline, summaries and tuning                                              | Implemented and verified |
| Body stats | Extended measurements, charts, front/side/back map, comparison, device status/import                               | Implemented and verified |
| Analytics  | Rich KPIs, charts/ranges/compare, real correlations, trend estimates, habit analysis, simulator, timeline/report   | Implemented and verified |
| Progress   | Goals, training distribution, achievements, trends and recommendations                                             | Implemented and verified |
| Coach      | Situational report, missions, quick questions, context controls, saved notes and planning simulator                | Implemented and verified |
| Community  | Opt-in leaderboard, score/tiers, challenges, profiles, reactions, share/invite controls                            | Implemented and verified |
| Experience | Guided onboarding/profile, full navigation, meaningful motion, scroll lab, richer completion                       | Implemented and verified |

Measured records, catalogue estimates, planning simulations and service connection states are visibly distinguished. Restored controls perform actual actions; missing evidence never becomes an invented measurement.

## Integration limits retained honestly

- Original camera/barcode and voice controls logged canned foods; no production scanner/recognizer was connected. They are not exposed as successful integrations. Manual labels, recipes, favorite portions and saved-food search are restored.
- Wearables/smart scales still require vendor setup and approval. Device status is explicit; CSV import/export and manual measurements work.
- Body maps are reference illustrations; fat-free mass is labeled arithmetic and never called skeletal muscle. Check-in scores describe self-reported energy/soreness/stress.
- Correlations require seven varying paired observations. Weight fits require at least three readings over 14 days; projections are exploratory, not health or outcome guarantees.
- The community contains only opted-in real members. No fictitious athletes, invitations or reactions are seeded.

## Final evidence

Clean install and production build passed. Lint/types passed. All 27 unit/PostgreSQL and 66 desktop/tablet/mobile browser checks passed. Live cloud compatibility and community privacy/ownership tests passed; a real AI routine draft passed validation. See VERIFICATION.md and QA_CHECKLIST.md for the checks and remaining external-service gates.
