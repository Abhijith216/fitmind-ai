import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyWorkspace,
  workspaceSchema,
  localDate,
  offsetDate,
  routineSchema,
  goalSchema,
} from '../lib/domain';
import { EXERCISES, RECIPES, recipeFood, templateRoutine } from '../lib/catalog';
import { fillMealWeek, groceries, goalValue } from '../lib/planning';
import { dailyRows, pearson, correlations, score, trendEstimate, weekDates } from '../lib/insights';
test('old version-2 workspaces acquire empty extension collections without fabricated records', () => {
  const old = emptyWorkspace();
  const {
    tasks,
    checkins,
    goals,
    routines,
    favorite_foods,
    grocery_checked,
    prep_tasks,
    joined_challenges,
    notes,
    ...base
  } = old;
  void [
    tasks,
    checkins,
    goals,
    routines,
    favorite_foods,
    grocery_checked,
    prep_tasks,
    joined_challenges,
    notes,
  ];
  const parsed = workspaceSchema.parse(base);
  assert.equal(parsed.version, 2);
  assert.deepEqual(parsed.checkins, []);
  assert.deepEqual(parsed.goals, []);
  assert.equal(
    dailyRows(parsed, 7).every((d) => d.weight === null && !d.logged && d.water === null),
    true,
  );
});
test('routine templates respect environment and schema and never prescribe load', () => {
  for (const equipment of ['gym', 'home', 'bodyweight'] as const)
    for (const focus of ['Push', 'Pull', 'Legs', 'Full body', 'Core']) {
      const r = routineSchema.parse({
        ...templateRoutine(equipment, focus, 45, 'Standard'),
        id: 'routine',
      });
      assert.ok(r.exercises.length >= 3 && r.exercises.length <= 5);
      assert.equal(new Set(r.exercises.map((e) => e.exercise_id)).size, r.exercises.length);
      for (const e of r.exercises) {
        const original = EXERCISES.find((x) => x.id === e.exercise_id)!;
        assert.ok(original);
        if (equipment !== 'gym') assert.notEqual(original.equipment, 'gym');
        if (equipment === 'bodyweight') assert.equal(original.equipment, 'bodyweight');
        assert.equal('weight' in e, false);
      }
    }
});
test('week filling is additive and idempotent; grocery amounts scale real recipe servings', () => {
  const dates = weekDates('2026-11-12');
  assert.deepEqual(dates, [
    '2026-11-09',
    '2026-11-10',
    '2026-11-11',
    '2026-11-12',
    '2026-11-13',
    '2026-11-14',
    '2026-11-15',
  ]);
  const custom = {
    ...recipeFood(RECIPES[0], dates[0]),
    id: 'existing',
    food_name: 'My own breakfast',
  };
  const plans = fillMealWeek([custom], dates);
  assert.equal(plans.length, 28);
  assert.deepEqual(
    plans.find((p) => p.id === 'existing'),
    custom,
  );
  assert.equal(fillMealWeek(plans, dates).length, 28);
  const tofu = RECIPES.find((r) => r.id === 'tofu-bowl')!;
  const list = groceries(
    [
      { ...recipeFood(tofu, dates[0], 2), id: 'two' },
      { ...recipeFood(tofu, dates[1], 0.5), id: 'half' },
    ],
    dates,
  );
  assert.equal(list.find((i) => i.name === 'Firm tofu')?.amount, 450);
  assert.equal(list.find((i) => i.name === 'Cooked quinoa')?.amount, 375);
  const vegan = fillMealWeek([], dates, 'Vegan');
  assert.ok(vegan.every((p) => RECIPES.find((r) => r.id === p.recipe_id)!.diet.includes('Vegan')));
});
test('correlations require matched variation and trends require a usable observation span', () => {
  assert.equal(
    pearson([
      [1, 2],
      [2, 4],
    ]),
    null,
  );
  assert.equal(pearson(Array.from({ length: 7 }, (_, i) => [i, 2 * i] as [number, number])), 1);
  assert.equal(pearson(Array.from({ length: 7 }, () => [1, 2] as [number, number])), null);
  const d = emptyWorkspace();
  assert.ok(correlations(d).every((c) => c.value === null && c.pairs === 0));
  assert.equal(trendEstimate(d), null);
  d.body = Array.from({ length: 3 }, (_, i) => ({
    id: String(i),
    log_date: offsetDate(-14 + i * 7),
    weight: 80 - i,
    fat_percentage: null,
    hrv_score: null,
  }));
  assert.equal(trendEstimate(d)?.weeklyChange, -1);
});
test('goals and consistency points use completed and in-period saved records only', () => {
  const d = emptyWorkspace(),
    today = localDate();
  d.workouts = [
    {
      id: 'active',
      title: 'Active',
      log_date: today,
      started_at: new Date().toISOString(),
      finished_at: null,
      sets: [],
    },
  ];
  assert.equal(score(d).points, 0);
  d.workouts[0].finished_at = new Date().toISOString();
  d.food = [
    { ...recipeFood(RECIPES[0], today), id: 'meal' },
    { ...recipeFood(RECIPES[0], today), id: 'meal2' },
  ];
  assert.equal(score(d).points, 130);
  const goal = goalSchema.parse({
    id: 'g',
    title: 'Three sessions',
    metric: 'workouts',
    target: 3,
    start_date: today,
    end_date: offsetDate(7),
  });
  assert.equal(goalValue(d, goal), 1);
  assert.equal(goalValue(d, { ...goal, start_date: offsetDate(1) }), 0);
  assert.equal(goalSchema.safeParse({ ...goal, end_date: offsetDate(-1) }).success, false);
});

import { parseMeasurementsCsv } from '../lib/measurement-import';
import { coachContext } from '../lib/insights';
import { plannedLogId } from '../lib/domain';
test('measurement imports validate complete batches and preserve optional unknowns', () => {
  const date = localDate();
  const parsed = parseMeasurementsCsv(
    '\uFEFF"Date","Weight kg","Waist cm"\r\n"' + date + '","74","81"\r\n',
  );
  assert.equal(parsed[0].waist, 81);
  assert.equal(parsed[0].fat_percentage, null);
  assert.throws(
    () => parseMeasurementsCsv('Date,Weight kg\n' + date + ',74\n' + date + ',73'),
    /duplicate dates/,
  );
  assert.throws(() => parseMeasurementsCsv('Date,Weight kg\n' + date + ',NaN'), /CSV row/);
  assert.throws(() => parseMeasurementsCsv('Date,Weight kg\n"' + date + ',74'), /unclosed/);
});
test('AI context is private by default and explicit aggregate sharing excludes notes and food names', () => {
  const d = emptyWorkspace('Private name');
  d.food = [
    { ...recipeFood(RECIPES[0], localDate()), food_name: 'Private food name', id: 'private' },
  ];
  d.notes = [
    {
      id: 'note',
      title: 'Private note',
      body: 'Private text',
      created_at: new Date().toISOString(),
    },
  ];
  assert.deepEqual(coachContext(d), { profile: null, activity: null });
  const activity = JSON.stringify(coachContext(d, false, true));
  assert.ok(!activity.includes('Private name'));
  assert.ok(!activity.includes('Private food name'));
  assert.ok(!activity.includes('Private text'));
  assert.ok(activity.includes('410'));
  assert.equal(coachContext(d, true, false).profile?.username, 'Private name');
});
test('revised plans retain consumed snapshots and logging remains idempotent per revision', () => {
  const plan = { ...recipeFood(RECIPES[0], localDate()), id: 'plan' };
  assert.equal(plannedLogId(plan), 'plan-plan');
  const revised = { ...plan, plan_revision: 1 };
  assert.equal(plannedLogId(revised), 'plan-plan-v1');
  assert.notEqual(plannedLogId(plan), plannedLogId(revised));
  assert.equal(plannedLogId(revised), plannedLogId({ ...revised }));
});

import { recentFoods } from '../lib/planning';
test('recent food shortcuts prefer the newest portion for a repeated food name', () => {
  const first = { ...recipeFood(RECIPES[0], localDate()), id: 'old', food_name: 'Oats', cals: 300 };
  const other = { ...first, id: 'other', food_name: 'Other meal' };
  const latest = { ...first, id: 'latest', food_name: 'oats', cals: 450 };
  assert.deepEqual(
    recentFoods([first, other, latest]).map((f) => [f.id, f.cals]),
    [
      ['latest', 450],
      ['other', 300],
    ],
  );
});
test('derived plan log IDs remain within the record limit for imported long IDs', () => {
  const p = { ...recipeFood(RECIPES[0], localDate()), id: 'a'.repeat(100), plan_revision: 1000000 };
  assert.ok(plannedLogId(p).length <= 100);
  assert.equal(plannedLogId(p), plannedLogId({ ...p }));
  assert.notEqual(plannedLogId(p), plannedLogId({ ...p, id: 'b'.repeat(100) }));
});
