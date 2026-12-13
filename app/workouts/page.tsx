'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkoutStudio, { WorkoutGuide } from '@/app/components/WorkoutStudio';
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/context/UserContext';
import { Action, AsyncForm, Card, Empty, Field, Metric, Page } from '@/app/components/UI';
import { localDate, setInputSchema, workoutVolume } from '@/lib/domain';

function Timer({ start }: { start: string }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const update = () =>
      setSeconds(Math.max(0, Math.floor((Date.now() - Date.parse(start)) / 1000)));
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [start]);
  return (
    <span aria-label="Elapsed time">
      {Math.floor(seconds / 60)}m {seconds % 60}s
    </span>
  );
}
export default function WorkoutsPage() {
  const { data, mutate } = useUser();
  const router = useRouter();
  const active = data.workouts.find((w) => !w.finished_at);
  const history = data.workouts
    .filter((w) => w.finished_at)
    .sort((a, b) => b.started_at.localeCompare(a.started_at));
  const names = [...new Set(data.workouts.flatMap((w) => w.sets.map((s) => s.exercise)))];
  return (
    <Page
      title="Workouts"
      description="Start a session, record each set, and finish when you're done. Your active session survives a refresh."
    >
      {active ? (
        <div className="stack">
          <Card title={active.title} className="hero">
            <div className="metrics">
              <Metric label="Elapsed time" value={<Timer start={active.started_at} />} />
              <Metric label="Sets recorded" value={active.sets.length} />
              <Metric
                label="Recorded volume"
                value={`${workoutVolume(active).toLocaleString()} kg`}
              />
              <Metric label="Session date" value={active.log_date} />
            </div>
            <div className="row">
              <Action
                className="primary"
                onClick={async () => {
                  if (!active.sets.length)
                    throw new Error('Record at least one set before finishing.');
                  await mutate((current) => ({
                    ...current,
                    workouts: current.workouts.map((w) =>
                      w.id === active.id ? { ...w, finished_at: new Date().toISOString() } : w,
                    ),
                  }));
                  router.push('/celebration');
                }}
              >
                Finish workout
              </Action>
              <Action
                className="danger"
                onClick={async () => {
                  if (!window.confirm('Discard this active workout and its recorded sets?')) return;
                  await mutate((current) => ({
                    ...current,
                    workouts: current.workouts.filter((w) => w.id !== active.id),
                  }));
                }}
              >
                Discard session
              </Action>
            </div>
          </Card>
          <WorkoutGuide workout={active} />
          <div className="grid">
            <Card title="Record a set">
              <AsyncForm
                onSubmit={async (form) => {
                  const entry = setInputSchema.parse({
                    exercise: form.get('exercise'),
                    weight: Number(form.get('weight')),
                    reps: Number(form.get('reps')),
                  });
                  await mutate((current) => ({
                    ...current,
                    workouts: current.workouts.map((w) =>
                      w.id === active.id && !w.finished_at
                        ? {
                            ...w,
                            sets: [...w.sets, { ...entry, id: crypto.randomUUID() }],
                            rest_until: Number(form.get('rest'))
                              ? new Date(Date.now() + Number(form.get('rest')) * 1000).toISOString()
                              : null,
                          }
                        : w,
                    ),
                  }));
                }}
                success="Set recorded."
              >
                <Field label="Exercise">
                  <input name="exercise" list="saved-exercises" maxLength={120} required />
                  <datalist id="saved-exercises">
                    {names.map((n) => (
                      <option key={n} value={n} />
                    ))}
                  </datalist>
                </Field>
                <div className="form-grid">
                  <Field label="Weight (kg) (0 for bodyweight)">
                    <input
                      name="weight"
                      type="number"
                      min="0"
                      max="1000"
                      step="0.5"
                      required
                      defaultValue="0"
                    />
                  </Field>
                  <Field label="Repetitions">
                    <input name="reps" type="number" min="1" max="1000" step="1" required />
                  </Field>
                </div>
                <Field label="Rest after set">
                  <select name="rest" defaultValue="90">
                    {[0, 30, 60, 90, 120, 180].map((n) => (
                      <option key={n} value={n}>
                        {n === 0 ? 'No timer' : n + ' seconds'}
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="form-actions">
                  <button type="submit" className="primary">
                    Record set
                  </button>
                </div>
              </AsyncForm>
            </Card>
            <Card title="Sets in this session">
              {active.sets.length ? (
                <div className="list">
                  {active.sets.map((set, index) => (
                    <div className="list-item row between" key={set.id}>
                      <div>
                        <strong>
                          {index + 1}. {set.exercise}
                        </strong>
                        <div className="muted">
                          {set.weight} kg x {set.reps} reps
                        </div>
                      </div>
                      <Action
                        label={`Remove set ${index + 1}`}
                        onClick={() =>
                          mutate((current) => ({
                            ...current,
                            workouts: current.workouts.map((w) =>
                              w.id === active.id
                                ? { ...w, sets: w.sets.filter((s) => s.id !== set.id) }
                                : w,
                            ),
                          }))
                        }
                      >
                        Remove
                      </Action>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty
                  title="Ready for your first set"
                  description="Record your exercise, load and repetitions."
                />
              )}
            </Card>
          </div>
        </div>
      ) : (
        <Card title="Start your next session" className="hero">
          <AsyncForm
            onSubmit={async (form) => {
              await mutate((current) => ({
                ...current,
                workouts: [
                  ...current.workouts,
                  {
                    id: crypto.randomUUID(),
                    title: String(form.get('title')).trim(),
                    log_date: localDate(),
                    started_at: new Date().toISOString(),
                    finished_at: null,
                    sets: [],
                  },
                ],
              }));
            }}
            success=""
          >
            <Field label="Workout name">
              <input name="title" required maxLength={120} />
            </Field>
            <button type="submit" className="primary">
              Start session
            </button>
          </AsyncForm>
        </Card>
      )}
      <WorkoutStudio />
      <Card title="Completed sessions" className="history-panel">
        {history.length ? (
          <div className="list">
            {history.map((w) => (
              <details key={w.id} className="list-item">
                <summary>
                  <strong>{w.title}</strong> | {w.log_date} | {w.sets.length} sets |{' '}
                  {workoutVolume(w).toLocaleString()} kg
                </summary>
                <ul>
                  {w.sets.map((s, i) => (
                    <li key={s.id}>
                      {i + 1}. {s.exercise} | {s.weight} kg x {s.reps}
                    </li>
                  ))}
                </ul>
                <p className="muted">
                  {Math.round((Date.parse(w.finished_at!) - Date.parse(w.started_at)) / 60000)}{' '}
                  minutes elapsed
                </p>
              </details>
            ))}
          </div>
        ) : (
          <Empty
            title="Your history is ready to begin"
            description="Finish a workout to see it here and in Progress."
          />
        )}
        <Link href="/leaderboard">View personal records</Link>
      </Card>
    </Page>
  );
}
