import { RECIPES, recipeFood } from './catalog';
import type { Food, Workspace } from './domain';
export function recentFoods(foods: Food[], limit = 12) {
  const latest = new Map<string, Food>();
  for (const food of [...foods].reverse()) {
    const key = food.food_name.trim().toLowerCase();
    if (!latest.has(key)) latest.set(key, food);
  }
  return [...latest.values()].slice(0, limit);
}
export function fillMealWeek(plans: Food[], dates: string[], diet = 'All', servings = 1): Food[] {
  const next = [...plans];
  const eligible = RECIPES.filter((r) => diet === 'All' || r.diet.includes(diet));
  for (const date of dates)
    for (const meal of ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const) {
      if (next.some((p) => p.log_date === date && p.meal_type === meal)) continue;
      const pool = eligible.filter((r) => r.category === meal);
      if (!pool.length) continue;
      const index = dates.indexOf(date) % pool.length;
      next.push({ ...recipeFood(pool[index], date, servings), id: crypto.randomUUID() });
    }
  return next;
}
export function groceries(plans: Food[], dates: string[]) {
  const result = new Map<string, { key: string; name: string; unit: string; amount: number }>();
  for (const plan of plans.filter((p) => dates.includes(p.log_date))) {
    const recipe = RECIPES.find((r) => r.id === plan.recipe_id);
    if (!recipe) continue;
    for (const item of recipe.ingredients) {
      const key = item.name + '|' + item.unit;
      const old = result.get(key);
      result.set(key, {
        key,
        name: item.name,
        unit: item.unit,
        amount: (old?.amount || 0) + item.amount * (plan.servings || 1),
      });
    }
  }
  return [...result.values()].sort((a, b) => a.name.localeCompare(b.name));
}
export function goalValue(data: Workspace, goal: Workspace['goals'][number]) {
  const within = (date: string) => date >= goal.start_date && date <= goal.end_date;
  if (goal.metric === 'weight')
    return (
      [...data.body]
        .filter((b) => within(b.log_date))
        .sort((a, b) => b.log_date.localeCompare(a.log_date))[0]?.weight ?? null
    );
  if (goal.metric === 'workouts')
    return data.workouts.filter((w) => w.finished_at && within(w.log_date)).length;
  if (goal.metric === 'volume')
    return data.workouts
      .filter((w) => w.finished_at && within(w.log_date))
      .flatMap((w) => w.sets)
      .reduce((s, e) => s + e.weight * e.reps, 0);
  const food = data.food.filter((f) => within(f.log_date));
  if (goal.metric === 'logging') return new Set(food.map((f) => f.log_date)).size;
  const days = new Set(food.map((f) => f.log_date)).size;
  return days ? food.reduce((s, f) => s + f.protein, 0) / days : null;
}
