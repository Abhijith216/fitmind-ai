'use client';
import { useRef, useState } from 'react';
import { useUser } from '@/app/context/UserContext';
import { AsyncForm, Card, Field, numberOrNull, Page } from '@/app/components/UI';
import { errorMessage, profileSchema, workspaceSchema } from '@/lib/domain';
import { download } from '@/lib/export';
export default function SettingsPage() {
  const { data, mode, mutate } = useUser();
  const [importError, setImportError] = useState('');
  const [importMessage, setImportMessage] = useState('');
  const file = useRef<HTMLInputElement>(null);
  return (
    <Page
      title="Settings"
      description="Personalize your goals and manage your records. Targets are yours to set and are not medical recommendations."
    >
      <div className="grid">
        <Card title="Profile and targets">
          <AsyncForm
            onSubmit={async (form) => {
              const profile = profileSchema.parse({
                username: form.get('username'),
                current_phase: form.get('phase'),
                target_weight: numberOrNull(form.get('target_weight')),
                daily_calories: numberOrNull(form.get('daily_calories')),
                protein_target: numberOrNull(form.get('protein_target')),
                carbs_target: numberOrNull(form.get('carbs_target')),
                fats_target: numberOrNull(form.get('fats_target')),
                water_target: numberOrNull(form.get('water_target')),
              });
              await mutate((current) => ({
                ...current,
                profile: { ...current.profile, ...profile },
              }));
            }}
          >
            <Field label="Display name">
              <input
                name="username"
                required
                maxLength={120}
                defaultValue={data.profile.username}
              />
            </Field>
            <Field label="Current focus">
              <select name="phase" defaultValue={data.profile.current_phase}>
                <option value="maintenance">Maintenance</option>
                <option value="cutting">Weight reduction</option>
                <option value="building">Strength and muscle building</option>
              </select>
            </Field>
            <div className="form-grid">
              {(
                [
                  ['target_weight', 'Weight goal (kg)', 500],
                  ['daily_calories', 'Daily calories (kcal)', 10000],
                  ['protein_target', 'Daily protein (g)', 1000],
                  ['carbs_target', 'Daily carbohydrates (g)', 2000],
                  ['fats_target', 'Daily fat (g)', 1000],
                  ['water_target', 'Daily water (ml)', 15000],
                ] as const
              ).map(([key, label, max]) => (
                <Field key={key} label={label}>
                  <input
                    type="number"
                    name={key}
                    min="0.1"
                    max={max}
                    step="0.1"
                    defaultValue={data.profile[key] ?? ''}
                  />
                </Field>
              ))}
            </div>
            <p className="muted">
              <small>Leave any target blank to track without a goal.</small>
            </p>
            <button type="submit" className="primary">
              Save profile
            </button>
          </AsyncForm>
        </Card>
        <div className="stack">
          <Card title="Your data">
            <p>
              {mode === 'local'
                ? 'Local records are stored on this browser, without a cloud backup. Anyone using this browser profile can access them. Export regularly.'
                : 'Cloud records belong to your authenticated account. Export a personal backup at any time.'}
            </p>
            <button
              onClick={() =>
                download(
                  'fitmind-backup.json',
                  JSON.stringify({ exported_at: new Date().toISOString(), data }),
                  'application/json',
                )
              }
            >
              Export JSON backup
            </button>
          </Card>
          {mode === 'local' && (
            <Card title="Restore a local backup">
              <p>
                This replaces the current local workspace with the selected backup. Export your
                current records first.
              </p>
              <Field label="Backup JSON file">
                <input ref={file} type="file" accept=".json,application/json" />
              </Field>
              <button
                onClick={async () => {
                  setImportError('');
                  setImportMessage('');
                  try {
                    const selected = file.current?.files?.[0];
                    if (!selected) throw new Error('Choose a backup file first.');
                    if (selected.size > 2_000_000)
                      throw new Error('Choose a backup smaller than 2 MB.');
                    const parsed: unknown = JSON.parse(await selected.text());
                    if (!parsed || typeof parsed !== 'object' || !('data' in parsed))
                      throw new Error('This is not a FitMind backup.');
                    const restored = workspaceSchema.parse(parsed.data);
                    if (!window.confirm('Replace your current local workspace with this backup?'))
                      return;
                    await mutate(() => restored);
                    setImportMessage('Backup restored.');
                  } catch (error) {
                    setImportError(errorMessage(error));
                  }
                }}
              >
                Restore backup
              </button>
              {importError && (
                <p role="alert" className="form-error">
                  {importError}
                </p>
              )}
              {importMessage && (
                <p role="status" className="form-success">
                  {importMessage}
                </p>
              )}
            </Card>
          )}
          <Card title="Storage and privacy">
            <p>
              Mode:{' '}
              <strong>
                {mode === 'local' ? 'Local browser storage' : 'Authenticated cloud storage'}
              </strong>
            </p>
            <p className="muted">
              Signing out preserves your local records on this browser. Clear site data in your
              browser to remove them after exporting. Cloud record deletion and retention are
              managed by your deployment operator.
            </p>
          </Card>
        </div>
      </div>
    </Page>
  );
}
