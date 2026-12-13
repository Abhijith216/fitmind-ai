'use client';
import { useEffect, useState } from 'react';
import {
  Dumbbell as Barbell,
  House,
  PersonStanding as PersonSimpleRun,
  BookOpen as Books,
  Timer as TimerIcon,
  Trash,
} from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Action, AsyncForm, Card, Empty, Field } from './UI';
import { Modal, Segments } from './RichUI';
import { EXERCISES, plannedExercise, templateRoutine, type Exercise } from '@/lib/catalog';
import { localDate, routineSchema, setInputSchema, type Routine, type Workout } from '@/lib/domain';
function ExerciseDetail({ exercise: e, onClose }: { exercise: Exercise; onClose: () => void }) {
  return (
    <Modal title={e.name} onClose={onClose}>
      <div className="chip-row">
        <span className="badge">{e.muscle}</span>
        <span className="badge">{e.equipment}</span>
      </div>
      <h3>How to move</h3>
      <ol>
        {e.instructions.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h3>Technique & breathing</h3>
      <p>
        {e.cue} Breathe steadily. {e.tempo}.
      </p>
      <h3>Common mistakes</h3>
      <ul>
        {e.mistakes.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <p className="muted">
        General guidance. Ask a qualified trainer for individual coaching and stop if you feel pain.
      </p>
    </Modal>
  );
}
export function WorkoutGuide({ workout }: { workout: Workout }) {
  const { mutate } = useUser();
  const [now, setNow] = useState(() => Date.now());
  const [detail, setDetail] = useState<Exercise | null>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const remaining =
    Math.max(0, Math.ceil((Date.parse(workout.rest_until || '') - now) / 1000)) || 0;
  return (
    <div className="stack">
      {workout.rest_until && (
        <Card title="Recovery between sets">
          <div className="row between">
            <div className="rest-timer">
              <TimerIcon size={28} />
              <strong role="timer">
                {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
              </strong>
              <span>{remaining ? 'Rest in progress' : 'Ready when you are'}</span>
            </div>
            <Action
              onClick={() =>
                mutate((c) => ({
                  ...c,
                  workouts: c.workouts.map((w) =>
                    w.id === workout.id ? { ...w, rest_until: null } : w,
                  ),
                }))
              }
            >
              Skip rest
            </Action>
          </div>
        </Card>
      )}
      {!!workout.plan?.length && (
        <Card title="Your session roadmap">
          <p className="muted">{workout.warmup}</p>
          <div className="list">
            {workout.plan.map((e, i) => {
              const done = workout.sets.filter((s) => s.exercise === e.name).length;
              return (
                <div className={`plan-row ${done >= e.sets ? 'complete' : ''}`} key={e.exercise_id}>
                  <span className="step-index">{i + 1}</span>
                  <div className="grow">
                    <h3>{e.name}</h3>
                    <p className="muted">
                      {e.muscle} · {e.sets} × {e.reps}
                      {e.exercise_id === 'plank' ? ' sec' : ' reps'} · {e.rest_seconds}s rest
                    </p>
                    <progress
                      aria-label={`${e.name} planned sets`}
                      value={Math.min(done, e.sets)}
                      max={e.sets}
                    />
                    <small>
                      {done} / {e.sets} sets recorded
                    </small>
                    <details>
                      <summary>Record {e.name}</summary>
                      <AsyncForm
                        onSubmit={async (f) => {
                          const set = setInputSchema.parse({
                            exercise: e.name,
                            weight: Number(f.get('load')),
                            reps: Number(f.get('count')),
                          });
                          await mutate((c) => ({
                            ...c,
                            workouts: c.workouts.map((w) =>
                              w.id === workout.id && !w.finished_at
                                ? {
                                    ...w,
                                    sets: [...w.sets, { ...set, id: crypto.randomUUID() }],
                                    rest_until: new Date(
                                      Date.now() + e.rest_seconds * 1000,
                                    ).toISOString(),
                                  }
                                : w,
                            ),
                          }));
                        }}
                        success="Set saved. Rest timer started."
                      >
                        <div className="form-grid">
                          <Field label={`${e.name} load (kg)`}>
                            <input
                              name="load"
                              type="number"
                              min="0"
                              max="1000"
                              step=".5"
                              defaultValue="0"
                              required
                            />
                          </Field>
                          <Field label={`${e.name} repetitions or seconds`}>
                            <input
                              name="count"
                              type="number"
                              min="1"
                              max="1000"
                              defaultValue={e.reps}
                              required
                            />
                          </Field>
                        </div>
                        <button className="primary" type="submit">
                          Save planned set
                        </button>
                      </AsyncForm>
                    </details>
                  </div>
                  <button
                    onClick={() => setDetail(EXERCISES.find((x) => x.id === e.exercise_id) || null)}
                  >
                    Technique
                  </button>
                </div>
              );
            })}
          </div>
          <p className="muted">
            <strong>Cool down:</strong> {workout.cooldown}
          </p>
        </Card>
      )}
      {detail && <ExerciseDetail exercise={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}
export default function WorkoutStudio() {
  const { data, mode, mutate } = useUser();
  const [tab, setTab] = useState('Build a routine');
  const [equipment, setEquipment] = useState<Routine['equipment']>('gym');
  const [focus, setFocus] = useState('Full body');
  const [duration, setDuration] = useState(45);
  const [difficulty, setDifficulty] = useState('Standard');
  const [draft, setDraft] = useState<Omit<Routine, 'id'> | null>(null);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<Exercise | null>(null);
  const start = async (r: Omit<Routine, 'id'>) => {
    await mutate((c) => {
      if (c.workouts.some((w) => !w.finished_at))
        throw new Error('Finish or discard your current session first.');
      return {
        ...c,
        workouts: [
          ...c.workouts,
          {
            id: crypto.randomUUID(),
            title: r.title,
            log_date: localDate(),
            started_at: new Date().toISOString(),
            finished_at: null,
            sets: [],
            plan: r.exercises,
            warmup: r.warmup,
            cooldown: r.cooldown,
          },
        ],
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <Card className="history-panel" title="Training studio">
      <Segments
        label="Training studio views"
        options={['Build a routine', 'Exercise library', 'Saved routines']}
        value={tab}
        onChange={setTab}
      />
      {tab === 'Build a routine' && (
        <div className="workspace-columns">
          <div>
            <p className="muted">
              Build an editable session from the exercise library. Choose loads during your session.
            </p>
            <div className="row">
              {(['gym', 'home', 'bodyweight'] as const).map((e, i) => {
                const Icon = [Barbell, House, PersonSimpleRun][i];
                return (
                  <button
                    key={e}
                    aria-pressed={equipment === e}
                    onClick={() => {
                      setEquipment(e);
                      if (e === 'bodyweight' && focus === 'Pull') setFocus('Full body');
                    }}
                  >
                    <Icon size={20} />
                    {e}
                  </button>
                );
              })}
            </div>
            <div className="form-grid">
              <Field label="Routine focus">
                <select value={focus} onChange={(e) => setFocus(e.target.value)}>
                  {['Full body', 'Push', 'Pull', 'Legs', 'Core'].map((f) => (
                    <option key={f} disabled={equipment === 'bodyweight' && f === 'Pull'}>
                      {f}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Session length">
                <select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                  {[20, 30, 45, 60].map((n) => (
                    <option key={n} value={n}>
                      {n} minutes
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Routine intensity">
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                  {['Easy', 'Standard', 'Challenging'].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </Field>
            </div>
            <button
              className="primary"
              onClick={() => setDraft(templateRoutine(equipment, focus, duration, difficulty))}
            >
              Build routine
            </button>
            {mode === 'cloud' ? (
              <Action
                onClick={async () => {
                  const response = await fetch('/api/ai/workouts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ equipment, focus, duration, difficulty }),
                    signal: AbortSignal.timeout(35000),
                  });
                  const result = await response.json();
                  if (!response.ok) throw new Error(result.error || 'Routine generation failed.');
                  setDraft(routineSchema.parse(result.routine));
                }}
              >
                Generate with AI coach
              </Action>
            ) : (
              <p className="muted">
                Sign in to use AI routine generation. The editable template builder works locally.
              </p>
            )}
            <p className="muted">
              AI generation sends only the choices above and the exercise catalogue to OpenRouter.
              Saved profile targets and activity are excluded. Review any draft before saving or
              starting it.
            </p>
            <p className="muted">
              Adjust template movements and sets to your experience and available equipment.
            </p>
          </div>
          <div>
            {draft ? (
              <>
                <Field label="Routine title">
                  <input
                    value={draft.title}
                    maxLength={120}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  />
                </Field>
                <div className="list">
                  {draft.exercises.map((e, i) => (
                    <div className="list-item" key={e.exercise_id}>
                      <div className="row between">
                        <strong>{e.name}</strong>
                        <button
                          aria-label={`Remove ${e.name} from routine`}
                          onClick={() =>
                            setDraft({
                              ...draft,
                              exercises: draft.exercises.filter((_, n) => n !== i),
                            })
                          }
                        >
                          <Trash size={18} />
                        </button>
                      </div>
                      <div className="form-grid">
                        <Field label={`${e.name} sets`}>
                          <input
                            type="number"
                            min="1"
                            max="12"
                            value={e.sets}
                            onChange={(v) =>
                              setDraft({
                                ...draft,
                                exercises: draft.exercises.map((x, n) =>
                                  n === i ? { ...x, sets: Number(v.target.value) } : x,
                                ),
                              })
                            }
                          />
                        </Field>
                        <Field label={`${e.name} target repetitions`}>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={e.reps}
                            onChange={(v) =>
                              setDraft({
                                ...draft,
                                exercises: draft.exercises.map((x, n) =>
                                  n === i ? { ...x, reps: Number(v.target.value) } : x,
                                ),
                              })
                            }
                          />
                        </Field>
                      </div>
                    </div>
                  ))}
                </div>
                <Field label="Add an exercise">
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const found = EXERCISES.find((x) => x.id === e.target.value);
                      if (found && !draft.exercises.some((x) => x.exercise_id === found.id))
                        setDraft({
                          ...draft,
                          exercises: [...draft.exercises, plannedExercise(found)],
                        });
                      e.target.value = '';
                    }}
                  >
                    <option value="">Choose a movement</option>
                    {EXERCISES.filter(
                      (e) => !draft.exercises.some((x) => x.exercise_id === e.id),
                    ).map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="row">
                  <Action
                    className="primary"
                    onClick={async () => {
                      const r = routineSchema.parse({ ...draft, id: crypto.randomUUID() });
                      await start(r);
                    }}
                  >
                    Start built routine
                  </Action>
                  <Action
                    onClick={async () => {
                      const r = routineSchema.parse({ ...draft, id: crypto.randomUUID() });
                      await mutate((c) => ({ ...c, routines: [...c.routines, r] }));
                      setTab('Saved routines');
                    }}
                  >
                    Save routine
                  </Action>
                </div>
              </>
            ) : (
              <div className="score-awaiting">
                <Barbell size={48} />
                <h3>Your next session, your way.</h3>
                <p>Build a routine to see exercises, warm-up and cool-down.</p>
              </div>
            )}
          </div>
        </div>
      )}
      {tab === 'Exercise library' && (
        <>
          <Field label="Search exercise library">
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </Field>
          <div className="feature-grid">
            {EXERCISES.filter((e) =>
              (e.name + ' ' + e.muscle + ' ' + e.equipment)
                .toLowerCase()
                .includes(search.toLowerCase()),
            ).map((e) => (
              <article className="feature-card" key={e.id}>
                <div className="feature-art">
                  <Barbell size={40} strokeWidth={1.2} />
                </div>
                <span className="eyebrow">
                  {e.muscle} / {e.equipment}
                </span>
                <h3>{e.name}</h3>
                <p className="muted">{e.cue}</p>
                <button onClick={() => setDetail(e)}>
                  <Books size={18} />
                  View technique
                </button>
              </article>
            ))}
          </div>
        </>
      )}
      {tab === 'Saved routines' && (
        <div className="feature-grid">
          {data.routines.length ? (
            data.routines.map((r) => (
              <article key={r.id} className="feature-card">
                <Barbell size={28} />
                <h3>{r.title}</h3>
                <p className="muted">
                  {r.duration} min · {r.exercises.length} movements · {r.equipment}
                </p>
                <div className="row">
                  <Action className="primary" onClick={() => start(r)}>
                    Use routine
                  </Action>
                  <button
                    onClick={() => {
                      setDraft(r);
                      setTab('Build a routine');
                    }}
                  >
                    Customize
                  </button>
                  <Action
                    label={`Delete routine ${r.title}`}
                    onClick={() =>
                      mutate((c) => ({ ...c, routines: c.routines.filter((x) => x.id !== r.id) }))
                    }
                  >
                    Delete
                  </Action>
                </div>
              </article>
            ))
          ) : (
            <Empty
              title="Build your own library"
              description="Save a routine from the builder to reuse and customize it here."
            />
          )}
        </div>
      )}
      {detail && <ExerciseDetail exercise={detail} onClose={() => setDetail(null)} />}
    </Card>
  );
}
