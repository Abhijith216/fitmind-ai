'use client';
import { useState } from 'react';
import Link from 'next/link';
import ScheduleBoard from '@/app/components/ScheduleBoard';
import { useUser } from '@/app/context/UserContext';
import { Action, AsyncForm, Card, Empty, Field, Page } from '@/app/components/UI';
import { localDate, offsetDate, scheduleInputSchema } from '@/lib/domain';
import { calendar, download } from '@/lib/export';
export default function SchedulePage() {
  const { data, mutate } = useUser();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [from, setFrom] = useState(() => offsetDate(-7));
  const [to, setTo] = useState(() => offsetDate(30));
  const [editing, setEditing] = useState<string | null>(null);
  const selected = data.schedule.find((s) => s.id === editing);
  const rows = data.schedule
    .filter(
      (s) =>
        s.protocol_name.toLowerCase().includes(search.toLowerCase()) &&
        (!from || s.scheduled_date >= from) &&
        (!to || s.scheduled_date <= to) &&
        (status === 'all' || s.is_completed === (status === 'completed')),
    )
    .sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date));
  return (
    <Page
      title="Schedule"
      description="Plan training and recovery sessions. Change dates, track completion, and export your plans to a calendar."
      actions={
        <button onClick={() => download('fitmind-schedule.ics', calendar(rows), 'text/calendar')}>
          Export calendar
        </button>
      }
    >
      <ScheduleBoard />
      <div className="grid" style={{ marginTop: 24 }}>
        <Card title={selected ? 'Edit session' : 'Plan a session'}>
          <AsyncForm
            key={editing || 'new'}
            onSubmit={async (form) => {
              const entry = scheduleInputSchema.parse({
                scheduled_date: form.get('date'),
                protocol_name: form.get('title'),
                notes: form.get('notes'),
                is_completed: selected?.is_completed || false,
                session_type: form.get('session_type'),
                start_time: form.get('start_time') || undefined,
                duration: form.get('duration') ? Number(form.get('duration')) : undefined,
              });
              await mutate((current) => ({
                ...current,
                schedule: editing
                  ? current.schedule.map((s) => (s.id === editing ? { ...entry, id: editing } : s))
                  : [...current.schedule, { ...entry, id: crypto.randomUUID() }],
              }));
              setEditing(null);
            }}
          >
            <Field label="Session name">
              <input name="title" required maxLength={120} defaultValue={selected?.protocol_name} />
            </Field>
            <Field label="Session date">
              <input
                name="date"
                type="date"
                required
                defaultValue={selected?.scheduled_date || localDate()}
              />
            </Field>
            <div className="form-grid">
              <Field label="Session type">
                <select name="session_type" defaultValue={selected?.session_type || 'Full body'}>
                  {['Push', 'Pull', 'Legs', 'Full body', 'Cardio', 'Recovery', 'Rest'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Start time (optional)">
                <input name="start_time" type="time" defaultValue={selected?.start_time} />
              </Field>
              <Field label="Duration (minutes, optional)">
                <input
                  name="duration"
                  type="number"
                  min="5"
                  max="480"
                  defaultValue={selected?.duration}
                />
              </Field>
            </div>
            <Field label="Notes">
              <textarea name="notes" maxLength={1000} defaultValue={selected?.notes} />
            </Field>
            <div className="form-actions">
              <button className="primary" type="submit">
                Save session
              </button>
              {selected && (
                <button type="button" onClick={() => setEditing(null)}>
                  Cancel editing
                </button>
              )}
            </div>
          </AsyncForm>
        </Card>
        <Card title="Find a session">
          <Field label="Search sessions">
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </Field>
          <div className="form-grid">
            <Field label="From date">
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </Field>
            <Field label="To date">
              <input type="date" min={from} value={to} onChange={(e) => setTo(e.target.value)} />
            </Field>
          </div>
          <Field label="Completion status">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All sessions</option>
              <option value="planned">Planned</option>
              <option value="completed">Completed</option>
            </select>
          </Field>
          <button
            onClick={() => {
              setFrom('');
              setTo('');
              setSearch('');
              setStatus('all');
            }}
          >
            Show all sessions
          </button>
        </Card>
      </div>
      <Card title="Your calendar" className="history-panel">
        {rows.length ? (
          <div className="list">
            {rows.map((s) => (
              <div className="list-item" key={s.id}>
                <div className="row between">
                  <div>
                    <p className="eyebrow">{s.scheduled_date}</p>
                    <h3>{s.protocol_name}</h3>
                  </div>
                  <span className="badge">{s.is_completed ? 'Completed' : 'Planned'}</span>
                </div>
                <p className="muted">{s.notes}</p>
                <div className="row">
                  <Action
                    onClick={() =>
                      mutate((current) => ({
                        ...current,
                        schedule: current.schedule.map((row) =>
                          row.id === s.id ? { ...row, is_completed: !row.is_completed } : row,
                        ),
                      }))
                    }
                  >
                    {s.is_completed ? 'Mark planned' : 'Mark completed'}
                  </Action>
                  <button aria-label={`Edit ${s.protocol_name}`} onClick={() => setEditing(s.id)}>
                    Edit / reschedule
                  </button>
                  <Action
                    className="danger"
                    label={`Delete session ${s.protocol_name}`}
                    onClick={() =>
                      mutate((current) => ({
                        ...current,
                        schedule: current.schedule.filter((row) => row.id !== s.id),
                      }))
                    }
                  >
                    Delete
                  </Action>
                  <Link className="button" href="/workouts">
                    Open workouts
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            title="No sessions in this view"
            description="Add a session or adjust your filters."
          />
        )}
      </Card>
    </Page>
  );
}
