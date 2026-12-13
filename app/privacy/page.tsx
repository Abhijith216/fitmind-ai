import Link from 'next/link';
export const metadata = { title: 'Privacy & data' };
export default function PrivacyPage() {
  return (
    <div className="page-inner">
      <header className="page-header">
        <div>
          <p className="eyebrow">Your records, your choices</p>
          <h1>Privacy & data</h1>
          <p className="muted">How this application handles the information you enter.</p>
        </div>
      </header>
      <div className="stack">
        <section className="panel">
          <h2>Local mode</h2>
          <p>
            Your workspace is stored in this browser localStorage. It is not encrypted with a
            personal password. Anyone using this browser profile can open it. Data can be lost if
            you clear site data, use private browsing, or change devices. Use Settings to export a
            backup.
          </p>
          <p>
            Signing out removes the local-mode access cookie but preserves these records. Clear this
            site data in browser settings to delete local records.
          </p>
        </section>
        <section className="panel">
          <h2>Cloud accounts</h2>
          <p>
            When configured, Supabase handles authentication and stores your workspace under your
            account. The application uses server-verified sessions and row-level ownership policies.
            Your deployment operator controls hosting, backups, retention and account deletion.
          </p>
          <p>
            Local records are separate from cloud records and are never automatically uploaded on
            sign-in.
          </p>
        </section>
        <section className="panel">
          <h2>AI conversations</h2>
          <p>
            AI coaching is optional and available only for signed-in cloud accounts when a provider
            is configured. Sending a question shares the conversation with OpenRouter and the
            configured model provider. Profile targets and tracking records are excluded by default.
            You can explicitly include profile targets or a seven-day aggregate activity summary
            with a question. Routine generation sends only equipment, focus, duration and intensity
            selected in the builder, plus its exercise catalogue. Conversations are held in page
            memory and cleared on refresh or navigation.
          </p>
          <p>
            No advertising or product analytics tracker is included in this application. Hosting and
            authentication providers may collect operational logs under their own policies.
          </p>
        </section>
        <section className="panel">
          <h2>Optional community</h2>
          <p>
            Joining publishes your chosen alias and weekly aggregate counts of completed workouts,
            training days, food-logging days and daily check-ins to signed-in members. Points are
            calculated from these counts. Your meal names, measurements, exercise loads, account
            email and private notes remain private. Kudos and rival invitations stay inside the app.
            Leaving removes your public profile, kudos and invitations while preserving private
            tracking records. Downloaded share cards contain the name and counts shown in the
            preview; you decide where to share them.
          </p>
        </section>
        <section className="panel">
          <h2>Export and remove data</h2>
          <p>
            Export your workspace as JSON in Settings, or download nutrition and measurement CSV
            reports. For cloud account removal, contact the operator who provided your deployment or
            use the Supabase administration console if you operate it.
          </p>
          <Link className="button primary" href="/settings">
            Open Settings
          </Link>
        </section>
      </div>
    </div>
  );
}
