'use client';
import { useState } from 'react';
import Intelligence from '@/app/components/Intelligence';
import { useUser } from '@/app/context/UserContext';
import { Card, Empty, Field, Metric, Page } from '@/app/components/UI';
import { nutritionTotals, offsetDate, workoutVolume } from '@/lib/domain';
import { csv, download } from '@/lib/export';
export default function AnalyticsPage() {
  const { data } = useUser();
  const [range, setRange] = useState('30');
  const [metric, setMetric] = useState<'cals' | 'protein' | 'volume'>('cals');
  const from = offsetDate(1 - Number(range));
  const to = offsetDate(0);
  const food = data.food.filter((f) => f.log_date >= from && f.log_date <= to);
  const workouts = data.workouts.filter(
    (w) => w.finished_at && w.log_date >= from && w.log_date <= to,
  );
  const totals = nutritionTotals(food);
  const days = Array.from({ length: Number(range) }, (_, i) =>
    offsetDate(1 - Number(range) + i),
  ).map((date) => ({
    date,
    ...nutritionTotals(food.filter((f) => f.log_date === date)),
    volume: workouts.filter((w) => w.log_date === date).reduce((s, w) => s + workoutVolume(w), 0),
    sessions: workouts.filter((w) => w.log_date === date).length,
    logged: food.some((f) => f.log_date === date),
  }));
  const loggedDays = days.filter((d) => d.logged).length;
  const visible = days.slice(-14);
  const max = Math.max(1, ...visible.map((d) => d[metric]));
  return (
    <Page
      title="Analytics"
      description="A transparent summary of your recorded nutrition and training. Missing logs mean unknown intake, rather than a measured zero."
      actions={
        <>
          <button
            onClick={() =>
              download(
                'fitmind-daily-report.csv',
                csv([
                  [
                    'Date',
                    'Calories logged',
                    'Protein logged',
                    'Carbs logged',
                    'Fat logged',
                    'Volume kg',
                    'Completed sessions',
                    'Food logged',
                  ],
                  ...days.map((d) => [
                    d.date,
                    d.cals,
                    d.protein,
                    d.carbs,
                    d.fats,
                    d.volume,
                    d.sessions,
                    d.logged ? 'Yes' : 'No',
                  ]),
                ]),
                'text/csv',
              )
            }
          >
            Export report
          </button>
          <button onClick={() => window.print()}>Print report</button>
        </>
      }
    >
      <Intelligence />
      <div className="row" style={{ marginTop: 24 }}>
        <Field label="Report period">
          <select value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </Field>
        <Field label="Chart metric">
          <select value={metric} onChange={(e) => setMetric(e.target.value as typeof metric)}>
            <option value="cals">Calories logged (kcal)</option>
            <option value="protein">Protein logged (g)</option>
            <option value="volume">Training volume (kg)</option>
          </select>
        </Field>
      </div>
      <div className="metrics">
        <Metric label="Food logging days" value={`${loggedDays} / ${range}`} />
        <Metric
          label="Calories per logged day"
          value={loggedDays ? Math.round(totals.cals / loggedDays) : 'No data'}
          detail="Logged entries only; partial days can undercount"
        />
        <Metric label="Completed sessions" value={workouts.length} />
        <Metric
          label="Total training volume"
          value={`${Math.round(workouts.reduce((s, w) => s + workoutVolume(w), 0)).toLocaleString()} kg`}
        />
      </div>
      <Card title="Daily records">
        {food.length || workouts.length ? (
          <>
            <p className="muted">
              Chart shows up to the last 14 days. The table and export include the full selected
              period.
            </p>
            <div className="chart" aria-hidden="true">
              {visible.map((d) => (
                <div
                  className="chart-column"
                  key={d.date}
                  title={`${d.date}: ${metric === 'volume' || d.logged ? d[metric] : 'Not logged'}`}
                >
                  <div
                    className="chart-bar"
                    style={{
                      height: `${metric === 'volume' || d.logged ? Math.max(1, (d[metric] / max) * 155) : 0}px`,
                    }}
                  />
                  <small>{d.date.slice(5)}</small>
                </div>
              ))}
            </div>
            <div
              className="table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Scrollable data table"
            >
              <table>
                <caption>
                  Daily nutrition and training | {from} to {to}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Calories</th>
                    <th scope="col">Protein</th>
                    <th scope="col">Volume</th>
                    <th scope="col">Sessions</th>
                  </tr>
                </thead>
                <tbody>
                  {[...days].reverse().map((d) => (
                    <tr key={d.date}>
                      <td>{d.date}</td>
                      <td>{d.logged ? `${Math.round(d.cals)} kcal` : 'Not logged'}</td>
                      <td>{d.logged ? `${Math.round(d.protein)} g` : 'Not logged'}</td>
                      <td>{d.volume} kg</td>
                      <td>{d.sessions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <Empty
            title="No records in this period"
            description="Log meals or finish a workout to see a report."
            href="/food-log"
            action="Log a meal"
          />
        )}
      </Card>
    </Page>
  );
}
