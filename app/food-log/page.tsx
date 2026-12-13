'use client';
import { useState } from 'react';
import { useUser } from '@/app/context/UserContext';
import { Action, Card, Empty, Field, Meter, Page } from '@/app/components/UI';
import FoodEditor from '@/app/components/FoodEditor';
import Hydration from '@/app/components/Hydration';
import FoodShortcuts from '@/app/components/FoodShortcuts';
import { localDate, nutritionTotals } from '@/lib/domain';
import { csv, download } from '@/lib/export';
export default function FoodLogPage() {
  const { data, mutate } = useUser();
  const [date, setDate] = useState(localDate);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [meal, setMeal] = useState('All');
  const entries = data.food.filter((f) => f.log_date === date);
  const filtered = entries.filter(
    (f) =>
      f.food_name.toLowerCase().includes(search.toLowerCase()) &&
      (meal === 'All' || f.meal_type === meal),
  );
  const totals = nutritionTotals(entries);
  return (
    <Page
      title="Food log"
      description="Record portions and nutrition from food labels. Your daily totals update after every saved entry."
      actions={
        <button
          onClick={() =>
            download(
              'fitmind-food.csv',
              csv([
                ['Date', 'Meal', 'Food', 'Calories', 'Protein', 'Carbs', 'Fat'],
                ...data.food.map((f) => [
                  f.log_date,
                  f.meal_type,
                  f.food_name,
                  f.cals,
                  f.protein,
                  f.carbs,
                  f.fats,
                ]),
              ]),
              'text/csv',
            )
          }
        >
          Export CSV
        </button>
      }
    >
      <div className="grid">
        <Card title={editing ? 'Edit food entry' : 'Log food'}>
          <FoodEditor
            key={editing || 'new'}
            initial={data.food.find((f) => f.id === editing)}
            onSave={async (value) => {
              await mutate((current) => {
                current.food = editing
                  ? current.food.map((f) => (f.id === editing ? { ...value, id: editing } : f))
                  : [...current.food, { ...value, id: crypto.randomUUID() }];
                return current;
              });
              setEditing(null);
            }}
          />
          {editing && (
            <button style={{ marginTop: 12 }} onClick={() => setEditing(null)}>
              Cancel editing
            </button>
          )}
        </Card>
        <div className="stack">
          <Card title={`Nutrition | ${date}`}>
            <Meter
              label="Calories"
              value={totals.cals}
              target={data.profile.daily_calories}
              unit="kcal"
            />
            <Meter label="Protein" value={totals.protein} target={data.profile.protein_target} />
            <Meter label="Carbohydrates" value={totals.carbs} target={data.profile.carbs_target} />
            <Meter label="Fat" value={totals.fats} target={data.profile.fats_target} />
          </Card>
          <Card title="Today's hydration">
            <Hydration />
          </Card>
        </div>
      </div>
      <Card title="Your entries" className="history-panel">
        <div className="form-grid">
          <Field label="Log date">
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Search your foods">
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </Field>
          <Field label="Filter meal">
            <select value={meal} onChange={(e) => setMeal(e.target.value)}>
              {['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack'].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
        </div>
        {filtered.length ? (
          <div className="list">
            {filtered.map((f) => (
              <div key={f.id} className="list-item row between">
                <div>
                  <strong>{f.food_name}</strong>
                  <div className="muted">
                    {f.meal_type} | {f.cals} kcal | P {f.protein} g | C {f.carbs} g | F {f.fats} g
                  </div>
                </div>
                <div className="row">
                  <button
                    aria-label={`Edit ${f.food_name}`}
                    onClick={() => {
                      setEditing(f.id);
                      window.scrollTo({ top: 0, behavior: 'instant' });
                    }}
                  >
                    Edit
                  </button>
                  <Action
                    label={`Favorite ${f.food_name}`}
                    onClick={async () => {
                      await mutate((c) => {
                        if (
                          c.favorite_foods.some(
                            (x) =>
                              x.food_name.trim().toLowerCase() ===
                                f.food_name.trim().toLowerCase() &&
                              x.cals === f.cals &&
                              x.protein === f.protein &&
                              x.carbs === f.carbs &&
                              x.fats === f.fats,
                          )
                        )
                          throw new Error('This portion is already in your favorites.');
                        return {
                          ...c,
                          favorite_foods: [...c.favorite_foods, { ...f, id: crypto.randomUUID() }],
                        };
                      });
                    }}
                  >
                    Favorite
                  </Action>
                  <Action
                    label={`Delete ${f.food_name}`}
                    className="danger"
                    onClick={() =>
                      mutate((current) => ({
                        ...current,
                        food: current.food.filter((row) => row.id !== f.id),
                      }))
                    }
                  >
                    Delete
                  </Action>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            title="No matching food entries"
            description="Log a meal above, or choose another date or search."
          />
        )}
      </Card>
      <FoodShortcuts />
    </Page>
  );
}
