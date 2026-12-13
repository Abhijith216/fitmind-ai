'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Star, History as ClockCounterClockwise, Soup as BowlFood } from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Action, Card, Empty, Field } from './UI';
import { Segments } from './RichUI';
import { localDate, type Food } from '@/lib/domain';
import { recentFoods } from '@/lib/planning';
export default function FoodShortcuts() {
  const { data, mutate } = useUser();
  const [tab, setTab] = useState('Favorites');
  const [date, setDate] = useState(localDate);
  const [meal, setMeal] = useState<Food['meal_type']>('Breakfast');
  const recent = recentFoods(data.food);
  const rows = tab === 'Favorites' ? data.favorite_foods : recent;
  return (
    <Card title="Food shortcuts" className="history-panel">
      <div className="row between">
        <Segments
          label="Food shortcut views"
          options={['Favorites', 'Recent foods']}
          value={tab}
          onChange={setTab}
        />
        <Link href="/meal-plans" className="button">
          <BowlFood size={18} />
          Browse recipes
        </Link>
      </div>
      <div className="form-grid">
        <Field label="Quick food date">
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Quick food meal">
          <select value={meal} onChange={(e) => setMeal(e.target.value as Food['meal_type'])}>
            {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
      </div>
      {rows.length ? (
        <div className="feature-grid">
          {rows.map((f) => (
            <article key={f.id} className="feature-card">
              <div className="row">
                {tab === 'Favorites' ? (
                  <Star size={22} fill="currentColor" />
                ) : (
                  <ClockCounterClockwise size={22} />
                )}
                <h3>
                  {f.food_name} · {f.cals} kcal
                </h3>
              </div>
              <p className="muted">
                {f.protein} g protein · {f.carbs} g carbs · {f.fats} g fat. Reuses this exact
                portion.
              </p>
              <div className="row">
                <Action
                  className="primary"
                  label={`Quick log ${f.food_name}`}
                  onClick={() =>
                    mutate((c) => ({
                      ...c,
                      food: [
                        ...c.food,
                        { ...f, id: crypto.randomUUID(), log_date: date, meal_type: meal },
                      ],
                    }))
                  }
                >
                  Log this portion
                </Action>
                {tab === 'Favorites' && (
                  <Action
                    label={`Remove favorite ${f.food_name}`}
                    onClick={() =>
                      mutate((c) => ({
                        ...c,
                        favorite_foods: c.favorite_foods.filter((x) => x.id !== f.id),
                      }))
                    }
                  >
                    Unfavorite
                  </Action>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title={tab === 'Favorites' ? 'Your go-to foods, one tap away' : 'Your recent portions'}
          description="Save a food entry, then use its Favorite button to make repeat logging easier."
        />
      )}
    </Card>
  );
}
