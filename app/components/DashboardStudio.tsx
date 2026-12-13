'use client';
import Link from 'next/link';
import { useUser } from '@/app/context/UserContext';
import { Card, Empty, Metric } from './UI';
import { MissionPanel, CheckInPanel, InsightFeed } from './Missions';
import { TrendChart } from './RichUI';
import { ActivityTimeline } from './Intelligence';
import ProfileSetup from './ProfileSetup';
import { dailyRows, streak, weekDates } from '@/lib/insights';
import { localDate, nutritionTotals, plannedLogId } from '@/lib/domain';
export default function DashboardStudio() {
  const { data } = useUser();
  const today = localDate(),
    week = weekDates(),
    active = data.workouts.find((w) => !w.finished_at),
    routine = data.routines.at(-1),
    next = data.plans.filter(
      (p) => p.log_date === today && !data.food.some((f) => f.id === plannedLogId(p)),
    );
  const days = dailyRows(data, 7);
  const water = data.hydration.find((h) => h.log_date === today)?.ml;
  return (
    <div className="stack history-panel">
      <div className="metrics">
        <Metric label="Consistency streak" value={streak(data) + ' days'} />
        <Metric
          label="Water recorded today"
          value={water === undefined ? 'Not logged' : water + ' ml'}
        />
        <Metric
          label="Missions complete today"
          value={
            data.tasks.filter((t) => t.log_date === today && t.completed).length +
            ' / ' +
            data.tasks.filter((t) => t.log_date === today).length
          }
        />
        <Metric
          label="Check-in energy today"
          value={
            data.checkins.find((c) => c.log_date === today)?.energy
              ? data.checkins.find((c) => c.log_date === today)!.energy + ' / 5'
              : 'Awaiting check-in'
          }
        />
      </div>
      <div className="workspace-columns">
        <MissionPanel />
        <CheckInPanel />
      </div>
      <div className="grid">
        <Card title="Your training, at a glance">
          {active ? (
            <>
              <span className="badge">Session in progress</span>
              <h3>{active.title}</h3>
              <p>{active.sets.length} sets recorded</p>
              <Link href="/workouts" className="button primary">
                Resume my session
              </Link>
            </>
          ) : routine ? (
            <>
              <h3>{routine.title}</h3>
              <p className="muted">
                {routine.duration} minutes · {routine.equipment}
              </p>
              <ol>
                {routine.exercises.slice(0, 4).map((e) => (
                  <li key={e.exercise_id}>
                    {e.name} · {e.sets} × {e.reps}
                  </li>
                ))}
              </ol>
              <Link className="button" href="/workouts">
                Open my routines
              </Link>
            </>
          ) : (
            <Empty
              title="Make your next session count"
              description="Build a gym, home or bodyweight routine with technique guides and an adjustable plan."
              href="/workouts"
              action="Open training studio"
            />
          )}
        </Card>
        <Card title="Up next on your plate">
          {next.length ? (
            next.slice(0, 3).map((p) => (
              <div className="list-item" key={p.id}>
                <small className="eyebrow">{p.meal_type}</small>
                <h3>{p.food_name}</h3>
                <p className="muted">
                  {p.cals} kcal · {p.protein} g protein
                </p>
              </div>
            ))
          ) : (
            <p className="muted">
              No unlogged meals planned for today. Browse recipes and build your week.
            </p>
          )}
          <Link className="button" href="/meal-plans">
            Review my meal plan
          </Link>
        </Card>
      </div>
      <InsightFeed />
      <Card title="Your week in motion">
        <div className="week-strip">
          {week.map((d) => (
            <div className={'day-cell ' + (d === today ? 'selected' : '')} key={d}>
              <small>
                {new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' })}
              </small>
              <strong>{Number(d.slice(-2))}</strong>
              <small>
                {data.schedule
                  .filter((s) => s.scheduled_date === d)
                  .map((s) => s.protocol_name)
                  .join(', ') || 'Open day'}
              </small>
              <small>
                {nutritionTotals(data.food.filter((f) => f.log_date === d)).cals || '—'} kcal logged
              </small>
            </div>
          ))}
        </div>
        <Link href="/schedule">Plan the week →</Link>
      </Card>
      <div className="workspace-columns">
        <Card title="Seven days of nutrition">
          <TrendChart
            label="Calories logged over seven days"
            unit="kcal"
            points={days.map((d) => ({ label: d.date, value: d.logged ? d.cals : null }))}
          />
        </Card>
        <ActivityTimeline />
      </div>
      <Card title="Make the workspace fit you">
        <p className="muted">
          Set your training split, weekly frequency and personal targets with the guided setup.
        </p>
        <ProfileSetup />
      </Card>
    </div>
  );
}
