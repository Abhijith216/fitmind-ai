import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bodyInputSchema,
  dateSchema,
  emptyWorkspace,
  foodInputSchema,
  localDate,
  offsetDate,
  personalRecords,
  workspaceSchema,
  workoutVolume,
} from '../lib/domain';
import { calendar, csv } from '../lib/export';
import { safeNext } from '../lib/auth';
import { LOCAL_KEY, readLocal, writeLocal } from '../lib/local-storage';
import { checkOrigin, HttpError, readJson } from '../lib/server';

test('empty workspace contains no generated measurements, meals, or workouts', () => {
  const data = workspaceSchema.parse(emptyWorkspace());
  assert.equal(
    data.food.length + data.body.length + data.workouts.length + data.schedule.length,
    0,
  );
  assert.equal(data.profile.daily_calories, null);
});
test('dates use local calendar and validate actual days including leap years', () => {
  const date = new Date(2026, 10, 12, 0, 15);
  assert.equal(localDate(date), '2026-11-12');
  assert.equal(offsetDate(-1, date), '2026-11-11');
  assert.equal(dateSchema.safeParse('2026-02-30').success, false);
  assert.equal(dateSchema.safeParse('2024-02-29').success, true);
});
test('food rejects negative, non-finite, blank names and unsupported meal categories', () => {
  const input = {
    log_date: '2026-11-12',
    meal_type: 'Lunch',
    food_name: 'Rice',
    cals: 120,
    protein: 3,
    carbs: 24,
    fats: 1,
  };
  assert.ok(foodInputSchema.safeParse(input).success);
  for (const changes of [
    { cals: -1 },
    { cals: Infinity },
    { food_name: '  ' },
    { meal_type: 'Unknown' },
    { protein: NaN },
  ]) {
    assert.equal(foodInputSchema.safeParse({ ...input, ...changes }).success, false);
  }
});
test('optional measurements stay null, with no invented lean mass or HRV', () => {
  const result = bodyInputSchema.parse({
    log_date: '2026-11-12',
    weight: 75,
    fat_percentage: null,
    hrv_score: null,
  });
  assert.equal(result.hrv_score, null);
  assert.equal(bodyInputSchema.safeParse({ ...result, weight: 0 }).success, false);
});
test('workspace rejects duplicate IDs, duplicate daily measurements and multiple active sessions', () => {
  const data = emptyWorkspace();
  data.body = [
    { id: '1', log_date: '2026-11-12', weight: 75, fat_percentage: null, hrv_score: null },
    { id: '2', log_date: '2026-11-12', weight: 76, fat_percentage: null, hrv_score: null },
  ];
  assert.equal(workspaceSchema.safeParse(data).success, false);
  data.body = [];
  const active = {
    id: '1',
    title: 'Training',
    log_date: '2026-11-12',
    started_at: '2026-11-12T10:00:00.000Z',
    finished_at: null,
    sets: [],
  };
  data.workouts = [active, { ...active, id: '2' }];
  assert.equal(workspaceSchema.safeParse(data).success, false);
});
test('personal records count only finished workouts and normalize exercise names', () => {
  const base = {
    id: 'w1',
    title: 'Session',
    log_date: '2026-11-12',
    started_at: '2026-11-12T10:00:00.000Z',
    finished_at: '2026-11-12T11:00:00.000Z',
    sets: [
      { id: 's1', exercise: 'Squat', weight: 40, reps: 8 },
      { id: 's2', exercise: 'squat', weight: 40, reps: 10 },
    ],
  };
  assert.equal(workoutVolume(base), 720);
  const records = personalRecords([
    base,
    {
      ...base,
      id: 'w2',
      finished_at: null,
      sets: [{ id: 's3', exercise: 'Squat', weight: 100, reps: 5 }],
    },
  ]);
  assert.equal(records.length, 1);
  assert.equal(records[0].reps, 10);
  assert.equal(records[0].weight, 40);
});
test('local save persists data and prevents stale-tab overwrites', () => {
  const memory = new Map<string, string>();
  const storage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memory.set(key, value);
    },
  };
  const data = emptyWorkspace('Sam');
  writeLocal(storage, data, 0);
  assert.equal(readLocal(storage).data.profile.username, 'Sam');
  assert.throws(() => writeLocal(storage, emptyWorkspace('Other'), 0), /Another tab/);
  assert.equal(readLocal(storage).data.profile.username, 'Sam');
  assert.ok(memory.has(LOCAL_KEY));
});
test('storage failures are propagated and invalid JSON is never overwritten', () => {
  const blocked = {
    getItem: () => null,
    setItem: () => {
      throw new Error('Storage quota exceeded');
    },
  };
  assert.throws(() => writeLocal(blocked, emptyWorkspace(), 0), /quota/);
  assert.throws(() => readLocal({ getItem: () => '{broken' }));
});
test('CSV neutralizes formula injection and escapes quotes/newlines', () => {
  const output = csv([
    ['=SUM(A1:A2)', 'a"b', -2, 'line\nbreak'],
    [' +cmd', null, 3, 'safe'],
  ]);
  assert.ok(output.includes('"\'=SUM(A1:A2)"'));
  assert.ok(output.includes('"a""b"'));
  assert.ok(output.includes('"-2"'));
  assert.ok(output.includes('"\' +cmd"'));
});
test('calendar escapes injected events and uses all-day local dates and stable UIDs', () => {
  const output = calendar(
    [
      {
        id: 's1',
        protocol_name: 'Train\nEND:VEVENT',
        scheduled_date: '2026-11-12',
        notes: 'A,B;C',
        is_completed: false,
      },
    ],
    new Date('2026-11-12T00:00:00Z'),
  );
  assert.ok(output.includes('DTSTART;VALUE=DATE:20261112'));
  assert.ok(output.includes('SUMMARY:Train\\nEND:VEVENT'));
  assert.ok(output.includes('DESCRIPTION:A\\,B\\;C'));
  assert.equal(output.split('\r\nEND:VEVENT').length, 2);
});
test('safe redirects reject external, protocol-relative, backslash and auth loops', () => {
  for (const value of [
    'https://evil.test',
    '//evil.test',
    '/\\evil.test',
    '/login',
    '/auth/callback',
    '/\nmalicious',
  ])
    assert.equal(safeNext(value), '/');
  assert.equal(safeNext('/food-log?day=1'), '/food-log?day=1');
});
test('API rejects cross-site writes, malformed JSON and chunked oversized requests', async () => {
  assert.throws(
    () =>
      checkOrigin(
        new Request('https://app.test/api/workspace', { headers: { origin: 'https://evil.test' } }),
      ),
    HttpError,
  );
  await assert.rejects(
    readJson(
      new Request('https://app.test/api', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{',
      }),
    ),
    /Invalid JSON/,
  );
  await assert.rejects(
    readJson(
      new Request('https://app.test/api', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{"value":"123456"}',
      }),
      5,
    ),
    /too large/,
  );
  await assert.rejects(
    readJson(new Request('https://app.test/api', { method: 'POST', body: '{}' })),
    /JSON content/,
  );
});
