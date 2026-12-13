import { localDate, offsetDate, nutritionTotals, workoutVolume, type Workspace } from './domain';
import { exerciseMuscle } from './catalog';
export function weekDates(date = localDate()) {
  const start = new Date(date + 'T12:00:00');
  const day = start.getDay();
  start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
  return Array.from({ length: 7 }, (_, i) => offsetDate(i, start));
}
export function rangeDays(count: number, end = localDate()) {
  const d = new Date(end + 'T12:00:00');
  return Array.from({ length: count }, (_, i) => offsetDate(i - count + 1, d));
}
export function dailyRows(data: Workspace, count = 30, end = localDate()) {
  return rangeDays(count, end).map((date) => {
    const foods = data.food.filter((f) => f.log_date === date),
      workouts = data.workouts.filter((w) => w.log_date === date && w.finished_at),
      body = data.body.find((b) => b.log_date === date),
      check = data.checkins.find((c) => c.log_date === date);
    return {
      date,
      ...nutritionTotals(foods),
      logged: foods.length > 0,
      volume: workouts.reduce((sum, w) => sum + workoutVolume(w), 0),
      sessions: workouts.length,
      weight: body?.weight ?? null,
      fat: body?.fat_percentage ?? null,
      hrv: body?.hrv_score ?? null,
      sleep: check?.sleep_hours ?? null,
      steps: check?.steps ?? null,
      water: data.hydration.find((h) => h.log_date === date)?.ml ?? null,
    };
  });
}
export function coachContext(data: Workspace | null, shareProfile = false, shareActivity = false) {
  return {
    profile: shareProfile ? data?.profile || null : null,
    activity: shareActivity && data ? dailyRows(data, 7) : null,
  };
}
export function pearson(pairs: [number, number][]) {
  if (pairs.length < 7) return null;
  const n = pairs.length,
    ax = pairs.reduce((s, p) => s + p[0], 0) / n,
    ay = pairs.reduce((s, p) => s + p[1], 0) / n;
  let top = 0,
    xx = 0,
    yy = 0;
  for (const [x, y] of pairs) {
    top += (x - ax) * (y - ay);
    xx += (x - ax) ** 2;
    yy += (y - ay) ** 2;
  }
  return xx && yy ? Math.max(-1, Math.min(1, top / Math.sqrt(xx * yy))) : null;
}
export function correlations(data: Workspace) {
  const rows = dailyRows(data, 90);
  const definitions = [
    ['Sleep & HRV', 'sleep', 'hrv'],
    ['Protein & training volume', 'protein', 'volume'],
    ['Water & training volume', 'water', 'volume'],
    ['Calories & body weight', 'cals', 'weight'],
  ] as const;
  return definitions.map(([label, a, b]) => {
    const pairs = rows
      .filter(
        (r) =>
          r[a] !== null &&
          r[b] !== null &&
          ((a !== 'protein' && a !== 'cals') || r.logged) &&
          (b !== 'volume' || r.sessions > 0),
      )
      .map((r) => [r[a]!, r[b]!] as [number, number]);
    return { label, pairs: pairs.length, value: pearson(pairs) };
  });
}
export function checkInScore(data: Workspace, date = localDate()) {
  const entry = data.checkins.find((c) => c.log_date === date);
  return entry
    ? Math.round(((entry.energy + (6 - entry.soreness) + (6 - entry.stress)) / 15) * 100)
    : null;
}
export function streak(data: Workspace) {
  const logged = new Set([
    ...data.food.map((f) => f.log_date),
    ...data.workouts.filter((w) => w.finished_at).map((w) => w.log_date),
    ...data.body.map((b) => b.log_date),
    ...data.checkins.map((c) => c.log_date),
  ]);
  let count = 0;
  const today = localDate();
  let cursor = logged.has(today) ? today : offsetDate(-1);
  while (logged.has(cursor)) {
    count++;
    cursor = offsetDate(-1, new Date(cursor + 'T12:00:00'));
  }
  return count;
}
export function insights(data: Workspace) {
  const today = localDate(),
    foods = data.food.filter((f) => f.log_date === today),
    total = nutritionTotals(foods),
    check = data.checkins.find((c) => c.log_date === today),
    session = data.schedule.find((s) => s.scheduled_date === today && !s.is_completed);
  const items: { title: string; body: string; href: string; action: string }[] = [];
  if (session)
    items.push({
      title: 'Your next training session',
      body: session.protocol_name,
      href: '/schedule',
      action: 'Open session',
    });
  if (data.profile.protein_target && foods.length)
    items.push({
      title: 'Protein target check',
      body: `${Math.max(0, Math.round(data.profile.protein_target - total.protein))} g remaining against your saved target. This reflects logged meals only.`,
      href: '/food-log',
      action: 'Review food log',
    });
  if (!check)
    items.push({
      title: 'Check in before you train',
      body: 'Record sleep, energy and soreness to give your planning more context.',
      href: '/#daily-checkin',
      action: 'Add check-in',
    });
  if (!data.profile.daily_calories)
    items.push({
      title: 'Personalize your targets',
      body: 'Set your nutrition goals to activate target comparisons.',
      href: '/settings',
      action: 'Set targets',
    });
  if (data.workouts.some((w) => !w.finished_at))
    items.unshift({
      title: 'A session is in progress',
      body: 'Your recorded sets are saved. Pick up where you left off.',
      href: '/workouts',
      action: 'Resume workout',
    });
  if (!items.length)
    items.push({
      title: 'Keep building your history',
      body: 'Your next logged meal, measurement or workout will update your dashboard.',
      href: '/progress',
      action: 'View progress',
    });
  return items;
}
export function muscleDistribution(data: Workspace) {
  const groups = new Map<string, number>();
  for (const w of data.workouts.filter((w) => w.finished_at)) {
    for (const s of w.sets) {
      const name = exerciseMuscle(s.exercise);
      groups.set(name, (groups.get(name) || 0) + 1);
    }
  }
  return [...groups.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}
export function score(data: Workspace) {
  const today = localDate();
  const days = new Set(data.food.filter((f) => f.log_date <= today).map((f) => f.log_date)),
    workouts = data.workouts.filter((w) => w.finished_at && w.log_date <= today),
    trainingDays = new Set(workouts.map((w) => w.log_date));
  return {
    points:
      workouts.length * 100 +
      trainingDays.size * 20 +
      days.size * 10 +
      data.checkins.filter((c) => c.log_date <= today).length * 5,
    workouts: workouts.length,
    logging: days.size,
    streak: streak(data),
  };
}
export function achievements(data: Workspace) {
  const s = score(data);
  return [
    {
      id: 'first-session',
      title: 'First rep of the journey',
      detail: 'Finish your first recorded workout',
      value: s.workouts,
      target: 1,
    },
    {
      id: 'ten-sessions',
      title: 'Building momentum',
      detail: 'Finish ten recorded workouts',
      value: s.workouts,
      target: 10,
    },
    {
      id: 'seven-days',
      title: 'A week of consistency',
      detail: 'Log activity on seven consecutive days',
      value: s.streak,
      target: 7,
    },
    {
      id: 'meal-planner',
      title: 'Plan with purpose',
      detail: 'Create seven planned meals',
      value: data.plans.length,
      target: 7,
    },
    {
      id: 'body-baseline',
      title: 'Know your baseline',
      detail: 'Record three body measurements',
      value: data.body.length,
      target: 3,
    },
    {
      id: 'check-in',
      title: 'Listen to your body',
      detail: 'Record seven daily check-ins',
      value: data.checkins.length,
      target: 7,
    },
  ];
}
export function trendEstimate(data: Workspace) {
  const rows = data.body
    .filter((b) => b.log_date <= localDate())
    .sort((a, b) => a.log_date.localeCompare(b.log_date));
  if (rows.length < 3) return null;
  const first = Date.parse(rows[0].log_date),
    last = Date.parse(rows.at(-1)!.log_date),
    days = (last - first) / 86400000;
  if (days < 14) return null;
  const pairs = rows.map((r) => [(Date.parse(r.log_date) - first) / 86400000, r.weight]);
  const mx = pairs.reduce((s, p) => s + p[0], 0) / pairs.length,
    my = pairs.reduce((s, p) => s + p[1], 0) / pairs.length;
  const den = pairs.reduce((s, p) => s + (p[0] - mx) ** 2, 0),
    slope = den ? pairs.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / den : 0;
  const target = data.profile.target_weight,
    latest = rows.at(-1)!.weight;
  const remaining = target && slope ? (target - latest) / slope : null;
  return {
    weeklyChange: Math.round(slope * 7 * 100) / 100,
    goalDays: remaining && remaining > 0 && remaining < 730 ? Math.round(remaining) : null,
    samples: rows.length,
    days,
  };
}
export function timeline(data: Workspace) {
  return [
    ...data.workouts
      .filter((w) => w.finished_at)
      .map((w) => ({
        id: w.id,
        date: w.log_date,
        title: w.title,
        detail: `${w.sets.length} sets / ${workoutVolume(w)} kg recorded volume`,
        type: 'Training',
      })),
    ...data.body.map((b) => ({
      id: b.id,
      date: b.log_date,
      title: 'Body measurement',
      detail: `${b.weight} kg recorded`,
      type: 'Measurement',
    })),
    ...data.food.map((f) => ({
      id: f.id,
      date: f.log_date,
      title: f.food_name,
      detail: `${f.cals} kcal / ${f.protein} g protein`,
      type: 'Nutrition',
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 12);
}
