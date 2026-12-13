'use client';
import { useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useUser } from '@/app/context/UserContext';
import { errorMessage } from '@/lib/domain';
import { download } from '@/lib/export';
import { LOCAL_KEY } from '@/lib/local-storage';

export function Page({
  title,
  eyebrow = 'Your performance workspace',
  description,
  children,
  actions,
  headingLevel = 1,
  id,
}: {
  title: string;
  eyebrow?: string;
  description: string;
  children: ReactNode;
  actions?: ReactNode;
  headingLevel?: 1 | 2;
  id?: string;
}) {
  const { mode, loading, error, refreshData } = useUser();
  return (
    <div className="page-inner" id={id}>
      <header className="page-header">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          {headingLevel === 1 ? <h1>{title}</h1> : <h2 className="page-title">{title}</h2>}
          <p className="muted">{description}</p>
        </div>
        <div className="actions">{actions}</div>
      </header>
      {loading ? (
        <Skeleton />
      ) : error ? (
        <div className="notice error" role="alert">
          <p>{error}</p>
          <button onClick={() => void refreshData()}>Reload workspace</button>
          <button
            onClick={() =>
              download(
                'fitmind-local-recovery.json',
                localStorage.getItem(LOCAL_KEY) || '{}',
                'application/json',
              )
            }
          >
            Export local recovery file
          </button>
          <Link href="/login">Sign in</Link>
        </div>
      ) : mode === 'anonymous' ? (
        <Empty
          title="Open your workspace"
          description="Sign in to a cloud account or continue in local mode."
          href="/login"
          action="Get started"
        />
      ) : (
        children
      )}
    </div>
  );
}
export function Skeleton() {
  return (
    <div role="status" aria-label="Loading workspace" className="skeleton-grid">
      {[1, 2, 3].map((n) => (
        <div key={n} className="skeleton" />
      ))}
      <span className="sr-only">Loading workspace...</span>
    </div>
  );
}
export function Card({
  title,
  children,
  className = '',
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
export function Empty({
  title,
  description,
  href,
  action,
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      <p>{description}</p>
      {href && (
        <Link className="button primary" href={href}>
          {action || 'Get started'}
        </Link>
      )}
    </div>
  );
}
export function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: ReactNode;
  detail?: string;
}) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}
export function Meter({
  label,
  value,
  target,
  unit = 'g',
}: {
  label: string;
  value: number;
  target: number | null;
  unit?: string;
}) {
  return (
    <div className="meter">
      <div>
        <span>{label}</span>
        <strong>
          {Math.round(value)} {unit}
          {target ? ` / ${target}` : ''}
        </strong>
      </div>
      {target ? (
        <progress aria-label={label} value={Math.min(value, target)} max={target} />
      ) : (
        <small className="muted">Set a target in Settings</small>
      )}
    </div>
  );
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function AsyncForm({
  onSubmit,
  children,
  success = 'Saved successfully.',
  className = '',
}: {
  onSubmit: (form: FormData) => Promise<void>;
  children: ReactNode;
  success?: string;
  className?: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    setPending(true);
    setError('');
    setMessage('');
    try {
      await onSubmit(values);
      setMessage(success);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={submit} className={className}>
      <fieldset disabled={pending}>{children}</fieldset>
      {pending && <p role="status">Saving...</p>}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="form-success" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
export function Action({
  children,
  onClick,
  className = '',
  label,
}: {
  children: ReactNode;
  onClick: () => Promise<void>;
  className?: string;
  label?: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  return (
    <span className="action-wrap">
      <button
        aria-label={label}
        className={className}
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError('');
          try {
            await onClick();
          } catch (cause) {
            setError(errorMessage(cause));
          } finally {
            setPending(false);
          }
        }}
      >
        {pending ? 'Saving...' : children}
      </button>
      {error && (
        <span className="form-error" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}
export const numberOrNull = (value: FormDataEntryValue | null) =>
  value === null || String(value).trim() === '' ? null : Number(value);
