import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="page-inner">
      <section className="panel">
        <p className="eyebrow">404 - Page not found</p>
        <h1>Let us get you back on track.</h1>
        <p>This address does not match a page in your workspace.</p>
        <Link className="button primary" href="/">
          Back to dashboard
        </Link>
      </section>
    </div>
  );
}
