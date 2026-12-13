# Supplied UI adaptation

Source: the user's pasted LinkFlow specification, applied to FitMind's current working Next.js app. No Sites skill, Vite migration, React downgrade or removed product modules.

## Coverage

- Supplied landscape video, full-screen hero composition, two-tone grotesk heading, bottom-left calls to action and bottom-right guided tour.
- Glass desktop pill navigation, account links, Menu/X transitions, sliding backdrop-blurred mobile/desktop drawer and staggered links to every workspace page.
- Shared light cream/forest/sage tokens across every card, metric, form, button, tab, chart, calendar, table, modal, badge, chat, onboarding, error, authentication and footer surface.
- Lucide icons throughout. Local Neue Haas Text and Inter fonts. The supplied Neue Haas Display URL returns 404; the supplied fallback stack resolves to the supplied Text face, then Helvetica/Arial.
- Existing food, workout, recipe, planning, body, progress, intelligence, coach, community and settings capabilities remain in place.

## Route and surface coverage

| Area                           | Adapted surfaces                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Home                           | Public video hero, tour, introduction, dashboard, quick logs, missions, setup and check-ins                        |
| Workouts / celebration         | Routine builder, library, technique dialogs, planned/custom sets, timer, history and completion                    |
| Food log / meal plans          | Labels, favorites, reusable portions, recipes, recipe details, weekly planner, swaps, groceries, prep and insights |
| Schedule                       | Week/month views, session forms, rescheduling and status/filter controls                                           |
| Body / progress / analytics    | Measurements, import dialogs, body maps, charts, comparisons, goals, achievements, trends and scenarios            |
| Coach / community / motion lab | Chat/context controls, private notes, opt-in aggregates, profiles, invitations, share cards and interactive shapes |
| Account / settings / privacy   | Sign-in, signup, recovery, profile, backups, service states and data explanation                                   |
| Shared                         | Desktop/mobile navigation, all-pages drawer, footer, loading, empty, validation, 404 and error states              |

The homepage is public. Local entry sets the existing browser-local mode cookie and reloads the same document when needed; private APIs remain server-authorized. No saved records are created by visiting the hero or taking the tour.

## Media and implementation

The supplied 4K clip is 8.04 seconds and 16.66 MB. It is now encoded forward-only at 30 fps with keyframes every six frames for responsive seeking: 3.50 MB desktop and 1.19 MB mobile. Scroll position controls the paused video's currentTime. The hero remains pinned through a 120-viewport-percent scroll range, advances downward, reverses upward and holds its frame while idle. The account-page background follows its normal page scroll without pinning the forms. There is no autoplay or loop. Pause/enable controls, reduced motion, data saving, hidden/offscreen checks and a 59 KB poster fallback remain available. No canvas-frame cache is retained. Media and fonts are served locally; private records are never sent to these asset hosts at runtime.

The palette retains all supplied tokens. An accessible darker sage text variant is used where the original accent would not provide sufficient contrast. Native dialogs retain keyboard focus and Escape handling. Layout and transition durations follow the reference; reduced motion is supported.

## Verification

Final verification (2026-11-13): clean install completed; zero-warning lint and strict types; 27/27 unit/PostgreSQL tests; production build; 81/81 Playwright checks across desktop/tablet/mobile in 3.1 minutes. The suite retains all 66 existing checks plus 15 reference-specific checks. Main-page and restored-panel WCAG A/AA sweeps, overflow checks and unexpected console-error checks passed. Native browser review covered desktop/mobile hero and training, recipe layouts, tablet analytics, the drawer and first-visit local entry. Public media/fonts loaded successfully with the existing CSP; reduced motion and aborted-media poster fallback passed. Production dependency audit: zero vulnerabilities.

Backup: ../.snapshots/fitmind-before-reference-ui. No existing tracking records or database schema were changed by this visual adaptation.

The exact Display font remains the only unavailable supplied asset; its URL returns 404. All tracking and account capabilities are preserved. Earlier production SMTP/recovery acceptance, hosting/domain and optional provider-integration gates remain as documented in VERIFICATION.md. This UI task did not deploy publicly or alter hosted services.

### Scroll update implementation

The latest request replaces timed playback with scroll seeking. Scroll and resize listeners coalesce updates into requestAnimationFrame; pending seeks finish before the latest position is applied. The video stays paused, and the hero's sticky stage releases normally at the end of its scroll range. Native anchor links and keyboard scrolling remain available. Reduced-motion/data-saving defaults disable the scroll effect unless the visitor enables it. Source fallback errors cannot disable a healthy selected video. Reference: [HTMLMediaElement currentTime](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime).

Latest scroll-update verification: **27/27 unit/database tests and 81/81 desktop/tablet/mobile browser checks passed**, plus lint/types and production build. Regression coverage includes source fallback errors, forward/reverse seeking, pinning, idle frames and pause/enable. Exact scroll/frame restoration after refresh and account-page scrolling were independently checked in native Chrome. The updated app is running at http://localhost:3000.
