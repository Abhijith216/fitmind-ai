'use client';
import Link from 'next/link';
import DashboardStudio from './components/DashboardStudio';
import QuickLogs from './components/QuickLogs';
import ReferenceHero from './components/ReferenceHero';
import { useUser } from './context/UserContext';
import { Card, Empty, Metric, Meter, Page } from './components/UI';
import Hydration from './components/Hydration';
import { nutritionTotals, workoutVolume } from '@/lib/domain';
import { useToday } from '@/lib/use-today';
import { enterLocalWorkspace } from '@/lib/local-entry';
export default function DashboardPage() {
  const { data, mode } = useUser();
  const today = useToday();
  const totals = nutritionTotals(data.food.filter((f) => f.log_date === today));
  const sessions = data.workouts.filter((w) => w.finished_at);
  const latest = [...data.body].sort((a, b) => b.log_date.localeCompare(a.log_date))[0];
  const schedule = data.schedule
    .filter((s) => s.scheduled_date >= today)
    .sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date))
    .slice(0, 4);
  return (
    <>
      <ReferenceHero />
      <Page
        id="workspace"
        headingLevel={2}
        title={
          mode === 'anonymous'
            ? 'A calmer way to show up.'
            : `Let's build consistency, ${data.profile.username}.`
        }
        description="A clear view of what you have logged and what comes next."
        eyebrow="Daily command center"
        actions={
          mode === 'anonymous' ? (
            <>
              <button className="primary" onClick={() => enterLocalWorkspace()}>
                Open a local workspace
              </button>
              <Link className="button" href="/login">
                Enter your account
              </Link>
            </>
          ) : (
            <>
              <QuickLogs />
              <Link className="button primary" href="/workouts">
                Start a workout
              </Link>
            </>
          )
        }
      >
        <div className="notice">
          {mode === 'local'
            ? 'Local mode: records stay in this browser. Export a backup in Settings before clearing browser data.'
            : 'Cloud mode: changes appear after the server confirms your save.'}
        </div>
        {!data.profile.daily_calories && (
          <Card className="hero" title="Make this workspace yours">
            <p>
              Set your name, nutrition targets and weight goal. Start with your own records; every
              summary here is calculated from them.
            </p>
            <Link className="button primary" href="/settings">
              Set up my goals
            </Link>
          </Card>
        )}
        <div className="metrics" style={{ marginTop: 24 }}>
          <Metric
            label="Calories logged today"
            value={Math.round(totals.cals)}
            detail="kcal from your food log"
          />
          <Metric label="Protein logged today" value={`${Math.round(totals.protein)} g`} />
          <Metric
            label="Latest body weight"
            value={latest ? `${latest.weight} kg` : 'No entry'}
            detail={latest?.log_date}
          />
          <Metric
            label="Completed workouts"
            value={sessions.length}
            detail={`${Math.round(sessions.reduce((s, w) => s + workoutVolume(w), 0)).toLocaleString()} kg total recorded volume`}
          />
        </div>
        <div className="grid">
          <Card title="Today's nutrition">
            <Meter
              label="Calories"
              value={totals.cals}
              target={data.profile.daily_calories}
              unit="kcal"
            />
            <Meter label="Protein" value={totals.protein} target={data.profile.protein_target} />
            <Meter label="Carbohydrates" value={totals.carbs} target={data.profile.carbs_target} />
            <Meter label="Fat" value={totals.fats} target={data.profile.fats_target} />
            <Link className="button" href="/food-log">
              Log a meal
            </Link>
          </Card>
          <div className="stack">
            <Card title="Hydration">
              <Hydration />
            </Card>
            <Card title="Next on your schedule">
              {schedule.length ? (
                <div className="list">
                  {schedule.map((s) => (
                    <div className="list-item row between" key={s.id}>
                      <div>
                        <strong>{s.protocol_name}</strong>
                        <div className="muted">{s.scheduled_date}</div>
                      </div>
                      <span className="badge">{s.is_completed ? 'Completed' : 'Planned'}</span>
                    </div>
                  ))}
                  <Link href="/schedule">Open schedule</Link>
                </div>
              ) : (
                <Empty
                  title="Your week starts here"
                  description="Add a training or recovery session to your calendar."
                  href="/schedule"
                  action="Plan a session"
                />
              )}
            </Card>
          </div>
        </div>
        <DashboardStudio />
        <div className="grid" style={{ marginTop: 24 }}>
          <Card title="Keep your momentum">
            <p>
              Review your recorded measurements and training history. Small, repeatable steps make
              progress easier to see.
            </p>
            <div className="row">
              <Link className="button" href="/body-stats">
                Log body stats
              </Link>
              <Link className="button" href="/progress">
                View progress
              </Link>
            </div>
          </Card>
          <Card title="Plan, then log">
            <p>
              Build meals from nutrition labels and save them for the week. Send a planned meal to
              your food log when you eat it.
            </p>
            <Link className="button" href="/meal-plans">
              Open meal planner
            </Link>
          </Card>
        </div>
      </Page>
    </>
  );
}
