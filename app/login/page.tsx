'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ScrollVideoBg from '@/app/components/ScrollVideoBg';
import { createClient } from '@/utils/supabase/client';
import { safeNext } from '@/lib/auth';
import { enterLocalWorkspace } from '@/lib/local-entry';
import { AsyncForm, Card, Field } from '@/app/components/UI';

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="auth-loading" role="status">
          Opening your workspace...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const initialMode = params.get('mode');
  const mode = initialMode === 'signup' || initialMode === 'reset' ? initialMode : 'login';
  const setMode = (next: 'login' | 'signup' | 'reset') => {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', next);
    router.replace(url.pathname + url.search, { scroll: false });
  };
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [oauthError, setOauthError] = useState('');
  const [oauthPending, setOauthPending] = useState(false);
  const client = createClient();
  useEffect(() => {
    queueMicrotask(() => {
      const url = new URL(window.location.href);
      const fragment = new URLSearchParams(url.hash.slice(1));
      if (url.searchParams.has('error') || fragment.has('error')) {
        setOauthError(
          fragment.get('error_code') === 'otp_expired'
            ? 'This email link has expired or was already used. Request a new link.'
            : 'Sign-in could not be completed. Please try again.',
        );
        url.searchParams.delete('error');
        window.history.replaceState({}, '', url.pathname + url.search);
      }
    });
  }, [initialMode]);
  const providers = (process.env.NEXT_PUBLIC_AUTH_PROVIDERS || '')
    .split(',')
    .filter((p) => p === 'google' || p === 'github');
  const target = () => safeNext(new URLSearchParams(window.location.search).get('next'));
  return (
    <div className="auth-page">
      <ScrollVideoBg className="auth-video" controls={true} />
      <div className="auth-grid">
        <section className="auth-intro">
          <p className="brand">
            FitMind <b>AI</b>
          </p>
          <h1>
            Build your
            <br />
            <span>consistency.</span>
          </h1>
          <p className="muted">
            One workspace for your meals, training and progress. Start with your own data, then
            build habits that last.
          </p>
          <ul>
            <li>Record meals, water and body measurements</li>
            <li>Plan sessions and log every set</li>
            <li>Review your progress and export your records</li>
          </ul>
          <p className="muted">
            Local mode works without an account. Your records stay on this browser and are not
            backed up automatically.
          </p>
        </section>
        <Card
          title={
            mode === 'signup'
              ? 'Create your account'
              : mode === 'reset'
                ? 'Reset your password'
                : 'Welcome back'
          }
        >
          <div className="auth-switch">
            <button
              aria-pressed={mode === 'login'}
              onClick={() => {
                setMode('login');
                setMessage('');
                setOauthError('');
              }}
            >
              Sign in
            </button>
            <button
              aria-pressed={mode === 'signup'}
              onClick={() => {
                setMode('signup');
                setMessage('');
                setOauthError('');
              }}
            >
              Create account
            </button>
          </div>
          {!client && (
            <p className="notice">
              Cloud accounts are not configured on this deployment. Continue in local mode below.
            </p>
          )}
          <AsyncForm
            key={mode}
            success=""
            onSubmit={async (form) => {
              setMessage('');
              if (!client)
                throw new Error('Cloud accounts are not configured. Continue in local mode.');
              const email = String(form.get('email')).trim();
              const password = String(form.get('password') || '');
              if (mode === 'reset') {
                const { error } = await client.auth.resetPasswordForEmail(email, {
                  redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
                });
                if (error)
                  throw new Error('Password reset is unavailable. Please try again later.');
                setMessage('If an account exists for this email, you will receive a reset link.');
              } else if (mode === 'signup') {
                const { data, error } = await client.auth.signUp({
                  email,
                  password,
                  options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
                });
                if (error) throw new Error(error.message);
                if (data.session) {
                  document.cookie = 'guest_mode=; path=/; max-age=0';
                  window.location.assign(target());
                } else setMessage('Check your email to confirm your account, then sign in.');
              } else {
                const { error } = await client.auth.signInWithPassword({ email, password });
                if (error)
                  throw new Error(
                    'Sign-in failed. Check your email and password, or try password recovery.',
                  );
                document.cookie = 'guest_mode=; path=/; max-age=0';
                window.location.assign(target());
              }
            }}
          >
            <Field label="Email address">
              <input name="email" type="email" autoComplete="email" required maxLength={254} />
            </Field>
            {mode !== 'reset' && (
              <>
                <Field label="Password">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'signup' ? 10 : 1}
                    maxLength={128}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  />
                </Field>
                <button
                  type="button"
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide password' : 'Show password'}
                </button>
                {mode === 'signup' && (
                  <p className="muted">
                    <small>Use at least 10 characters and a unique password.</small>
                  </p>
                )}
              </>
            )}
            <div className="form-actions">
              <button className="primary" type="submit" disabled={!client}>
                {mode === 'signup'
                  ? 'Create account'
                  : mode === 'reset'
                    ? 'Send reset link'
                    : 'Sign in to account'}
              </button>
            </div>
          </AsyncForm>
          {message && (
            <p className="form-success" role="status">
              {message}
            </p>
          )}
          {mode !== 'reset' && (
            <button
              style={{ marginTop: 16 }}
              onClick={() => {
                setMode('reset');
                setMessage('');
              }}
            >
              Forgot password?
            </button>
          )}
          {client && providers.length > 0 && (
            <div className="row" style={{ marginTop: 20 }}>
              {providers.map((provider) => (
                <button
                  disabled={oauthPending}
                  key={provider}
                  onClick={async () => {
                    setOauthPending(true);
                    setOauthError('');
                    try {
                      const { error } = await client.auth.signInWithOAuth({
                        provider: provider as 'google' | 'github',
                        options: { redirectTo: `${window.location.origin}/auth/callback` },
                      });
                      if (error) throw error;
                    } catch {
                      setOauthError('Unable to start provider sign-in. Please try again.');
                      setOauthPending(false);
                    }
                  }}
                >
                  Continue with {provider}
                </button>
              ))}
            </div>
          )}
          {oauthError && (
            <p role="alert" className="form-error">
              {oauthError}
            </p>
          )}
          <div className="divider" />
          <button
            id="local-mode"
            className="primary"
            style={{ width: '100%' }}
            onClick={() => {
              enterLocalWorkspace(target());
            }}
          >
            Continue in local mode
          </button>
          <p className="muted" style={{ marginTop: 12 }}>
            <small>No sample records. Create your own workspace.</small>
          </p>
        </Card>
      </div>
    </div>
  );
}
