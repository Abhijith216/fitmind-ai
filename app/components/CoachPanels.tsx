'use client';
import { useState } from 'react';
import { Brain, NotebookPen as Notebook, ArrowUpRight } from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Action, AsyncForm, Card, Field } from './UI';
import { Segments } from './RichUI';
import { InsightFeed, MissionPanel } from './Missions';
import { ScenarioPlanner } from './Intelligence';
import { localDate, nutritionTotals } from '@/lib/domain';
export default function CoachPanels({ onPrompt }: { onPrompt: (value: string) => void }) {
  const { data } = useUser();
  const [tab, setTab] = useState('Situation report');
  const { mutate } = useUser();
  const today = localDate(),
    total = nutritionTotals(data.food.filter((f) => f.log_date === today));
  const prompts = [
    'Help me choose a workout for today.',
    'Help me plan a week of meals.',
    'How can I make my training more consistent?',
    'How should I organize recovery days?',
  ];
  return (
    <div className="stack history-panel">
      <Card title="Coach workspace">
        <Segments
          label="Coach workspace views"
          options={['Situation report', 'Daily missions', 'Planning lab', 'Memory & notes']}
          value={tab}
          onChange={setTab}
        />
        {tab === 'Situation report' && (
          <div className="workspace-columns">
            <div>
              <div className="row">
                <Brain size={30} />
                <h3>Context you control</h3>
              </div>
              <p className="muted">
                Your saved focus is {data.profile.current_phase}. Today you have{' '}
                {data.food.filter((f) => f.log_date === today).length} food entries,{' '}
                {Math.round(total.protein)} g logged protein and{' '}
                {data.workouts.filter((w) => w.log_date === today && w.finished_at).length}{' '}
                completed sessions.
              </p>
              <div className="list">
                {prompts.map((p) => (
                  <button
                    className="row between"
                    key={p}
                    onClick={() => {
                      onPrompt(p);
                      document
                        .querySelector<HTMLTextAreaElement>('textarea[aria-label="Your question"]')
                        ?.focus();
                    }}
                  >
                    {p}
                    <ArrowUpRight size={18} />
                  </button>
                ))}
              </div>
              <p className="muted">
                Suggestions prepare your question; choose Send when ready. The coach cannot silently
                change your records.
              </p>
            </div>
            <InsightFeed />
          </div>
        )}
        {tab === 'Daily missions' && <MissionPanel />}
        {tab === 'Planning lab' && <ScenarioPlanner />}
        {tab === 'Memory & notes' && (
          <>
            <div className="row">
              <Notebook size={28} />
              <h3>A notebook for your training decisions</h3>
            </div>
            <p className="muted">
              Notes stay in your workspace. They are not sent to the AI unless you paste them into a
              question. Clear conversations separately using the chat controls.
            </p>
            <AsyncForm
              onSubmit={async (f) => {
                await mutate((c) => ({
                  ...c,
                  notes: [
                    ...c.notes,
                    {
                      id: crypto.randomUUID(),
                      title: String(f.get('title')).trim(),
                      body: String(f.get('body')).trim(),
                      created_at: new Date().toISOString(),
                    },
                  ],
                }));
              }}
            >
              <Field label="Note title">
                <input name="title" maxLength={120} required />
              </Field>
              <Field label="Coaching note">
                <textarea name="body" maxLength={4000} required />
              </Field>
              <button type="submit" className="primary">
                Save coaching note
              </button>
            </AsyncForm>
            <div className="feature-grid">
              {data.notes.map((n) => (
                <article className="feature-card" key={n.id}>
                  <small>{n.created_at.slice(0, 10)}</small>
                  <h3>{n.title}</h3>
                  <p style={{ whiteSpace: 'pre-wrap' }}>{n.body}</p>
                  <Action
                    label={`Delete note ${n.title}`}
                    onClick={() =>
                      mutate((c) => ({ ...c, notes: c.notes.filter((x) => x.id !== n.id) }))
                    }
                  >
                    Remove note
                  </Action>
                </article>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
