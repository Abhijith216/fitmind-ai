'use client';
import { useState } from 'react';
import CommunityHub from '@/app/components/CommunityHub';
import { useUser } from '@/app/context/UserContext';
import { Card, Empty, Field, Page } from '@/app/components/UI';
import { personalRecords } from '@/lib/domain';
export default function PersonalRecordsPage() {
  const { data } = useUser();
  const [query, setQuery] = useState('');
  const rows = personalRecords(data.workouts).filter((r) =>
    r.exercise.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Page
      title="Leaderboard & personal records"
      description="Build consistency, celebrate personal bests and choose whether to join the weekly community."
    >
      <CommunityHub />
      <Card title="Your benchmarks" className="history-panel">
        <Field label="Search exercises">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </Field>
        {rows.length ? (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable data table">
            <table>
              <caption>Personal bests | bodyweight loads are recorded as 0 kg</caption>
              <thead>
                <tr>
                  <th scope="col">Exercise</th>
                  <th scope="col">Load</th>
                  <th scope="col">Repetitions</th>
                  <th scope="col">Date recorded</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.exercise}>
                    <td>{r.exercise}</td>
                    <td>{r.weight} kg</td>
                    <td>{r.reps}</td>
                    <td>{r.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="No matching records yet"
            description="Finish a workout with recorded sets, or change your search."
            href="/workouts"
            action="Open workouts"
          />
        )}
      </Card>
      <p className="muted" style={{ marginTop: 24 }}>
        Your detailed personal records stay private. Only aggregate counts are shared when you opt
        in above.
      </p>
    </Page>
  );
}
