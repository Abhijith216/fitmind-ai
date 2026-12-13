'use client';
import Link from 'next/link';
import { Check, Plus, ArrowUpRight, Flame as Fire } from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { localDate, checkInSchema } from '@/lib/domain';
import { checkInScore, insights, streak } from '@/lib/insights';
import { Action, AsyncForm, Card, Field } from './UI';
import { Ring } from './RichUI';
export function MissionPanel() {
  const { data, mutate } = useUser();
  const today = localDate(),
    tasks = data.tasks.filter((t) => t.log_date === today),
    done = tasks.filter((t) => t.completed).length;
  return (
    <Card title="Daily mission" className="mission-panel">
      <div className="row between">
        <p className="muted">Small actions. Real consistency.</p>
        <span className="badge">
          {done} / {tasks.length} complete
        </span>
      </div>
      {tasks.length > 0 && (
        <progress aria-label="Daily mission completion" max={tasks.length} value={done} />
      )}
      <div className="mission-list">
        {tasks.map((task) => (
          <div className={`mission-row ${task.completed ? 'complete' : ''}`} key={task.id}>
            <Action
              label={`Toggle mission ${task.title}`}
              onClick={() =>
                mutate((current) => ({
                  ...current,
                  tasks: current.tasks.map((t) =>
                    t.id === task.id ? { ...t, completed: !t.completed } : t,
                  ),
                }))
              }
            >
              <Check size={17} aria-hidden />
            </Action>
            <span>{task.title}</span>
            <Action
              label={`Remove mission ${task.title}`}
              className="quiet"
              onClick={() =>
                mutate((current) => ({
                  ...current,
                  tasks: current.tasks.filter((t) => t.id !== task.id),
                }))
              }
            >
              Remove
            </Action>
          </div>
        ))}
      </div>
      {!tasks.length && (
        <p className="muted">
          Build a checklist for your day. Nothing is marked complete until you do it.
        </p>
      )}
      <AsyncForm
        success="Mission added."
        onSubmit={async (form) => {
          await mutate((current) => ({
            ...current,
            tasks: [
              ...current.tasks,
              {
                id: crypto.randomUUID(),
                title: String(form.get('task')).trim(),
                log_date: today,
                completed: false,
              },
            ],
          }));
        }}
      >
        <div className="inline-form">
          <Field label="New mission">
            <input name="task" maxLength={120} required />
          </Field>
          <button type="submit" aria-label="Add mission">
            <Plus size={19} />
          </button>
        </div>
      </AsyncForm>
      <div className="streak-line">
        <Fire size={18} />
        <strong>{streak(data)} day streak</strong>
        <span>Based on your saved activity</span>
      </div>
    </Card>
  );
}
export function CheckInPanel() {
  const { data, mutate } = useUser();
  const today = localDate(),
    entry = data.checkins.find((c) => c.log_date === today),
    readiness = checkInScore(data);
  return (
    <Card title="Daily check-in">
      <div id="daily-checkin" className="checkin-overview">
        {readiness !== null ? (
          <Ring value={readiness} label="Self-reported training check-in" detail="check-in" />
        ) : (
          <div className="score-awaiting">
            --<small>Awaiting check-in</small>
          </div>
        )}
        <div>
          <h3>{entry ? 'Your planning context is saved' : 'How are you feeling today?'}</h3>
          <p className="muted">
            Energy, soreness and stress form this personal check-in score. It is not a medical
            readiness test.
          </p>
        </div>
      </div>
      <AsyncForm
        success="Check-in saved."
        onSubmit={async (form) => {
          const value = checkInSchema.parse({
            log_date: today,
            sleep_hours: Number(form.get('sleep')),
            energy: Number(form.get('energy')),
            soreness: Number(form.get('soreness')),
            stress: Number(form.get('stress')),
            steps: form.get('steps') ? Number(form.get('steps')) : undefined,
          });
          await mutate((current) => ({
            ...current,
            checkins: [...current.checkins.filter((c) => c.log_date !== today), value],
          }));
        }}
      >
        <div className="form-grid">
          <Field label="Sleep last night (hours)">
            <input
              name="sleep"
              type="number"
              min="0"
              max="24"
              step=".1"
              defaultValue={entry?.sleep_hours}
              required
            />
          </Field>
          <Field label="Steps today (optional)">
            <input
              name="steps"
              type="number"
              min="0"
              max="100000"
              step="1"
              defaultValue={entry?.steps}
            />
          </Field>
          {(['energy', 'soreness', 'stress'] as const).map((key) => (
            <Field
              key={key}
              label={
                key === 'energy'
                  ? 'Energy (1 low, 5 high)'
                  : key === 'soreness'
                    ? 'Soreness (1 low, 5 high)'
                    : 'Stress (1 low, 5 high)'
              }
            >
              <select name={key} defaultValue={entry?.[key] ?? 3}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </Field>
          ))}
        </div>
        <div className="form-actions">
          <button className="primary" type="submit">
            Save check-in
          </button>
        </div>
      </AsyncForm>
    </Card>
  );
}
export function InsightFeed() {
  const { data } = useUser();
  return (
    <Card title="Performance insights">
      <div className="insight-list">
        {insights(data).map((item) => (
          <Link className="insight-item" key={item.title} href={item.href}>
            <span className="insight-mark">
              <ArrowUpRight size={20} />
            </span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <small>{item.action}</small>
            </div>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
    </Card>
  );
}
