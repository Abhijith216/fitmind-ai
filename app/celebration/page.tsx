'use client';
import Link from 'next/link';
import { AchievementGallery } from '@/app/components/GoalHub';
import { TrainingDistribution } from '@/app/components/Intelligence';
import { useUser } from '@/app/context/UserContext';
import { Card, Empty, Metric, Page } from '@/app/components/UI';
import { workoutVolume } from '@/lib/domain';
export default function CelebrationPage() {
  const { data } = useUser();
  const workout = data.workouts
    .filter((w) => w.finished_at)
    .sort((a, b) => b.finished_at!.localeCompare(a.finished_at!))[0];
  return (
    <Page
      title={workout ? 'Workout complete.' : 'Your next milestone awaits.'}
      description="Every completed session is another step toward consistency."
    >
      {workout ? (
        <Card title={workout.title} className="hero">
          <p className="eyebrow">{workout.log_date} | Saved session</p>
          <div className="metrics">
            <Metric label="Completed sets" value={workout.sets.length} />
            <Metric
              label="Recorded volume"
              value={`${workoutVolume(workout).toLocaleString()} kg`}
            />
            <Metric
              label="Elapsed time"
              value={`${Math.round((Date.parse(workout.finished_at!) - Date.parse(workout.started_at)) / 60000)} min`}
            />
            <Metric
              label="Heaviest recorded load"
              value={`${Math.max(0, ...workout.sets.map((s) => s.weight))} kg`}
            />
          </div>
          <div className="row">
            <Link className="button primary" href="/progress">
              Review progress
            </Link>
            <Link className="button" href="/workouts">
              Workout history
            </Link>
          </div>
        </Card>
      ) : (
        <Empty
          title="No completed workout yet"
          description="Record a session to unlock your own workout summary."
          href="/workouts"
          action="Start a workout"
        />
      )}
      {workout && (
        <div className="stack history-panel">
          <Card title="Finish well">
            <p>
              {workout.cooldown || 'Take a moment for easy movement and a comfortable cool-down.'}
            </p>
            <p className="muted">
              Record how you feel, review your next planned meal and give yourself space to recover.
            </p>
            <div className="row">
              <Link className="button" href="/#daily-checkin">
                Make a check-in
              </Link>
              <Link className="button" href="/meal-plans">
                Review recovery meals
              </Link>
              <Link className="button" href="/schedule">
                Plan the next session
              </Link>
            </div>
          </Card>
          <TrainingDistribution />
          <AchievementGallery />
        </div>
      )}
    </Page>
  );
}
