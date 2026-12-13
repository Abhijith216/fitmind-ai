'use client';
import { useState } from 'react';
import { Trophy, Target, Medal } from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Action, AsyncForm, Card, Empty, Field } from './UI';
import { Modal, TrendChart } from './RichUI';
import { achievements, dailyRows } from '@/lib/insights';
import { goalSchema, localDate, offsetDate, type Workspace } from '@/lib/domain';
import { goalValue } from '@/lib/planning';
export function AchievementGallery() {
  const { data } = useUser();
  return (
    <Card title="Achievements">
      <div className="badge-gallery">
        {achievements(data).map((a) => (
          <article key={a.id} className={a.value >= a.target ? 'earned' : 'locked'}>
            <Medal size={32} strokeWidth={a.value >= a.target ? 2 : 1.5} />
            <h3>{a.title}</h3>
            <p className="muted">{a.detail}</p>
            <progress aria-label={a.title} max={a.target} value={Math.min(a.value, a.target)} />
            <small>
              {Math.min(a.value, a.target)} / {a.target}
              {a.value >= a.target ? ' · Earned' : ''}
            </small>
          </article>
        ))}
      </div>
    </Card>
  );
}
export default function GoalHub() {
  const { data, mutate } = useUser();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Workspace['goals'][number] | null>(null);
  const days = dailyRows(data, 30);
  return (
    <div className="stack history-panel">
      <Card title="Your goals">
        <div className="row between">
          <p className="muted">
            Give progress a direction. Every goal uses saved records in its date range.
          </p>
          <button
            className="primary"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Target size={18} />
            Create goal
          </button>
        </div>
        {data.goals.length ? (
          <div className="feature-grid">
            {data.goals.map((g) => {
              const value = goalValue(data, g),
                weight = g.metric === 'weight',
                done =
                  value !== null && (weight ? Math.abs(value - g.target) < 0.1 : value >= g.target);
              return (
                <article className="feature-card" key={g.id}>
                  <div className="row between">
                    <Trophy size={24} strokeWidth={done ? 2 : 1.5} />
                    <span className="badge">
                      {done ? 'Reached' : g.end_date < localDate() ? 'Period ended' : 'In progress'}
                    </span>
                  </div>
                  <h3>{g.title}</h3>
                  <strong>
                    {value === null ? 'Awaiting records' : Math.round(value * 10) / 10}
                    {weight ? ' kg' : ''} / {g.target}
                    {weight ? ' kg' : ''}
                  </strong>
                  <p className="muted">
                    {g.metric === 'protein'
                      ? 'Average protein per logged day (g)'
                      : g.metric === 'logging'
                        ? 'Food logging days'
                        : g.metric === 'volume'
                          ? 'Recorded training volume (kg)'
                          : g.metric === 'workouts'
                            ? 'Completed sessions'
                            : 'Latest recorded weight; target reached within 0.1 kg'}
                  </p>
                  {!weight && (
                    <progress
                      aria-label={g.title + ' progress'}
                      max={g.target}
                      value={Math.min(value || 0, g.target)}
                    />
                  )}
                  <p className="muted">
                    {g.start_date} → {g.end_date}
                  </p>
                  <button
                    aria-label={`Edit goal ${g.title}`}
                    onClick={() => {
                      setEditing(g);
                      setOpen(true);
                    }}
                  >
                    Edit goal
                  </button>
                  <Action
                    label={`Delete goal ${g.title}`}
                    onClick={() =>
                      mutate((c) => ({ ...c, goals: c.goals.filter((x) => x.id !== g.id) }))
                    }
                  >
                    Remove goal
                  </Action>
                </article>
              );
            })}
          </div>
        ) : (
          <Empty
            title="A goal you can measure"
            description="Choose a workout count, logging habit, training volume, protein average or personal weight target."
          />
        )}
      </Card>
      <div className="grid">
        <Card title="Training momentum">
          <TrendChart
            label="Completed sessions over 30 days"
            unit="sessions"
            bars
            points={days.map((d) => ({ label: d.date, value: d.sessions }))}
          />
        </Card>
        <Card title="Protein consistency">
          <TrendChart
            label="Logged protein over 30 days"
            unit="g"
            points={days.map((d) => ({ label: d.date, value: d.logged ? d.protein : null }))}
          />
        </Card>
      </div>
      <AchievementGallery />
      {open && (
        <Modal
          title={editing ? 'Edit your goal' : 'Create a measurable goal'}
          onClose={() => setOpen(false)}
        >
          <AsyncForm
            onSubmit={async (f) => {
              const goal = goalSchema.parse({
                id: editing?.id || crypto.randomUUID(),
                title: f.get('title'),
                metric: f.get('metric'),
                target: Number(f.get('target')),
                start_date: f.get('start'),
                end_date: f.get('end'),
              });
              await mutate((c) => ({
                ...c,
                goals: editing
                  ? c.goals.map((g) => (g.id === editing.id ? goal : g))
                  : [...c.goals, goal],
              }));
              setOpen(false);
            }}
          >
            <Field label="Goal name">
              <input name="title" required maxLength={120} defaultValue={editing?.title} />
            </Field>
            <Field label="Goal metric">
              <select name="metric" defaultValue={editing?.metric}>
                <option value="workouts">Completed workouts</option>
                <option value="logging">Food logging days</option>
                <option value="volume">Training volume (kg)</option>
                <option value="protein">Average logged protein (g/day)</option>
                <option value="weight">Body weight (kg)</option>
              </select>
            </Field>
            <Field label="Goal target">
              <input
                name="target"
                type="number"
                min=".1"
                max="1000000"
                step=".1"
                required
                defaultValue={editing?.target}
              />
            </Field>
            <div className="form-grid">
              <Field label="Goal start">
                <input
                  name="start"
                  type="date"
                  defaultValue={editing?.start_date || localDate()}
                  required
                />
              </Field>
              <Field label="Goal deadline">
                <input
                  name="end"
                  type="date"
                  defaultValue={editing?.end_date || offsetDate(30)}
                  required
                />
              </Field>
            </div>
            <button className="primary" type="submit">
              Save goal
            </button>
          </AsyncForm>
        </Modal>
      )}
    </div>
  );
}
