# Verification evidence

Date: 2026-11-12. No real user records were modified by isolated database fixtures; all transaction fixtures were rolled back. The dedicated email address supplied by the user was used to create a new QA account only after checking it did not already exist. Credentials, mail links and session tokens are excluded from this report.

## Automated evidence

- Clean install from package-lock.json succeeded; online npm audit reported zero vulnerabilities.
- ESLint and strict TypeScript pass.
- Production build passes.
- Unit/database tests cover empty/invalid data, dates, serialized/conflicting storage, failures, CSV/ICS injection protection, request limits, redirects, pagination beyond 1,000 rows, legacy policy hardening, signup trigger name collisions, owner isolation and quotas.
- Browser suite covers desktop 1280px, tablet 768px, mobile 393px; logging/editing/search/filter/delete, refresh recovery, sessions/records, schedule/ICS, meal-plan idempotency, profile/backups, error states, keyboard menu, private API denial, responsive overflow and console/page errors.
- axe WCAG A/AA sweep covers 13 main product pages at each viewport. No violations in the verified sweep.

Final command counts/results are recorded in PROGRESS.md after the last run.

## Live cloud evidence

- Existing Supabase project restored with user authorization; ACTIVE_HEALTHY.
- Schema, functions, policies, logs and security/performance/health advisors inspected.
- Applied recorded migrations: fitmind_workspace_v2, fitmind_legacy_owner_security, fitmind_quota_explicit_deny.
- Live SQL tests: two temporary identities isolated by RLS; legacy body/profile access isolated; cross-user reassignment denied; stale revisions denied; 20/hour quotas enforced separately. All fixtures rolled back.
- Anonymous REST requests to workspace, body-stat and profile tables returned 401.
- Live app sign-in succeeded after running the local server with external network access.
- Actual cloud API read/save/read succeeded; a stale save returned 409; the exact QA food record was removed afterward.
- Authorized signup email arrived and the account was confirmed. Signup profile trigger ran.
- Fixed an empty hosted auth redirect allowlist with four exact localhost/127.0.0.1 callback entries, including recovery.
- Hosted password minimum changed from 6 to 10 characters to match UI enforcement.
- A recovery email arrived, but its one-time link was rejected as expired/already used. A retry was rejected by the hosted email service. The full recovery-email round trip is NOT marked passed.
- Password change using the confirmed live session, sign-out, 401 after sign-out and re-login using the new password all passed.
- Google/GitHub providers are disabled in the hosted project and hidden in the app. Their success paths are not claimed.
- Existing OpenRouter key validated; the configured free router returned a real answer through the signed-in coach UI. No paid inference or credits were used, and no console errors appeared in that check.

## Browser/performance review

Local desktop Lighthouse: Accessibility 100, Best Practices 96, SEO 60. All applicable title, description, HTTP status, link text, anchors and language checks passed. SEO is intentionally capped by noindex on private workspace routes. The remaining DevTools issue was CSP blocking eval; CSP was not weakened to improve a score.

One unthrottled local warm-cache trace: LCP 184ms, CLS 0.00. A separate Lighthouse navigation observed CLS about 0.059. These are local lab observations, not production Core Web Vitals. Measured resource payloads before final navigation-prefetch reduction were approximately 287KB JavaScript and 8KB CSS, with no third-party font/image/tracker requests in local mode.

## Remaining launch gates

- Configure custom SMTP and validate a fresh recovery link in the requesting browser. Default hosted email delivery is rate limited.
- Set the HTTPS production origin and add its exact auth callbacks before deployment.
- Select provider capacity/budget suitable for public traffic; a free model router has no availability guarantee.
- Decide on production backups, retention/account-deletion ownership, and hosting.
- Optional Pro plan upgrade enables leaked-password protection. Current Free plan cannot enable it; no upgrade was purchased.

The application is ready for local demo and cloud tracking validation. Public-launch readiness remains conditional on these operational settings.

## Restoration verification (latest work)

- Compared original Git HEAD with every product page; preserved the pre-restoration source snapshot outside the application directory.
- Clean install succeeded with 358 packages added and **zero dependency vulnerabilities**. An initial Windows native-compiler file lock was resolved by stopping the verified old project server.
- Local PostgreSQL and hosted rollback-only community tests passed for opt-in visibility, aggregate-only responses, reaction idempotence, recipient-only invitations and leaving. No temporary identities or memberships remain.
- Real authenticated cloud save/read/save testing confirmed that older clients omitting the restored collections cannot erase saved missions or notes. QA-only additions were removed with a revision-checked restore.
- Real AI generation returned a validated, editable five-movement routine. It sent generic builder preferences and catalogue entries only; no saved profile or tracking data. No routine was automatically started or saved.
- Initial browser pass: 61/63 passed. The only failures were the same empty-table keyboard-scrolling issue at tablet/mobile widths; fixed with labeled focusable regions. Final expanded 66-check suite and static checks are recorded below after completion.
- The previously recorded production SMTP/recovery and production domain/hosting gates remain. No public deployment or purchase was made.

### Final result

- Clean install and audit: passed, zero vulnerabilities.
- Lint/types: passed without warnings.
- Unit/PostgreSQL: **27 passed**, zero failed/skipped.
- Production build: passed.
- Final Playwright run: **66 passed** in 3.7 minutes at desktop, tablet and mobile sizes, including the edited-goal and consumed-meal replacement regressions.
- Main-page and restored-panel axe sweeps: no tested WCAG A/AA violations; no overflow or unhandled errors. Success-path page sweeps collected no browser console errors.
- Native desktop calendar drag was independently verified with real drag/drop browser events; test fixtures were removed.
- Local dashboard navigation sample: ~282 KB encoded script bodies, ~291 KB script/CSS combined, DOM-content-loaded ~2.1 s. Not a production performance guarantee.
- Final running artifact: http://localhost:3000. No source changes followed this final build; only verification documentation was updated.

## Supplied reference UI — final verification (2026-11-13)

- Clean install: passed; no dependency changes followed it. Final production dependency audit: zero vulnerabilities.
- Lint and strict types: passed without warnings.
- Unit/PostgreSQL tests: **27/27 passed**, no skips.
- Final production build: passed on Next.js 16.4.6.
- Browser suite: **81/81 passed** in 3.1 minutes across desktop, tablet and mobile. This includes the original 66 checks plus video playback/source selection, tour/workspace handoff, all-pages drawer/focus/scrolling, account-form switching, public assets, reduced motion, aborted-media fallback and public/private route boundaries.
- Main-page and restored-tab/dialog axe WCAG A/AA, responsive overflow and unexpected console/page-error sweeps passed. No waits or rule exclusions were added to conceal contrast issues; inherited whole-container fades were removed.
- Native browser review: supplied hero on desktop/mobile, training and recipe layouts, tablet analytics, full-height drawer and first-visit local entry. Fonts/video/poster loaded locally with the existing CSP. Fresh local entry created no records.
- Original product capabilities and private API authorization remain intact. No hosted schema/settings/credentials or existing tracking records changed during the redesign.
- The supplied Display font endpoint returns 404. Local Neue Haas Text and the supplied Helvetica fallback are used. See UI_REDESIGN.md for complete coverage and media decisions.
- App running at http://localhost:3000. Only handoff documentation changed after the final build. Earlier SMTP/recovery and public-launch operational gates remain open; they were not retested or represented as resolved by this UI task.

## Scroll-driven animation verification (2026-11-13)

- Replaced looping playback with paused-video seeking controlled by page position. A short sticky hero provides the scroll range; normal account-page scrolling also controls its background.
- Final lint/types, all 27 unit/PostgreSQL tests and production build passed. The midnight-sensitive community test now derives its fixture date from the database rather than the host's calendar; production SQL is unchanged.
- Final **81/81 desktop/tablet/mobile browser tests passed**. Scroll regressions cover forward/rewind seeking, pinned stage, no autoplay/loop, idle stability, pause/enable, source-error isolation and reduced-motion/media-failure fallback. Existing product, accessibility, overflow and console-error sweeps passed.
- Independent native-browser checks: keyboard scrolling, reverse scrolling, account-page background, and exact refresh restoration at scrollY 720 / currentTime 4.799999. Reviewed the decoded midpoint screenshot.
- Frequent-keyframe forward-only media: 3.50 MB desktop and 1.19 MB mobile. Replaced loop assets removed. Existing operational launch gates are unchanged. App available at http://localhost:3000.
