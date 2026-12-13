'use client';
import { useState } from 'react';
import BodyOverview from '@/app/components/BodyOverview';
import MeasurementImport from '@/app/components/MeasurementImport';
import { useUser } from '@/app/context/UserContext';
import { Action, AsyncForm, Card, Empty, Field, numberOrNull, Page } from '@/app/components/UI';
import { bodyInputSchema, localDate } from '@/lib/domain';
export default function BodyStatsPage() {
  const { data, mutate } = useUser();
  const [editing, setEditing] = useState<string | null>(null);
  const selected = data.body.find((b) => b.id === editing);
  const rows = [...data.body].sort((a, b) => b.log_date.localeCompare(a.log_date));
  return (
    <Page
      title="Body stats"
      description="Log measured values. Saving the same date replaces that day's entry. Optional measurements remain empty until you enter them."
    >
      <BodyOverview />
      <div className="grid" style={{ marginTop: 24 }}>
        <Card title={selected ? 'Edit measurement' : 'Log a measurement'}>
          <AsyncForm
            key={editing || 'new'}
            onSubmit={async (form) => {
              const entry = bodyInputSchema.parse({
                log_date: form.get('log_date'),
                weight: Number(form.get('weight')),
                fat_percentage: numberOrNull(form.get('fat')),
                hrv_score: numberOrNull(form.get('hrv')),
                ...Object.fromEntries(
                  ['waist', 'chest', 'hips', 'arm', 'thigh', 'resting_hr', 'body_water'].map(
                    (k) => [k, numberOrNull(form.get(k))],
                  ),
                ),
              });
              await mutate((current) => {
                const existing = current.body.find((b) => b.log_date === entry.log_date);
                current.body = [
                  ...current.body.filter((b) => b.log_date !== entry.log_date && b.id !== editing),
                  { ...entry, id: existing?.id || editing || crypto.randomUUID() },
                ];
                return current;
              });
              setEditing(null);
            }}
          >
            <Field label="Measurement date">
              <input
                name="log_date"
                type="date"
                required
                max={localDate()}
                defaultValue={selected?.log_date || localDate()}
              />
            </Field>
            <Field label="Weight (kg)">
              <input
                name="weight"
                type="number"
                min="0.1"
                max="500"
                step="0.1"
                required
                defaultValue={selected?.weight}
              />
            </Field>
            <div className="form-grid">
              <Field label="Body fat (%) (optional)">
                <input
                  name="fat"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  defaultValue={selected?.fat_percentage ?? ''}
                />
              </Field>
              <Field label="HRV (ms) (optional)">
                <input
                  name="hrv"
                  type="number"
                  min="1"
                  max="300"
                  step="1"
                  defaultValue={selected?.hrv_score ?? ''}
                />
              </Field>
            </div>
            <details>
              <summary>Additional body measurements</summary>
              <div className="form-grid">
                {(
                  [
                    ['waist', 'Waist (cm)', 300],
                    ['chest', 'Chest (cm)', 300],
                    ['hips', 'Hips (cm)', 300],
                    ['arm', 'Arm (cm)', 100],
                    ['thigh', 'Thigh (cm)', 150],
                    ['resting_hr', 'Resting heart rate (bpm)', 250],
                    ['body_water', 'Body water (%)', 100],
                  ] as const
                ).map(([key, label, max]) => (
                  <Field key={key} label={label + ' (optional)'}>
                    <input
                      name={key}
                      type="number"
                      min={key === 'body_water' ? 0 : 0.1}
                      max={max}
                      step=".1"
                      defaultValue={selected?.[key] ?? ''}
                    />
                  </Field>
                ))}
              </div>
              <p className="muted">
                Record only measured values. Leave unavailable readings empty.
              </p>
            </details>
            <div className="form-actions">
              <button className="primary" type="submit">
                Save measurement
              </button>
              {selected && (
                <button type="button" onClick={() => setEditing(null)}>
                  Cancel editing
                </button>
              )}
            </div>
          </AsyncForm>
        </Card>
        <Card title="Keep measurements comparable">
          <p>
            Use the same scale and similar conditions each time. Record body fat and HRV only when
            you have a measurement from your device.
          </p>
          <p className="muted">
            No devices are connected to this workspace. Values entered here are self-reported;
            FitMind does not infer readiness or diagnose health conditions.
          </p>
        </Card>
      </div>
      <Card title="Measurement history" className="history-panel">
        {rows.length ? (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable data table">
            <table>
              <caption>Your recorded body measurements</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Weight</th>
                  <th scope="col">Body fat</th>
                  <th scope="col">HRV</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id}>
                    <td>{b.log_date}</td>
                    <td>{b.weight} kg</td>
                    <td>{b.fat_percentage === null ? 'Not recorded' : `${b.fat_percentage}%`}</td>
                    <td>{b.hrv_score === null ? 'Not recorded' : `${b.hrv_score} ms`}</td>
                    <td>
                      <div className="row">
                        <button
                          aria-label={`Edit measurement ${b.log_date}`}
                          onClick={() => setEditing(b.id)}
                        >
                          Edit
                        </button>
                        <Action
                          label={`Delete measurement ${b.log_date}`}
                          className="danger"
                          onClick={() =>
                            mutate((current) => ({
                              ...current,
                              body: current.body.filter((row) => row.id !== b.id),
                            }))
                          }
                        >
                          Delete
                        </Action>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="No measurements yet"
            description="Add a weight entry to begin your progress history."
          />
        )}
      </Card>
      <MeasurementImport />
    </Page>
  );
}
