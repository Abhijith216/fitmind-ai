'use client';
import { useState } from 'react';
import { useUser } from '@/app/context/UserContext';
import { AsyncForm, Field, numberOrNull } from './UI';
import { Modal } from './RichUI';
import { profileSchema } from '@/lib/domain';
export default function ProfileSetup() {
  const [open, setOpen] = useState(false);
  const { data, mutate } = useUser();
  return (
    <>
      <button className="setup-trigger" onClick={() => setOpen(true)}>
        Guided profile setup
      </button>
      {open && (
        <Modal title="Your goals. Your starting point." onClose={() => setOpen(false)}>
          <p className="muted">
            Set a focus and the targets you want to track. Your existing records stay unchanged.
          </p>
          <AsyncForm
            success="Profile setup saved."
            onSubmit={async (form) => {
              const profile = profileSchema.parse({
                ...data.profile,
                username: form.get('name'),
                current_phase: form.get('phase'),
                target_weight: numberOrNull(form.get('goal')),
                daily_calories: numberOrNull(form.get('cals')),
                protein_target: numberOrNull(form.get('protein')),
                height: numberOrNull(form.get('height')),
                age: numberOrNull(form.get('age')),
                workout_days: Number(form.get('days')),
                workout_split: String(form.get('split')),
                onboarding_completed: true,
              });
              await mutate((current) => ({ ...current, profile }));
            }}
          >
            <div className="form-grid">
              <Field label="Your display name">
                <input name="name" required maxLength={120} defaultValue={data.profile.username} />
              </Field>
              <Field label="Training focus">
                <select name="phase" defaultValue={data.profile.current_phase}>
                  <option value="maintenance">Maintain & stay consistent</option>
                  <option value="building">Build strength & muscle</option>
                  <option value="cutting">Work toward weight reduction</option>
                </select>
              </Field>
              <Field label="Age (optional, adults)">
                <input
                  name="age"
                  type="number"
                  min="18"
                  max="100"
                  defaultValue={data.profile.age ?? ''}
                />
              </Field>
              <Field label="Height (cm, optional)">
                <input
                  name="height"
                  type="number"
                  min="1"
                  max="250"
                  defaultValue={data.profile.height ?? ''}
                />
              </Field>
              <Field label="Weight goal (kg, optional)">
                <input
                  name="goal"
                  type="number"
                  min=".1"
                  max="500"
                  step=".1"
                  defaultValue={data.profile.target_weight ?? ''}
                />
              </Field>
              <Field label="Daily calorie target (optional)">
                <input
                  name="cals"
                  type="number"
                  min="1"
                  max="10000"
                  defaultValue={data.profile.daily_calories ?? ''}
                />
              </Field>
              <Field label="Daily protein target (g, optional)">
                <input
                  name="protein"
                  type="number"
                  min="1"
                  max="1000"
                  defaultValue={data.profile.protein_target ?? ''}
                />
              </Field>
              <Field label="Planned workout days / week">
                <input
                  name="days"
                  type="number"
                  min="1"
                  max="7"
                  defaultValue={data.profile.workout_days ?? 3}
                  required
                />
              </Field>
              <Field label="Preferred training split">
                <select name="split" defaultValue={data.profile.workout_split || 'Full body'}>
                  {['Full body', 'Upper / lower', 'Push / pull / legs', 'Custom'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="form-actions">
              <button className="primary" type="submit">
                Save my setup
              </button>
              <button type="button" onClick={() => setOpen(false)}>
                Done
              </button>
            </div>
          </AsyncForm>
        </Modal>
      )}
    </>
  );
}
