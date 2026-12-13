# Technology stack

## Delivered stack (2026-11-12)

- Node.js 24 LTS; npm lockfile and clean-install CI.
- Next.js 16.4.6 App Router / React and React DOM 19.3.1 / strict TypeScript.
- Supabase SSR 0.12.7 and supabase-js 2.119.0, pinned.
- Zod 4.6.7 for shared server/client workspace validation.
- Lucide React 1.72.0 and responsive cream/forest/sage CSS adapted from the supplied reference. Locally served Neue Haas Text/Inter, scroll-driven forward-only landscape video and static fallback.
- OpenRouter direct HTTPS API, explicit configured model, no static fallback. The local environment now uses the available free router, without purchasing credits.
- Node test runner via tsx; embedded PostgreSQL PGlite; Playwright desktop/tablet/mobile; axe-core WCAG A/AA; ESLint and Prettier.
- SQL: private-per-user JSONB workspace, optimistic revision control, RLS, protected per-account/hour quota, legacy ownership policies and foreign-key indexes.
- No service-role key, advertising tracker or product-analytics service is used by the application.

## Configuration

See .env.example. Public Supabase URL/key and optional provider visibility are embedded at build time. OPENROUTER_API_KEY, OPENROUTER_MODEL and APP_ORIGIN are server settings. Secret values are never included in reports.

Local tracking works with no configuration. Cloud mode requires an active Supabase project and reviewed SQL setup. The existing project has been restored and setup/hardening applied with recorded migrations. AI requests require a verified cloud account and a working provider/model. Free provider capacity is variable and not a production SLA.
