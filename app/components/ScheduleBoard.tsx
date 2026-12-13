'use client';
import { useState } from 'react';
import { CalendarDays as CalendarDots, CircleCheck as CheckCircle, Clock } from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Action, Card, Empty, Field, Metric } from './UI';
import { Segments, Modal } from './RichUI';
import { localDate, offsetDate, type Schedule } from '@/lib/domain';
import { weekDates } from '@/lib/insights';
export default function ScheduleBoard() {
  const { data, mutate } = useUser();
  const [view, setView] = useState('Week');
  const [anchor, setAnchor] = useState(localDate);
  const [type, setType] = useState('All');
  const [selected, setSelected] = useState<Schedule | null>(null);
  const [move, setMove] = useState(localDate);
  const [error, setError] = useState('');
  const week = weekDates(anchor),
    base = new Date(anchor + 'T12:00:00');
  base.setDate(1);
  const start = weekDates(localDate(base))[0];
  const month = Array.from({ length: 42 }, (_, i) => offsetDate(i, new Date(start + 'T12:00:00')));
  const dates = view === 'Week' ? week : month;
  const inWeek = data.schedule.filter((s) => week.includes(s.scheduled_date));
  const rows = data.schedule.filter((s) => type === 'All' || s.session_type === type);
  const reschedule = async (id: string, date: string) => {
    await mutate((c) => ({
      ...c,
      schedule: c.schedule.map((s) => (s.id === id ? { ...s, scheduled_date: date } : s)),
    }));
  };
  return (
    <Card title="Training calendar" className="history-panel">
      <div className="row between">
        <Segments
          label="Calendar view"
          options={['Week', 'Month']}
          value={view}
          onChange={setView}
        />
        <div className="row">
          <button
            aria-label="Previous calendar period"
            onClick={() => {
              const d = new Date(anchor + 'T12:00:00');
              if (view === 'Week') d.setDate(d.getDate() - 7);
              else d.setMonth(d.getMonth() - 1, 1);
              setAnchor(localDate(d));
            }}
          >
            ←
          </button>
          <Field label="Calendar anchor date">
            <input
              type="date"
              value={anchor}
              onChange={(e) => {
                if (e.target.value) setAnchor(e.target.value);
              }}
            />
          </Field>
          <button
            aria-label="Next calendar period"
            onClick={() => {
              const d = new Date(anchor + 'T12:00:00');
              if (view === 'Week') d.setDate(d.getDate() + 7);
              else d.setMonth(d.getMonth() + 1, 1);
              setAnchor(localDate(d));
            }}
          >
            →
          </button>
          <button onClick={() => setAnchor(localDate())}>Today</button>
        </div>
      </div>
      <div className="row between">
        <p className="muted">
          {new Date(anchor + 'T12:00:00').toLocaleDateString(undefined, {
            month: 'long',
            year: 'numeric',
          })}{' '}
          · Drag a session to move it, or select it to reschedule with a keyboard.
        </p>
        <Field label="Calendar session type">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {['All', 'Push', 'Pull', 'Legs', 'Full body', 'Cardio', 'Recovery', 'Rest'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
      </div>
      <div className="metrics">
        <Metric label="Sessions in this week" value={inWeek.length} />
        <Metric
          label="Sessions marked complete"
          value={inWeek.filter((s) => s.is_completed).length}
        />
        <Metric
          label="Planned minutes"
          value={inWeek.reduce((s, r) => s + (r.duration || 0), 0)}
          detail="Sessions with a duration only"
        />
        <Metric
          label="Recovery days planned"
          value={
            inWeek.filter((s) => s.session_type === 'Recovery' || s.session_type === 'Rest').length
          }
        />
      </div>
      <div className={view === 'Month' ? 'month-grid' : 'week-strip'}>
        {dates.map((d) => (
          <div
            key={d}
            className={`calendar-day ${d === localDate() ? 'today' : ''} ${view === 'Month' && d.slice(0, 7) !== anchor.slice(0, 7) ? 'outside' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData('text/plain');
              if (rows.some((r) => r.id === id))
                void reschedule(id, d).catch((e) => setError(e.message));
            }}
          >
            <div className="calendar-day-label">
              <small>
                {new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' })}
              </small>
              <strong>{Number(d.slice(-2))}</strong>
            </div>
            {rows
              .filter((s) => s.scheduled_date === d)
              .map((s) => (
                <button
                  className={`calendar-event ${s.is_completed ? 'complete' : ''}`}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', s.id)}
                  key={s.id}
                  aria-label={`Calendar session ${s.protocol_name} on ${d}`}
                  onClick={() => {
                    setSelected(s);
                    setMove(s.scheduled_date);
                  }}
                >
                  {s.is_completed ? <CheckCircle size={15} /> : <CalendarDots size={15} />}
                  <span>
                    {s.protocol_name}
                    <small>
                      {s.start_time || 'Any time'}
                      {s.duration ? ' · ' + s.duration + ' min' : ''}
                    </small>
                  </span>
                </button>
              ))}
            {!rows.some((s) => s.scheduled_date === d) && view === 'Week' && (
              <small className="muted">Open day</small>
            )}
          </div>
        ))}
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <details>
        <summary>Build a balanced week from my preferences</summary>
        <p className="muted">
          Adds up to {data.profile.workout_days || 3} training days plus recovery days in empty
          calendar days. Existing sessions stay in place.
        </p>
        <Action
          onClick={async () => {
            const count = data.profile.workout_days || 3;
            const training = new Set(
              Array.from({ length: count }, (_, i) => Math.floor((i * 7) / count)),
            );
            const split: NonNullable<Schedule['session_type']>[] =
              data.profile.workout_split === 'Push / pull / legs'
                ? ['Push', 'Pull', 'Legs']
                : data.profile.workout_split === 'Upper / lower'
                  ? ['Push', 'Legs', 'Pull', 'Legs']
                  : ['Full body'];
            await mutate((c) => ({
              ...c,
              schedule: [
                ...c.schedule,
                ...week
                  .filter((d) => !c.schedule.some((s) => s.scheduled_date === d))
                  .map((d) => {
                    const i = week.indexOf(d),
                      train = training.has(i);
                    const session_type: Schedule['session_type'] = train
                      ? split[[...training].indexOf(i) % split.length]
                      : 'Recovery';
                    return {
                      id: crypto.randomUUID(),
                      protocol_name: train ? session_type + ' session' : 'Mobility & recovery',
                      scheduled_date: d,
                      is_completed: false,
                      notes:
                        'Editable weekly template. Choose an appropriate routine and intensity.',
                      session_type,
                      duration: train ? 45 : 20,
                      start_time: '18:00',
                    };
                  }),
              ],
            }));
          }}
        >
          Fill empty training days
        </Action>
      </details>
      {!data.schedule.length && (
        <Empty
          title="Make space for what matters"
          description="Use the form below to plan a session, or build an editable week from your preferences."
        />
      )}
      {selected && (
        <Modal title={selected.protocol_name} onClose={() => setSelected(null)}>
          <div className="chip-row">
            <span className="badge">{selected.session_type || 'Training'}</span>
            <span className="badge">
              <Clock size={14} />
              {selected.duration ? selected.duration + ' min' : 'No duration set'}
            </span>
          </div>
          <p>{selected.notes || 'No notes added.'}</p>
          <Field label="Move calendar session to">
            <input type="date" value={move} required onChange={(e) => setMove(e.target.value)} />
          </Field>
          <div className="row">
            <Action
              className="primary"
              onClick={async () => {
                if (!move) throw new Error('Choose a date.');
                await reschedule(selected.id, move);
                setSelected(null);
              }}
            >
              Move session
            </Action>
            <Action
              onClick={async () => {
                await mutate((c) => ({
                  ...c,
                  schedule: c.schedule.map((s) =>
                    s.id === selected.id ? { ...s, is_completed: !s.is_completed } : s,
                  ),
                }));
                setSelected(null);
              }}
            >
              {selected.is_completed ? 'Reopen calendar session' : 'Complete calendar session'}
            </Action>
          </div>
        </Modal>
      )}
    </Card>
  );
}
