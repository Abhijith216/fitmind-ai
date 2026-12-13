'use client';
import { useState } from 'react';
import { Plus, Scale as Scales, Soup as BowlFood } from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Modal } from './RichUI';
import { AsyncForm, Field } from './UI';
import FoodEditor from './FoodEditor';
import { bodyInputSchema, localDate } from '@/lib/domain';
export default function QuickLogs() {
  const { mutate } = useUser();
  const [open, setOpen] = useState<'meal' | 'weight' | null>(null);
  return (
    <>
      <button onClick={() => setOpen('meal')}>
        <BowlFood size={18} />
        Quick log meal
      </button>
      <button onClick={() => setOpen('weight')}>
        <Scales size={18} />
        Quick log weight
      </button>
      {open && (
        <Modal
          title={open === 'meal' ? 'Quick meal entry' : 'Quick weight entry'}
          onClose={() => setOpen(null)}
        >
          {open === 'meal' ? (
            <FoodEditor
              onSave={async (value) => {
                await mutate((c) => ({
                  ...c,
                  food: [...c.food, { ...value, id: crypto.randomUUID() }],
                }));
                setOpen(null);
              }}
            />
          ) : (
            <AsyncForm
              onSubmit={async (f) => {
                const date = localDate();
                await mutate((c) => {
                  const existing = c.body.find((b) => b.log_date === date);
                  const entry = bodyInputSchema.parse({
                    ...existing,
                    log_date: date,
                    weight: Number(f.get('weight')),
                    fat_percentage: existing?.fat_percentage ?? null,
                    hrv_score: existing?.hrv_score ?? null,
                  });
                  return {
                    ...c,
                    body: [
                      ...c.body.filter((b) => b.log_date !== date),
                      { ...entry, id: existing?.id || crypto.randomUUID() },
                    ],
                  };
                });
                setOpen(null);
              }}
            >
              <p className="muted">
                Updates today&apos;s weight while preserving any other measurements you recorded
                today.
              </p>
              <Field label="Quick weight (kg)">
                <input name="weight" type="number" min=".1" max="500" step=".1" required />
              </Field>
              <button type="submit" className="primary">
                <Plus size={18} />
                Save quick weight
              </button>
            </AsyncForm>
          )}
        </Modal>
      )}
    </>
  );
}
