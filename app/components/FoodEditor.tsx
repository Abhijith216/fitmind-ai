'use client';
import { foodInputSchema, localDate, type Food } from '@/lib/domain';
import { AsyncForm, Field } from './UI';
export default function FoodEditor({
  onSave,
  initial,
  submitLabel = 'Save food',
}: {
  onSave: (value: Omit<Food, 'id'>) => Promise<void>;
  initial?: Food;
  submitLabel?: string;
}) {
  return (
    <AsyncForm
      onSubmit={async (form) => {
        await onSave(
          foodInputSchema.parse({
            food_name: form.get('food_name'),
            meal_type: form.get('meal_type'),
            log_date: form.get('log_date'),
            cals: Number(form.get('cals')),
            protein: Number(form.get('protein')),
            carbs: Number(form.get('carbs')),
            fats: Number(form.get('fats')),
          }),
        );
      }}
    >
      <Field label="Food name and portion">
        <input name="food_name" required maxLength={120} defaultValue={initial?.food_name} />
      </Field>
      <div className="form-grid">
        <Field label="Date">
          <input
            name="log_date"
            type="date"
            required
            defaultValue={initial?.log_date || localDate()}
          />
        </Field>
        <Field label="Meal">
          <select name="meal_type" defaultValue={initial?.meal_type || 'Breakfast'}>
            {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        {(
          [
            ['cals', 'Calories (kcal)'],
            ['protein', 'Protein (g)'],
            ['carbs', 'Carbohydrates (g)'],
            ['fats', 'Fat (g)'],
          ] as const
        ).map(([key, label]) => (
          <Field key={key} label={label}>
            <input
              name={key}
              type="number"
              step="0.1"
              min="0"
              max="10000"
              required
              defaultValue={initial?.[key] ?? 0}
            />
          </Field>
        ))}
      </div>
      <p className="muted">
        <small>Use the nutrition label for the portion you ate. Values are entered by you.</small>
      </p>
      <button type="submit" className="primary">
        {submitLabel}
      </button>
    </AsyncForm>
  );
}
