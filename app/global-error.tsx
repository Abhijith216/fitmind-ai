'use client';
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          background: '#f4f6ef',
          color: '#1f2a1d',
          fontFamily: 'Helvetica Neue, Helvetica, Arial, sans-serif',
          padding: 'clamp(24px, 6vw, 80px)',
          minHeight: '100vh',
          margin: 0,
        }}
      >
        <h1>FitMind could not load.</h1>
        <p>Please retry. Your saved records have not been changed.</p>
        <button onClick={reset}>Try again</button>
      </body>
    </html>
  );
}
