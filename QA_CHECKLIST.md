# Demo and release QA

## Local demo (no accounts or provider needed)

- [ ] Open login → Continue in local mode. Dashboard should show empty records and setup guidance.
- [ ] Settings: set a name and calorie/protein/weight targets; reload and confirm they remain.
- [ ] Food log: add food with portion/macros, edit it, search/filter/date-switch and delete it.
- [ ] Add 250 ml water; refresh and confirm the same amount on dashboard and food log.
- [ ] Body stats: log a weight with optional fields blank; save the same day again and confirm one updated row.
- [ ] Workouts: start, record two sets, refresh mid-session, finish; inspect summary, history and personal records.
- [ ] Schedule: add a session, reschedule, complete it, filter results, export and open the ICS file.
- [ ] Meal plans: create a meal, refresh, log it; ensure only one food diary entry appears.
- [ ] Progress/analytics: confirm actual data and dates, export CSV, print a report.
- [ ] Settings: export JSON, restore that backup, verify records.
- [ ] Try a blank name, negative number, invalid backup and unavailable AI; each should give honest feedback.
- [ ] At 393 px, 768 px and desktop widths, verify no horizontal page overflow; open mobile menu with keyboard and close with Escape.
- [ ] Tab through forms and navigation, check visible focus and labels.
- [ ] Open an unknown route and invalid reset link; confirm helpful recovery links.
- [ ] Sign out; login returns and local access cookie clears. Re-enter local mode to confirm retained records.

## Hosted launch gate (requires active services and safe test accounts)

- [ ] Use two dedicated test accounts, never existing personal records.
- [ ] Signup ? confirmation email ? login; wrong password and expired session fail safely.
- [ ] Password recovery email ? new password ? sign-in; expired link rejects.
- [ ] Verify enabled OAuth providers and redirect allowlist.
- [ ] Cloud create/edit/delete, reload, second device and conflict from another tab.
- [ ] User B cannot read/update User A's workspace through either API or direct Data API.
- [ ] With provider configured and budget capped, send an AI question; test 429, timeout and failed provider responses.
- [ ] Confirm no sensitive values in browser console, network responses, reports or server logs.
- [ ] Verify HTTPS, reverse proxy origin, cache policy, health check, backups and rollback artifact.
- [ ] Document the deployment operator's retention and account-deletion process before a public launch.

## Restored experience demo

- [ ] Dashboard: add and complete a mission, save a check-in, quick-log weight, then refresh.
- [ ] Training studio: choose home/bodyweight, build and customize a routine, save it, start it, record a planned set, refresh during rest, and finish.
- [ ] Nutrition studio: open a recipe, change servings, plan it, swap it, fill empty weekly slots and verify that existing plans remain.
- [ ] Groceries/prep: check an ingredient, add a prep task and refresh. Log a planned meal, edit its plan, and verify the original consumed meal stays unchanged.
- [ ] Food log: favorite a portion and reuse it for another meal/date.
- [ ] Calendar: switch week/month, move a session with the dialog, try dragging on desktop, and export a timed ICS.
- [ ] Body stats: add optional dimensions, compare measurements, change body-map view, and round-trip the Progress CSV.
- [ ] Progress/analytics: create/edit a dated goal, view achievements, switch chart metrics/ranges and compare periods. Correlations should request more data when evidence is insufficient.
- [ ] Coach: prepare a suggested question, save a private note and inspect sharing choices. Profile/activity sharing starts off. AI generation sends only selected routine preferences.
- [ ] Community: inspect scoring rules, join only if you choose to share aggregate counts, inspect member profiles/challenges, download your share card, and leave to remove the public profile.
- [ ] Motion lab: change shape, pause animation and test with reduced motion enabled.

## Supplied reference design

- [ ] Open the homepage without a session. Check the landscape hero, heading, glass navigation and footer; choose Try it Live and confirm local workspace access.
- [ ] Scroll down through the pinned hero and back up: the landscape should advance and rewind with your position, and hold still when idle. Pause/enable scroll motion, then test reduced motion and media-failure poster fallback.
- [ ] Open Know More, complete the three-step tour, and return to the workspace. The tour must not create records.
- [ ] Open the navigation drawer on desktop and mobile. All 12 workspace destinations should be available; Escape restores focus and scrolling.
- [ ] Switch Sign Me Up / Enter / Forgot password. The visible form and URL should agree.
- [ ] Check cards, tabs, charts, calendars, recipe details, dialogs, forms and empty/error states at mobile, tablet and desktop sizes. Run the restored-feature checklist above.
