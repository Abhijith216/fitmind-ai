'use client';
import { useState } from 'react';
import GoalHub from '@/app/components/GoalHub';
import { useUser } from '@/app/context/UserContext';
import { Card, Empty, Field, Metric, Page } from '@/app/components/UI';
import { offsetDate } from '@/lib/domain';
import { csv, download } from '@/lib/export';
export default function ProgressPage() {
  const { data } = useUser();
  const [range, setRange] = useState('30');
  const from = range === 'all' ? '' : offsetDate(1 - Number(range));
  const rows = data.body
    .filter((b) => b.log_date >= from && b.log_date <= offsetDate(0))
    .sort((a, b) => a.log_date.localeCompare(b.log_date));
  const first = rows[0],
    last = rows.at(-1);
  const change = rows.length >= 2 ? Math.round((last!.weight - first!.weight) * 10) / 10 : null;
  return (
    <Page
      title="Progress"
      description="Follow the measurements you have recorded. Trends compare the first and latest entry in your selected period."
      actions={
        <button
          onClick={() =>
            download(
              'fitmind-measurements.csv',
              csv([
                [
                  'Date',
                  'Weight kg',
                  'Body fat percent',
                  'HRV ms',
                  'Waist cm',
                  'Chest cm',
                  'Hips cm',
                  'Arm cm',
                  'Thigh cm',
                  'Resting heart rate bpm',
                  'Body water percent',
                ],
                ...rows.map((b) => [
                  b.log_date,
                  b.weight,
                  b.fat_percentage,
                  b.hrv_score,
                  b.waist ?? null,
                  b.chest ?? null,
                  b.hips ?? null,
                  b.arm ?? null,
                  b.thigh ?? null,
                  b.resting_hr ?? null,
                  b.body_water ?? null,
                ]),
              ]),
              'text/csv',
            )
          }
        >
          Export measurements
        </button>
      }
    >
      <Field label="Measurement period">
        <select value={range} onChange={(e) => setRange(e.target.value)}>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="all">All time</option>
        </select>
      </Field>
      <div className="metrics">
        <Metric
          label="Latest weight in period"
          value={last ? `${last.weight} kg` : 'No data'}
          detail={last?.log_date}
        />
        <Metric
          label="Weight change in period"
          value={change === null ? 'Need 2 entries' : `${change > 0 ? '+' : ''}${change} kg`}
        />
        <Metric
          label="Your weight goal"
          value={data.profile.target_weight ? `${data.profile.target_weight} kg` : 'Not set'}
        />
        <Metric label="Measurements in period" value={rows.length} />
      </div>
      <Card title="Weight history">
        {rows.length ? (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable data table">
            <table>
              <caption>Self-reported measurements in chronological order</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Weight</th>
                  <th scope="col">Body fat</th>
                  <th scope="col">HRV</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id}>
                    <td>{b.log_date}</td>
                    <td>{b.weight} kg</td>
                    <td>{b.fat_percentage === null ? 'Not recorded' : `${b.fat_percentage}%`}</td>
                    <td>{b.hrv_score === null ? 'Not recorded' : `${b.hrv_score} ms`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="Progress begins with a baseline"
            description="Add your first measurement, or choose a different period."
            href="/body-stats"
            action="Log a measurement"
          />
        )}
      </Card>
      <GoalHub />
      <Card title="Your next step" className="history-panel">
        <p>
          {last && data.profile.target_weight
            ? `Your latest recorded weight is ${Math.abs(Math.round((last.weight - data.profile.target_weight) * 10) / 10)} kg from your goal. Your goal is a personal reference, not a forecast.`
            : 'Set a personal weight goal in Settings and keep measurement conditions consistent.'}
        </p>
        <p className="muted">
          Weight can vary day to day. FitMind does not infer muscle mass, health risk, or a
          completion date from sparse records.
        </p>
      </Card>
    </Page>
  );
}
