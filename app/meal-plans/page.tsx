'use client';
import { useState } from 'react';
import MealStudio from '@/app/components/MealStudio';
import { useUser } from '@/app/context/UserContext';
import { Action, Card, Empty, Field, Metric, Page } from '@/app/components/UI';
import FoodEditor from '@/app/components/FoodEditor';
import { localDate, nutritionTotals, plannedLogId } from '@/lib/domain';
export default function MealPlansPage() {
  const { data, mutate } = useUser();
  const [date, setDate] = useState(localDate);
  const [editing, setEditing] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const plans = data.plans.filter(
    (p) => p.log_date === date && p.food_name.toLowerCase().includes(search.toLowerCase()),
  );
  const totals = nutritionTotals(data.plans.filter((p) => p.log_date === date));
  return (
    <Page
      title="Meal plans"
      description="Build your own meal plan from food labels. Planning a meal does not count it as eaten until you log it."
    >
      <MealStudio />
      <div className="grid" style={{ marginTop: 24 }}>
        <Card title={editing ? 'Edit planned meal' : 'Plan a meal'}>
          <FoodEditor
            key={editing || 'new'}
            initial={data.plans.find((p) => p.id === editing)}
            submitLabel="Save planned meal"
            onSave={async (value) => {
              await mutate((current) => ({
                ...current,
                plans: editing
                  ? current.plans.map((p) =>
                      p.id === editing
                        ? { ...value, id: editing, plan_revision: (p.plan_revision || 0) + 1 }
                        : p,
                    )
                  : [...current.plans, { ...value, id: crypto.randomUUID() }],
              }));
              setEditing(null);
            }}
          />
          {editing && <button onClick={() => setEditing(null)}>Cancel editing</button>}
        </Card>
        <Card title="Plan a day">
          <Field label="Plan date">
            <input
              type="date"
              required
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setMessage('');
              }}
            />
          </Field>
          <Field label="Search planned meals">
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </Field>
          <div className="metrics" style={{ gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
            <Metric label="Planned calories" value={Math.round(totals.cals)} />
            <Metric label="Planned protein" value={`${Math.round(totals.protein)} g`} />
          </div>
          <p className="muted">
            Edit a planned meal to replace it or move it to another day. Nutrition values come from
            your entries.
          </p>
          {message && (
            <p role="status" className="form-success">
              {message}
            </p>
          )}
        </Card>
      </div>
      <Card title="Meals for your selected day" className="history-panel">
        {plans.length ? (
          <div className="list">
            {plans.map((p) => {
              const logged = data.food.some((f) => f.id === plannedLogId(p));
              return (
                <div className="list-item row between" key={p.id}>
                  <div>
                    <strong>{p.food_name}</strong>
                    <div className="muted">
                      {p.meal_type} | {p.cals} kcal | P {p.protein} g | C {p.carbs} g | F {p.fats} g
                    </div>
                  </div>
                  <div className="row">
                    {logged ? (
                      <span className="badge">Logged to food diary</span>
                    ) : (
                      <Action
                        className="primary"
                        label={`Log planned meal ${p.food_name}`}
                        onClick={async () => {
                          await mutate((current) => {
                            if (!current.food.some((f) => f.id === plannedLogId(p)))
                              current.food.push({ ...p, id: plannedLogId(p) });
                            return current;
                          });
                          setMessage('Meal added to your food log for its planned date.');
                        }}
                      >
                        Log meal
                      </Action>
                    )}
                    <button
                      aria-label={`Edit planned meal ${p.food_name}`}
                      onClick={() => setEditing(p.id)}
                    >
                      Edit
                    </button>
                    <Action
                      label={`Delete planned meal ${p.food_name}`}
                      className="danger"
                      onClick={() =>
                        mutate((current) => ({
                          ...current,
                          plans: current.plans.filter((row) => row.id !== p.id),
                        }))
                      }
                    >
                      Delete
                    </Action>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <Empty
            title="Your plan is a blank canvas"
            description="Add meals above or choose another day. Only meals you create appear here."
          />
        )}
      </Card>
    </Page>
  );
}
