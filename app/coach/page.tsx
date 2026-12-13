'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CoachPanels from '@/app/components/CoachPanels';
import { useUser } from '@/app/context/UserContext';
import { Card, Field, Page } from '@/app/components/UI';
type Message = { role: 'user' | 'assistant'; content: string };
export default function CoachPage() {
  const { mode } = useUser();
  const [configured, setConfigured] = useState(false);
  const [checking, setChecking] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [shareContext, setShareContext] = useState(false);
  const [shareProfile, setShareProfile] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const abort = useRef<AbortController | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/health', { signal: AbortSignal.timeout(10000) })
      .then((r) => r.json())
      .then((result) => {
        if (!cancelled) {
          setConfigured(Boolean(result.aiConfigured));
          const prompt = new URLSearchParams(window.location.search).get('prompt');
          if (prompt) setInput(prompt.slice(0, 4000));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
      abort.current?.abort();
    };
  }, []);
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (pending || !input.trim()) return;
    const next = [...messages, { role: 'user' as const, content: input.trim() }].slice(-19);
    setPending(true);
    setError('');
    const controller = new AbortController();
    abort.current = controller;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, shareContext, shareProfile }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(35000)]),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Your question could not be sent.');
      setMessages([...next, { role: 'assistant', content: result.content }]);
      setInput('');
    } catch (cause) {
      setError(
        controller.signal.aborted
          ? 'Request cancelled.'
          : cause instanceof Error
            ? cause.message
            : 'Unable to reach the AI coach.',
      );
    } finally {
      setPending(false);
      abort.current = null;
    }
  }
  const available = mode === 'cloud' && configured;
  return (
    <Page
      title="AI coach"
      description="Ask an educational fitness question. AI responses can be inaccurate; verify important advice with a qualified professional."
    >
      {checking ? (
        <p role="status">Checking AI availability...</p>
      ) : !available ? (
        <div className="notice">
          <p>
            {mode === 'local'
              ? 'AI coaching requires a signed-in cloud account and a configured provider. Local records are never sent to the AI provider.'
              : 'AI coaching is not configured on this deployment.'}
          </p>
          {mode === 'local' && (
            <Link className="button" href="/login">
              Sign in to an account
            </Link>
          )}
        </div>
      ) : (
        <div className="notice">
          Sending a question shares your message history with OpenRouter and the configured model
          provider. Choose below whether to include profile targets or a seven-day activity summary.
          Private records are excluded by default. Up to 20 requests per hour.
        </div>
      )}
      <CoachPanels onPrompt={setInput} />
      <Card title="Your conversation" className="history-panel">
        <div className="chat" role="log" aria-label="Coach conversation" aria-live="polite">
          {messages.length ? (
            messages.map((m, i) => (
              <div key={i} className={`message ${m.role}`}>
                <small>{m.role === 'user' ? 'You' : 'FitMind AI'}</small>
                {m.content}
              </div>
            ))
          ) : (
            <p className="muted">
              Ask about planning a routine, organizing your meals, or understanding your tracking
              goals. Conversations last only for this visit.
            </p>
          )}
        </div>
        <form onSubmit={send}>
          <Field label="Your question">
            <textarea
              aria-label="Your question"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              required
              maxLength={4000}
              disabled={!available || pending}
            />
          </Field>
          <div className="row">
            <label className="row">
              <input
                type="checkbox"
                checked={shareProfile}
                onChange={(e) => setShareProfile(e.target.checked)}
                disabled={!available || pending}
              />
              Include my saved profile targets
            </label>
            <label className="row">
              <input
                type="checkbox"
                checked={shareContext}
                onChange={(e) => setShareContext(e.target.checked)}
                disabled={!available || pending}
              />
              Share my last 7 days of saved activity with this question
            </label>
            <button className="primary" type="submit" disabled={!available || pending}>
              {pending ? 'Waiting for coach...' : 'Send question'}
            </button>
            {pending && (
              <button type="button" onClick={() => abort.current?.abort()}>
                Cancel request
              </button>
            )}
            <button
              type="button"
              disabled={pending || !messages.length}
              onClick={() => setMessages([])}
            >
              Clear conversation
            </button>
          </div>
        </form>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </Card>
    </Page>
  );
}
