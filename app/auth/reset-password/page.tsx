'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { AsyncForm, Card, Field } from '@/app/components/UI';
export default function ResetPasswordPage() {
  const [state, setState] = useState<'checking' | 'ready' | 'invalid'>('checking');
  const [done, setDone] = useState(false);
  useEffect(() => {
    let cancelled = false;
    async function check() {
      try {
        const client = createClient();
        if (!client) {
          if (!cancelled) setState('invalid');
          return;
        }
        const url = new URL(window.location.href);
        const code = url.searchParams.get('code');
        if (code) {
          const { error } = await client.auth.exchangeCodeForSession(code);
          if (error) throw error;
          window.history.replaceState({}, '', url.pathname);
        }
        const {
          data: { user },
          error,
        } = await client.auth.getUser();
        if (!cancelled) setState(user && !error ? 'ready' : 'invalid');
      } catch {
        if (!cancelled) setState('invalid');
      }
    }
    void check();
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <div className="reset-page">
      <h1>Reset your password</h1>
      <Card title="Choose a new password">
        {state === 'checking' ? (
          <p role="status">Checking your reset link...</p>
        ) : state === 'invalid' ? (
          <>
            <p role="alert">
              This reset link is invalid or expired. Request a new link from the sign-in page.
            </p>
            <Link className="button" href="/login">
              Back to sign in
            </Link>
          </>
        ) : done ? (
          <>
            <p role="status">Your password was updated. Sign in with your new password.</p>
            <Link className="button primary" href="/login">
              Sign in
            </Link>
          </>
        ) : (
          <AsyncForm
            success=""
            onSubmit={async (form) => {
              const password = String(form.get('password')),
                confirm = String(form.get('confirm'));
              if (password !== confirm) throw new Error('Passwords do not match.');
              const client = createClient();
              if (!client) throw new Error('Account service is unavailable.');
              const { error } = await client.auth.updateUser({ password });
              if (error)
                throw new Error('Password could not be updated. Request a new reset link.');
              await client.auth.signOut();
              setDone(true);
            }}
          >
            <Field label="New password">
              <input
                name="password"
                type="password"
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </Field>
            <Field label="Confirm new password">
              <input
                name="confirm"
                type="password"
                minLength={10}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </Field>
            <button type="submit" className="primary">
              Update password
            </button>
          </AsyncForm>
        )}
      </Card>
    </div>
  );
}
