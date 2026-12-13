'use client';
import Link from 'next/link';
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="page-inner">
      <section className="panel">
        <h1>This page could not load.</h1>
        <p>Your saved records have not been changed. Try again, or return to your dashboard.</p>
        <div className="row">
          <button className="primary" onClick={reset}>
            Try again
          </button>
          <Link className="button" href="/">
            Dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
