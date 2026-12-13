import { z } from 'zod';

export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function offsetDate(days: number, date = new Date()): string {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return localDate(next);
}

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(`${value}T12:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, 'Enter a valid calendar date.');
const id = z.string().min(1).max(100);
const text = z.string().trim().min(1).max(120);
const amount = z.number().finite().min(0).max(10000);
const optionalMetric = (max: number) => z.number().finite().positive().max(max).nullable();

export const profileSchema = z.object({
  username: text,
  current_phase: z.enum(['maintenance', 'cutting', 'building']),
  target_weight: optionalMetric(500),
  daily_calories: optionalMetric(10000),
  protein_target: optionalMetric(1000),
  carbs_target: optionalMetric(2000),
  fats_target: optionalMetric(1000),
  water_target: optionalMetric(15000),
  height: optionalMetric(250).optional(),
  age: z.number().int().min(18).max(100).nullable().optional(),
  workout_days: z.number().int().min(1).max(7).optional(),
  workout_split: z.string().max(80).optional(),
  onboarding_completed: z.boolean().optional(),
});
export const foodInputSchema = z.object({
  log_date: dateSchema,
  meal_type: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Snack']),
  food_name: text,
  cals: amount,
  protein: amount,
  carbs: amount,
  fats: amount,
  recipe_id: z.string().max(100).optional(),
  servings: z.number().positive().max(20).optional(),
  plan_revision: z.number().int().min(0).max(1000000).optional(),
});
export const foodSchema = foodInputSchema.extend({ id });
export const bodyInputSchema = z.object({
  log_date: dateSchema,
  weight: z.number().finite().positive().max(500),
  fat_percentage: z.number().finite().min(0).max(100).nullable(),
  hrv_score: z.number().finite().positive().max(300).nullable(),
  waist: optionalMetric(300).optional(),
  chest: optionalMetric(300).optional(),
  hips: optionalMetric(300).optional(),
  arm: optionalMetric(100).optional(),
  thigh: optionalMetric(150).optional(),
  resting_hr: optionalMetric(250).optional(),
  body_water: z.number().min(0).max(100).nullable().optional(),
});
export const bodySchema = bodyInputSchema.extend({ id });
export const scheduleInputSchema = z.object({
  scheduled_date: dateSchema,
  protocol_name: text,
  notes: z.string().trim().max(1000),
  is_completed: z.boolean(),
  start_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
  duration: z.number().int().min(5).max(480).optional(),
  session_type: z
    .enum(['Push', 'Pull', 'Legs', 'Full body', 'Cardio', 'Recovery', 'Rest'])
    .optional(),
});
export const scheduleSchema = scheduleInputSchema.extend({ id });
export const setInputSchema = z.object({
  exercise: text,
  weight: z.number().finite().min(0).max(1000),
  reps: z.number().int().min(1).max(1000),
  rpe: z.number().min(1).max(10).optional(),
});
export const setSchema = setInputSchema.extend({ id });
export const plannedExerciseSchema = z.object({
  exercise_id: id,
  name: text,
  muscle: z.string().max(80),
  sets: z.number().int().min(1).max(12),
  reps: z.number().int().min(1).max(100),
  rest_seconds: z.number().int().min(0).max(600),
});
export const workoutSchema = z
  .object({
    id,
    title: text,
    log_date: dateSchema,
    started_at: z.string().datetime(),
    finished_at: z.string().datetime().nullable(),
    sets: z.array(setSchema).max(500),
    plan: z.array(plannedExerciseSchema).max(30).optional(),
    warmup: z.string().max(1000).optional(),
    cooldown: z.string().max(1000).optional(),
    rest_until: z.string().datetime().nullable().optional(),
  })
  .refine(
    (w) => !w.finished_at || w.finished_at >= w.started_at,
    'Workout end must follow its start.',
  );
export const hydrationSchema = z.object({
  log_date: dateSchema,
  ml: z.number().int().min(0).max(30000),
});
export const taskSchema = z.object({
  id,
  log_date: dateSchema,
  title: text,
  completed: z.boolean(),
});
export const checkInSchema = z.object({
  log_date: dateSchema,
  sleep_hours: z.number().min(0).max(24),
  energy: z.number().int().min(1).max(5),
  soreness: z.number().int().min(1).max(5),
  stress: z.number().int().min(1).max(5),
  steps: z.number().int().min(0).max(100000).optional(),
});
export const goalSchema = z
  .object({
    id,
    title: text,
    metric: z.enum(['weight', 'workouts', 'volume', 'logging', 'protein']),
    target: z.number().positive().max(1000000),
    start_date: dateSchema,
    end_date: dateSchema,
  })
  .refine((g) => g.end_date >= g.start_date, 'Goal end date must follow its start.');
export const routineSchema = z.object({
  id,
  title: text,
  equipment: z.enum(['gym', 'home', 'bodyweight']),
  duration: z.number().int().min(10).max(180),
  exercises: z.array(plannedExerciseSchema).min(1).max(30),
  warmup: z.string().max(1000),
  cooldown: z.string().max(1000),
});
export const extensionKeys = [
  'tasks',
  'checkins',
  'goals',
  'routines',
  'favorite_foods',
  'grocery_checked',
  'prep_tasks',
  'joined_challenges',
  'notes',
] as const;
export const workspaceSchema = z
  .object({
    version: z.literal(2),
    profile: profileSchema,
    food: z.array(foodSchema).max(20000),
    body: z.array(bodySchema).max(10000),
    schedule: z.array(scheduleSchema).max(10000),
    workouts: z.array(workoutSchema).max(10000),
    plans: z.array(foodSchema).max(10000),
    hydration: z.array(hydrationSchema).max(10000),
    tasks: z.array(taskSchema).max(10000).default([]),
    checkins: z.array(checkInSchema).max(10000).default([]),
    goals: z.array(goalSchema).max(100).default([]),
    routines: z.array(routineSchema).max(100).default([]),
    favorite_foods: z.array(foodSchema).max(1000).default([]),
    grocery_checked: z.array(z.string().max(160)).max(1000).default([]),
    prep_tasks: z.array(taskSchema).max(1000).default([]),
    joined_challenges: z.array(z.string().max(100)).max(30).default([]),
    notes: z
      .array(
        z.object({
          id,
          title: text,
          body: z.string().max(4000),
          created_at: z.string().datetime(),
        }),
      )
      .max(100)
      .default([]),
  })
  .superRefine((data, ctx) => {
    if (new TextEncoder().encode(JSON.stringify(data)).byteLength > 1_900_000) {
      ctx.addIssue({
        code: 'custom',
        message:
          'Your workspace is full. Export a backup and remove old records before saving more.',
      });
    }
    for (const key of [
      'food',
      'body',
      'schedule',
      'workouts',
      'plans',
      'tasks',
      'goals',
      'routines',
      'favorite_foods',
      'prep_tasks',
      'notes',
    ] as const) {
      if (new Set(data[key].map((row) => row.id)).size !== data[key].length) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: 'Duplicate record IDs are not allowed.',
        });
      }
    }
    for (const key of ['body', 'hydration', 'checkins'] as const) {
      if (new Set(data[key].map((row) => row.log_date)).size !== data[key].length) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: 'Only one record per day is allowed.',
        });
      }
    }
    if (data.workouts.filter((w) => !w.finished_at).length > 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['workouts'],
        message: 'Finish your current workout before starting another.',
      });
    }
  });

export type Profile = z.infer<typeof profileSchema>;
export type Food = z.infer<typeof foodSchema>;
export type BodyStat = z.infer<typeof bodySchema>;
export type Schedule = z.infer<typeof scheduleSchema>;
export type Workout = z.infer<typeof workoutSchema>;
export type Workspace = z.infer<typeof workspaceSchema>;
export type Routine = z.infer<typeof routineSchema>;
export type PlannedExercise = z.infer<typeof plannedExerciseSchema>;
export type CheckIn = z.infer<typeof checkInSchema>;

export function emptyWorkspace(name = 'Athlete'): Workspace {
  return {
    version: 2,
    profile: {
      username: name,
      current_phase: 'maintenance',
      target_weight: null,
      daily_calories: null,
      protein_target: null,
      carbs_target: null,
      fats_target: null,
      water_target: null,
    },
    food: [],
    body: [],
    schedule: [],
    workouts: [],
    plans: [],
    hydration: [],
    tasks: [],
    checkins: [],
    goals: [],
    routines: [],
    favorite_foods: [],
    grocery_checked: [],
    prep_tasks: [],
    joined_challenges: [],
    notes: [],
  };
}

export function nutritionTotals(entries: Food[]) {
  return entries.reduce(
    (sum, e) => ({
      cals: sum.cals + e.cals,
      protein: sum.protein + e.protein,
      carbs: sum.carbs + e.carbs,
      fats: sum.fats + e.fats,
    }),
    { cals: 0, protein: 0, carbs: 0, fats: 0 },
  );
}
export function plannedLogId(plan: Food) {
  let key = plan.id;
  if (key.length > 70) {
    let hash = BigInt('14695981039346656037');
    for (const char of key)
      hash = BigInt.asUintN(64, (hash ^ BigInt(char.codePointAt(0)!)) * BigInt('1099511628211'));
    key = 'ref-' + hash.toString(16);
  }
  return plan.plan_revision ? `plan-${key}-v${plan.plan_revision}` : `plan-${key}`;
}
export function workoutVolume(workout: Workout): number {
  return workout.sets.reduce((sum, set) => sum + set.weight * set.reps, 0);
}
export function personalRecords(workouts: Workout[]) {
  const records = new Map<
    string,
    { exercise: string; weight: number; reps: number; date: string }
  >();
  for (const workout of workouts.filter((w) => w.finished_at)) {
    for (const set of workout.sets) {
      const key = set.exercise.trim().toLowerCase();
      const previous = records.get(key);
      if (
        !previous ||
        set.weight > previous.weight ||
        (set.weight === previous.weight && set.reps > previous.reps)
      ) {
        records.set(key, {
          exercise: set.exercise,
          weight: set.weight,
          reps: set.reps,
          date: workout.log_date,
        });
      }
    }
  }
  return [...records.values()].sort((a, b) => a.exercise.localeCompare(b.exercise));
}
export function errorMessage(error: unknown): string {
  if (error instanceof z.ZodError) return error.issues[0]?.message || 'Please check your entries.';
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}
