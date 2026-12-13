'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  Soup as BowlFood,
  Clock,
  ChefHat,
  ShoppingBasket,
  CircleCheck as CheckCircle,
} from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Action, AsyncForm, Card, Empty, Field, Metric } from './UI';
import { Modal, Segments, TrendChart } from './RichUI';
import { RECIPES, recipeFood, type Recipe } from '@/lib/catalog';
import { localDate, nutritionTotals, offsetDate } from '@/lib/domain';
import { weekDates } from '@/lib/insights';
import { fillMealWeek, groceries } from '@/lib/planning';
import { download } from '@/lib/export';
export default function MealStudio() {
  const { data, mutate } = useUser();
  const [tab, setTab] = useState('Weekly planner');
  const [anchor, setAnchor] = useState(localDate);
  const [diet, setDiet] = useState('All');
  const [search, setSearch] = useState('');
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [servings, setServings] = useState(1);
  const [date, setDate] = useState(localDate);
  const [swap, setSwap] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const dates = weekDates(anchor),
    weekPlans = data.plans.filter((p) => dates.includes(p.log_date)),
    list = groceries(data.plans, dates);
  const missing = weekPlans.filter((p) => !RECIPES.some((r) => r.id === p.recipe_id));
  const addRecipe = async () => {
    if (!recipe) return;
    const food = recipeFood(recipe, date, servings);
    await mutate((c) => ({
      ...c,
      plans: swap
        ? c.plans.map((p) =>
            p.id === swap
              ? {
                  ...food,
                  id: p.id,
                  meal_type: p.meal_type,
                  plan_revision: (p.plan_revision || 0) + 1,
                }
              : p,
          )
        : [...c.plans, { ...food, id: crypto.randomUUID() }],
    }));
    setRecipe(null);
    setSwap(null);
    setNotice('Recipe saved to your meal plan.');
  };
  return (
    <Card title="Nutrition studio" className="history-panel">
      <div className="row between">
        <Segments
          label="Nutrition studio views"
          options={['Weekly planner', 'Recipes', 'Groceries', 'Meal prep', 'Nutrition insights']}
          value={tab}
          onChange={setTab}
        />
        <Link className="button" href="/coach?prompt=Help%20me%20organize%20my%20weekly%20meals">
          Ask the coach
        </Link>
      </div>
      <p className="muted">
        Recipe nutrition is an estimate per serving. Check ingredient labels, allergens and portions
        before using it for your targets.
      </p>
      <details>
        <summary>My nutrition strategy: {data.profile.current_phase}</summary>
        <p className="muted">
          Choose the focus you want to track. Your saved nutrition targets stay under your control.
        </p>
        <div className="row">
          {(['maintenance', 'building', 'cutting'] as const).map((phase) => (
            <Action
              key={phase}
              onClick={() =>
                mutate((c) => ({ ...c, profile: { ...c.profile, current_phase: phase } }))
              }
            >
              Use {phase} strategy
            </Action>
          ))}
          <Link href="/settings" className="button">
            Adjust nutrition targets
          </Link>
        </div>
      </details>
      <div className="row">
        <Field label="Week containing">
          <input
            type="date"
            value={anchor}
            onChange={(e) => {
              if (e.target.value) setAnchor(e.target.value);
            }}
          />
        </Field>
        <button
          aria-label="Previous meal week"
          onClick={() => setAnchor(offsetDate(-7, new Date(anchor + 'T12:00:00')))}
        >
          ← Previous
        </button>
        <button
          aria-label="Next meal week"
          onClick={() => setAnchor(offsetDate(7, new Date(anchor + 'T12:00:00')))}
        >
          Next →
        </button>
        <Field label="Recipe preference">
          <select value={diet} onChange={(e) => setDiet(e.target.value)}>
            {['All', 'Vegetarian', 'Vegan', 'High protein', 'Dairy free'].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </Field>
      </div>
      {notice && (
        <p role="status" className="form-success">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {tab === 'Weekly planner' && (
        <>
          <div className="row">
            <Action
              className="primary"
              onClick={async () => {
                await mutate((c) => ({ ...c, plans: fillMealWeek(c.plans, dates, diet) }));
                setNotice(
                  'Available empty meal slots filled. Existing plans preserved. Some preferences have no matching snack or breakfast.',
                );
              }}
            >
              Fill empty week slots
            </Action>
            <Action
              onClick={async () => {
                await mutate((c) => {
                  const monday = c.plans.filter((p) => p.log_date === dates[0]);
                  if (!monday.length) throw new Error('Plan Monday first before copying it.');
                  const additions = dates
                    .slice(1)
                    .flatMap((d) =>
                      monday
                        .filter(
                          (p) =>
                            !c.plans.some(
                              (x) =>
                                x.log_date === d &&
                                x.food_name === p.food_name &&
                                x.meal_type === p.meal_type,
                            ),
                        )
                        .map((p) => ({ ...p, id: crypto.randomUUID(), log_date: d })),
                    );
                  return { ...c, plans: [...c.plans, ...additions] };
                });
                setNotice('Monday copied to the remaining days without duplicate meals.');
              }}
            >
              Copy Monday across week
            </Action>
            <button
              onClick={() => {
                setTab('Recipes');
                setSwap(null);
              }}
            >
              Add from recipes
            </button>
          </div>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable data table">
            <table className="week-grid">
              <caption>
                Weekly meal plan, {dates[0]} to {dates[6]}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Meal</th>
                  {dates.map((d) => (
                    <th scope="col" key={d}>
                      {new Date(d + 'T12:00:00').toLocaleDateString(undefined, {
                        weekday: 'short',
                        day: 'numeric',
                      })}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((type) => (
                  <tr key={type}>
                    <th scope="row">{type}</th>
                    {dates.map((d) => (
                      <td key={d}>
                        {data.plans
                          .filter((p) => p.log_date === d && p.meal_type === type)
                          .map((p) => (
                            <div className="week-meal" key={p.id}>
                              <strong>{p.food_name}</strong>
                              <small>
                                {p.cals} kcal · {p.protein} g P
                              </small>
                              <button
                                aria-label={`Swap ${p.food_name} on ${d}`}
                                onClick={() => {
                                  setSwap(p.id);
                                  setDate(d);
                                  setTab('Recipes');
                                }}
                              >
                                Swap
                              </button>
                            </div>
                          ))}
                        {!data.plans.some((p) => p.log_date === d && p.meal_type === type) && (
                          <span className="muted">Unplanned</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {tab === 'Recipes' && (
        <>
          {swap && (
            <div className="notice">
              Choose a replacement for the selected meal.{' '}
              <button onClick={() => setSwap(null)}>Cancel swap</button>
            </div>
          )}
          <Field label="Search recipes">
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </Field>
          <div className="feature-grid">
            {RECIPES.filter(
              (r) =>
                (diet === 'All' || r.diet.includes(diet)) &&
                r.name.toLowerCase().includes(search.toLowerCase()),
            ).map((r) => (
              <article className="feature-card" key={r.id}>
                <div
                  className="feature-art"
                  style={{ '--art-accent': r.accent } as React.CSSProperties}
                >
                  <BowlFood size={54} strokeWidth={1.2} />
                </div>
                <div className="row between">
                  <span className="eyebrow">{r.category}</span>
                  <span className="muted">
                    <Clock size={14} />
                    {r.minutes} min
                  </span>
                </div>
                <h3>{r.name}</h3>
                <p className="muted">
                  ~{r.cals} kcal · {r.protein} g protein / serving
                </p>
                <div className="chip-row">
                  {r.diet.map((d) => (
                    <span key={d} className="badge">
                      {d}
                    </span>
                  ))}
                </div>
                <button
                  className="primary"
                  onClick={() => {
                    setRecipe(r);
                    setServings(1);
                  }}
                >
                  View recipe & plan
                </button>
              </article>
            ))}
          </div>
          {!RECIPES.some(
            (r) =>
              (diet === 'All' || r.diet.includes(diet)) &&
              r.name.toLowerCase().includes(search.toLowerCase()),
          ) && (
            <Empty title="No matching recipes" description="Try another search or preference." />
          )}
        </>
      )}
      {tab === 'Groceries' && (
        <>
          <div className="row between">
            <p className="muted">
              <ShoppingBasket size={18} /> Combined ingredients from this week&apos;s recipe meals.
              Checks save across refreshes.
            </p>
            <button
              disabled={!list.length}
              onClick={() =>
                download(
                  'fitmind-groceries.txt',
                  list
                    .map((i) => `${Math.round(i.amount * 10) / 10} ${i.unit} ${i.name}`)
                    .join('\n'),
                  'text/plain',
                )
              }
            >
              Download grocery list
            </button>
          </div>
          {missing.length > 0 && (
            <div className="notice">
              {missing.length} manually entered meals have no ingredient list. Add their ingredients
              to a prep note below.
            </div>
          )}
          {list.length ? (
            <div className="grocery-list">
              {list.map((item) => {
                const key = dates[0] + '|' + item.key;
                return (
                  <label className="grocery-row" key={key}>
                    <input
                      type="checkbox"
                      checked={data.grocery_checked.includes(key)}
                      onChange={() =>
                        void mutate((c) => ({
                          ...c,
                          grocery_checked: c.grocery_checked.includes(key)
                            ? c.grocery_checked.filter((k) => k !== key)
                            : [...c.grocery_checked, key],
                        }))
                          .then(() => setError(''))
                          .catch((e) => setError(e.message))
                      }
                    />
                    <span>{item.name}</span>
                    <strong>
                      {Math.round(item.amount * 10) / 10} {item.unit}
                    </strong>
                  </label>
                );
              })}
            </div>
          ) : (
            <Empty
              title="A grocery list that builds itself"
              description="Plan recipes to combine their ingredients here."
            />
          )}
        </>
      )}
      {tab === 'Meal prep' && (
        <>
          <div className="row">
            <ChefHat size={32} />
            <div>
              <h3>A calmer week starts here</h3>
              <p className="muted">
                Track prep tasks, extra groceries and storage reminders for the selected week.
              </p>
            </div>
          </div>
          <AsyncForm
            onSubmit={async (f) => {
              await mutate((c) => ({
                ...c,
                prep_tasks: [
                  ...c.prep_tasks,
                  {
                    id: crypto.randomUUID(),
                    log_date: dates[0],
                    title: String(f.get('task')).trim(),
                    completed: false,
                  },
                ],
              }));
            }}
          >
            <Field label="Meal prep task">
              <input name="task" required maxLength={120} />
            </Field>
            <button className="primary" type="submit">
              Add prep task
            </button>
          </AsyncForm>
          <div className="list">
            {data.prep_tasks
              .filter((t) => t.log_date === dates[0])
              .map((t) => (
                <div className="list-item row between" key={t.id}>
                  <Action
                    label={`Toggle prep task ${t.title}`}
                    onClick={() =>
                      mutate((c) => ({
                        ...c,
                        prep_tasks: c.prep_tasks.map((x) =>
                          x.id === t.id ? { ...x, completed: !x.completed } : x,
                        ),
                      }))
                    }
                  >
                    <CheckCircle strokeWidth={t.completed ? 2 : 1.5} size={22} />
                    {t.title}
                  </Action>
                  <Action
                    label={`Remove prep task ${t.title}`}
                    onClick={() =>
                      mutate((c) => ({
                        ...c,
                        prep_tasks: c.prep_tasks.filter((x) => x.id !== t.id),
                      }))
                    }
                  >
                    Remove
                  </Action>
                </div>
              ))}
          </div>
          <p className="muted">
            Keep perishable food chilled and follow ingredient storage and food-safety instructions.
            Recipe estimates exclude optional additions.
          </p>
        </>
      )}
      {tab === 'Nutrition insights' && (
        <>
          <div className="metrics">
            <Metric label="Meals planned this week" value={weekPlans.length} />
            <Metric
              label="Average planned calories"
              value={Math.round(nutritionTotals(weekPlans).cals / 7)}
              detail="Across all seven days, including unplanned days"
            />
            <Metric
              label="Average planned protein"
              value={Math.round(nutritionTotals(weekPlans).protein / 7) + ' g'}
            />
            <Metric
              label="Days with plans"
              value={new Set(weekPlans.map((p) => p.log_date)).size + ' / 7'}
            />
          </div>
          <TrendChart
            label="Planned and logged calories"
            unit="kcal"
            points={dates.map((d) => ({
              label: d,
              value: data.plans.some((p) => p.log_date === d)
                ? nutritionTotals(data.plans.filter((p) => p.log_date === d)).cals
                : null,
              compare: data.food.some((p) => p.log_date === d)
                ? nutritionTotals(data.food.filter((p) => p.log_date === d)).cals
                : null,
            }))}
          />
          <p className="muted">
            Solid line: planned. Dashed: logged. Missing records remain unknown. Plans do not count
            as eaten.
          </p>
        </>
      )}
      {recipe && (
        <Modal
          title={recipe.name}
          onClose={() => {
            setRecipe(null);
            setSwap(null);
          }}
        >
          <div className="row">
            <BowlFood size={32} />
            <p>
              {recipe.minutes} minutes · ~{recipe.cals} kcal / serving
            </p>
          </div>
          <h3>
            Ingredients for {servings} serving{servings === 1 ? '' : 's'}
          </h3>
          <ul>
            {recipe.ingredients.map((i) => (
              <li key={i.name}>
                {Math.round(i.amount * servings * 10) / 10} {i.unit} {i.name}
              </li>
            ))}
          </ul>
          <h3>Method</h3>
          <ol>
            {recipe.instructions.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ol>
          <p className="muted">
            Estimated nutrition. Check labels and allergens. Adjust the saved meal if your
            ingredients differ.
          </p>
          <Field label="Recipe servings">
            <input
              type="number"
              min=".25"
              max="20"
              step=".25"
              value={servings}
              onChange={(e) => setServings(Number(e.target.value))}
            />
          </Field>
          <Field label="Recipe plan date">
            <input type="date" value={date} required onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Action className="primary" onClick={addRecipe}>
            {swap ? 'Replace planned meal' : 'Add recipe to plan'}
          </Action>
        </Modal>
      )}
    </Card>
  );
}
