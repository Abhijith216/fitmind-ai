import { test, expect, type Page } from '@playwright/test';
import { localDate, offsetDate } from '../../lib/domain';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
async function local(page: Page) {
  await page
    .context()
    .addCookies([{ name: 'guest_mode', value: 'true', domain: '127.0.0.1', path: '/' }]);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Let's build consistency/ })).toBeVisible();
  await expect(page.getByText('Local mode: records stay')).toBeVisible();
}
async function food(page: Page, name = 'QA meal', date = localDate()) {
  await page.getByLabel('Food name and portion').fill(name);
  await page.getByLabel('Date', { exact: true }).fill(date);
  await page.getByLabel('Calories (kcal)').fill('350');
  await page.getByLabel('Protein (g)', { exact: true }).fill('25');
  await page.getByLabel('Carbohydrates (g)').fill('40');
  await page.getByLabel('Fat (g)', { exact: true }).fill('10');
}
test('local entry works without reload workaround and logout clears the access cookie', async ({
  page,
}) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Continue in local mode' }).click();
  await expect(page.getByText('Local mode: records stay')).toBeVisible();
  if (await page.getByRole('button', { name: 'Open navigation' }).isVisible())
    await page.getByRole('button', { name: 'Open navigation' }).click();
  await page
    .getByRole('button', { name: 'Sign out', exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/login/);
  expect((await page.context().cookies()).find((c) => c.name === 'guest_mode')).toBeUndefined();
});
test('nutrition create edit search delete and hydration persist after refresh', async ({
  page,
}) => {
  await local(page);
  await page.goto('/food-log');
  await food(page);
  await page.getByRole('button', { name: 'Save food', exact: true }).click();
  await expect(page.getByText('QA meal', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Add 250 ml', exact: true }).click();
  await page.reload();
  await expect(page.getByText('QA meal', { exact: true })).toBeVisible();
  await expect(page.getByText('250 ml', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Edit QA meal', exact: true }).click();
  await page.getByLabel('Food name and portion').fill('Updated meal');
  await page.getByRole('button', { name: 'Save food', exact: true }).click();
  await expect(page.getByText('Updated meal', { exact: true })).toBeVisible();
  await page.getByLabel('Search your foods').fill('missing');
  await expect(page.getByText('No matching food entries')).toBeVisible();
  await page.getByLabel('Search your foods').fill('');
  await page.getByRole('button', { name: 'Delete Updated meal' }).click();
  await expect(page.getByText('No matching food entries')).toBeVisible();
});
test('invalid forms cannot create records and dates filter actual food totals', async ({
  page,
}) => {
  await local(page);
  await page.goto('/food-log');
  await page.getByRole('button', { name: 'Save food', exact: true }).click();
  await expect(page.getByText('No matching food entries')).toBeVisible();
  await food(page, 'Past meal', offsetDate(-1));
  await page.getByRole('button', { name: 'Save food', exact: true }).click();
  await expect(page.getByText('No matching food entries')).toBeVisible();
  await page.getByLabel('Log date').fill(offsetDate(-1));
  await expect(page.getByText('Past meal', { exact: true })).toBeVisible();
});
test('measurements update a date, preserve unknowns and feed real progress', async ({ page }) => {
  await local(page);
  await page.goto('/body-stats');
  await page.getByLabel('Weight (kg)', { exact: true }).fill('75');
  await page.getByRole('button', { name: 'Save measurement' }).click();
  await expect(page.getByRole('cell', { name: '75 kg', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Not recorded', exact: true })).toHaveCount(2);
  await page.getByLabel('Weight (kg)', { exact: true }).fill('74');
  await page.getByRole('button', { name: 'Save measurement' }).click();
  await expect(page.getByRole('cell', { name: '74 kg', exact: true })).toBeVisible();
  await expect(page.getByRole('row')).toHaveCount(2);
  await page.goto('/progress');
  await expect(page.getByRole('cell', { name: '74 kg', exact: true })).toBeVisible();
  await expect(page.getByText('Need 2 entries')).toBeVisible();
});
test('active workouts recover on refresh and completed sets feed summary and records', async ({
  page,
}) => {
  await local(page);
  await page.goto('/workouts');
  await page.getByLabel('Workout name').fill('QA strength');
  await page.getByRole('button', { name: 'Start session' }).click();
  await page.getByLabel('Exercise', { exact: true }).fill('QA Squat');
  await page.getByLabel('Weight (kg) (0 for bodyweight)').fill('40');
  await page.getByLabel('Repetitions').fill('8');
  await page.getByRole('button', { name: 'Record set' }).click();
  await expect(page.getByText('1. QA Squat', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('1. QA Squat', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Finish workout' }).click();
  await expect(page).toHaveURL(/celebration/);
  await expect(page.getByText('320 kg', { exact: true })).toBeVisible();
  await page.goto('/leaderboard');
  await expect(page.getByRole('cell', { name: 'QA Squat', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: '40 kg', exact: true })).toBeVisible();
});
test('schedule can create reschedule complete filter and export valid calendar', async ({
  page,
}) => {
  await local(page);
  await page.goto('/schedule');
  await page.getByLabel('Session name').fill('QA training');
  await page.getByRole('button', { name: 'Save session' }).click();
  await expect(page.getByRole('heading', { name: 'QA training' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit QA training' }).click();
  await page.getByLabel('Session date').fill(offsetDate(1));
  await page.getByRole('button', { name: 'Save session' }).click();
  await page.getByRole('button', { name: 'Mark completed' }).click();
  await page.getByLabel('Completion status').selectOption('planned');
  await expect(page.getByText('No sessions in this view')).toBeVisible();
  await page.getByLabel('Completion status').selectOption('completed');
  await expect(page.getByRole('heading', { name: 'QA training' })).toBeVisible();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export calendar' }).click();
  const content = await readFile((await (await downloaded).path())!, 'utf8');
  expect(content).toContain('BEGIN:VCALENDAR');
  expect(content).toContain('QA training');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'QA training' })).toBeVisible();
});
test('planned meals persist and log idempotently into the food diary', async ({ page }) => {
  await local(page);
  await page.goto('/meal-plans');
  await food(page, 'Planned oats');
  await page.getByRole('button', { name: 'Save planned meal' }).click();
  await expect(page.getByText('Planned oats', { exact: true }).first()).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Log planned meal Planned oats' }).click();
  await expect(page.getByText('Logged to food diary')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Logged to food diary')).toBeVisible();
  await page.goto('/food-log');
  await expect(page.getByText('Planned oats', { exact: true })).toHaveCount(1);
});
test('settings targets survive reload and backups can be exported and restored', async ({
  page,
}) => {
  await local(page);
  await page.goto('/settings');
  await page.getByLabel('Display name').fill('QA Athlete');
  await page.getByLabel('Daily calories (kcal)').fill('2200');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Saved successfully.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Display name')).toHaveValue('QA Athlete');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON backup' }).click();
  const file = await downloaded;
  const backup = await readFile((await file.path())!, 'utf8');
  expect(JSON.parse(backup).data.profile.username).toBe('QA Athlete');
  await page.getByLabel('Backup JSON file').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backup),
  });
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Restore backup' }).click();
  await expect(page.getByText('Backup restored.')).toBeVisible();
});
test('failed storage never shows a false success', async ({ page }) => {
  await local(page);
  await page.goto('/food-log');
  await food(page, 'Unsaved meal');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('Storage quota exceeded');
    };
  });
  await page.getByRole('button', { name: 'Save food', exact: true }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Storage quota exceeded' }).first(),
  ).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('fitmind_workspace_v2'))).toBeNull();
  await expect(page.getByLabel('Food name and portion')).toHaveValue('Unsaved meal');
});
test('populated reports show actual totals and dates rather than generated values', async ({
  page,
}) => {
  await local(page);
  await page.goto('/food-log');
  await food(page, 'Report meal');
  await page.getByRole('button', { name: 'Save food', exact: true }).click();
  await expect(page.getByText('Report meal', { exact: true })).toBeVisible();
  await page.goto('/analytics');
  await expect(page.getByText('1 / 30', { exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: '350 kcal', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: '25 g', exact: true })).toBeVisible();
  await page.getByLabel('Report period').selectOption('7');
  await expect(page.getByText('1 / 7', { exact: true })).toBeVisible();
});
test('slow and failed account calls show pending and friendly errors without sending real credentials', async ({
  page,
}) => {
  await page.route('**/auth/v1/token*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({
      status: 400,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid credentials' }),
    });
  });
  await page.goto('/login');
  const submit = page.getByRole('button', { name: 'Sign in to account' });
  test.skip(await submit.isDisabled(), 'Cloud account UI is not configured in this environment.');
  await page.getByLabel('Email address').fill('qa@example.invalid');
  await page.getByLabel('Password', { exact: true }).fill('not-a-real-password');
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(page.getByRole('alert').filter({ hasText: 'Sign-in failed.' })).toBeVisible();
  await expect(submit).toBeEnabled();
});
test('all pages are responsive accessible and free of unhandled or console errors', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await local(page);
  const axePath = path.resolve('node_modules/axe-core/axe.min.js');
  for (const route of [
    '/',
    '/food-log',
    '/workouts',
    '/schedule',
    '/meal-plans',
    '/body-stats',
    '/progress',
    '/analytics',
    '/leaderboard',
    '/coach',
    '/settings',
    '/scroll-showcase',
    '/privacy',
    '/celebration',
  ]) {
    await page.goto(route);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByRole('status', { name: 'Loading workspace' })).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      route,
    ).toBe(true);
    await page.addScriptTag({ path: axePath });
    const violations = await page.evaluate(async () => {
      const axe = (
        window as unknown as {
          axe: {
            run: (
              options: unknown,
            ) => Promise<{ violations: { id: string; impact: string; nodes: unknown[] }[] }>;
          };
        }
      ).axe;
      return (
        await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
      ).violations.map((v) => ({ id: v.id, impact: v.impact, count: v.nodes.length }));
    });
    expect(violations, route).toEqual([]);
  }
  expect(errors).toEqual([]);
});
test('expired recovery, custom 404, keyboard menu and AI unavailable states are honest', async ({
  page,
}) => {
  await local(page);
  await page.goto('/auth/reset-password');
  await expect(page.getByText(/reset link is invalid or expired/)).toBeVisible();
  await page.goto('/coach');
  await expect(page.getByRole('button', { name: 'Send question' })).toBeDisabled();
  await page.goto('/missing-page');
  await expect(page.getByRole('heading', { name: 'Let us get you back on track.' })).toBeVisible();
  if (await page.getByRole('button', { name: 'Open navigation' }).isVisible()) {
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
  }
});
test('guest cookie never authorizes private APIs and cross-origin writes are blocked', async ({
  request,
}) => {
  const get = await request.get('/api/workspace', { headers: { cookie: 'guest_mode=true' } });
  expect([401, 503]).toContain(get.status());
  const post = await request.post('/api/chat', {
    headers: { cookie: 'guest_mode=true' },
    data: { messages: [{ role: 'user', content: 'Hello' }] },
  });
  expect([401, 503]).toContain(post.status());
  for (const route of ['/api/community', '/api/ai/workouts']) {
    const r = await request.post(route, {
      headers: { cookie: 'guest_mode=true' },
      data: { operation: 'join', alias: 'Unauthorized' },
    });
    expect([400, 401, 503]).toContain(r.status());
  }
  const csrf = await request.put('/api/workspace', {
    headers: { origin: 'https://evil.invalid' },
    data: {},
  });
  expect(csrf.status()).toBe(403);
  const debug = await request.get('/api/debug-db', { headers: { cookie: 'guest_mode=true' } });
  expect(debug.status()).toBe(404);
});
