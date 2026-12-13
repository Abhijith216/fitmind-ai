import { test, expect, type Page } from '@playwright/test';
import { localDate, offsetDate } from '../../lib/domain';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
async function local(page: Page) {
  await page
    .context()
    .addCookies([{ name: 'guest_mode', value: 'true', domain: '127.0.0.1', path: '/' }]);
  await page.goto('/');
  await expect(page.getByText('Local mode: records stay')).toBeVisible();
}
async function stored(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('fitmind_workspace_v2') || '{}').data);
}
test('missions check-ins quick logging and guided profile persist', async ({ page }) => {
  await local(page);
  await page.getByLabel('New mission').fill('Prepare my training bag');
  await page.getByRole('button', { name: 'Add mission', exact: true }).click();
  await page
    .getByRole('button', { name: 'Toggle mission Prepare my training bag', exact: true })
    .click();
  await page.getByLabel('Sleep last night (hours)').fill('7.5');
  await page.getByLabel('Steps today (optional)').fill('4200');
  await page.getByRole('button', { name: 'Save check-in', exact: true }).click();
  await expect(page.getByText('Check-in saved.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Quick log weight', exact: true }).click();
  await page.getByLabel('Quick weight (kg)').fill('72.5');
  await page.getByRole('button', { name: 'Save quick weight' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel('Sleep last night (hours)')).toHaveValue('7.5');
  const d = await stored(page);
  expect(d.tasks[0].completed).toBe(true);
  expect(d.body[0].weight).toBe(72.5);
  await page
    .getByRole('button', { name: 'Guided profile setup', exact: true })
    .filter({ visible: true })
    .first()
    .click();
  await page.getByLabel('Your display name').fill('Restoration Athlete');
  await page.getByLabel('Preferred training split').selectOption('Push / pull / legs');
  await page.getByRole('button', { name: 'Save my setup' }).click();
  await expect(page.getByText('Profile setup saved.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await page.reload();
  expect((await stored(page)).profile.workout_split).toBe('Push / pull / legs');
});
test('routine customization planned sets technique and rest state survive refresh', async ({
  page,
}) => {
  await local(page);
  await page.goto('/workouts');
  await page.getByRole('button', { name: 'bodyweight', exact: true }).click();
  await page.getByRole('button', { name: 'Build routine', exact: true }).click();
  await page.getByLabel('Routine title').fill('My bodyweight circuit');
  await page.getByRole('button', { name: 'Save routine', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'My bodyweight circuit' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Saved routines', exact: true }).click();
  await page.getByRole('button', { name: 'Use routine', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your session roadmap' })).toBeVisible();
  await page.getByRole('button', { name: 'Technique', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'How to move' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByText('Record Push-Up', { exact: true }).click();
  await page.getByLabel('Push-Up repetitions or seconds').fill('12');
  await page.getByRole('button', { name: 'Save planned set' }).first().click();
  await expect(page.getByRole('timer')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('timer')).toBeVisible();
  expect((await stored(page)).workouts[0].sets[0].reps).toBe(12);
  await page.getByRole('button', { name: 'Skip rest', exact: true }).click();
  await expect(page.getByRole('timer')).toHaveCount(0);
  await page.getByRole('button', { name: 'Finish workout', exact: true }).click();
  await expect(page).toHaveURL(/celebration/);
  await expect(page.getByRole('heading', { name: 'Achievements', exact: true })).toBeVisible();
});
test('recipe servings weekly fill groceries and prep checklists are real and persistent', async ({
  page,
}) => {
  await local(page);
  await page.goto('/meal-plans');
  await page.getByRole('button', { name: 'Recipes', exact: true }).click();
  await page.getByLabel('Search recipes').fill('overnight');
  await page.getByRole('button', { name: 'View recipe & plan', exact: true }).click();
  await page.getByLabel('Recipe servings').fill('2');
  await page.getByRole('button', { name: 'Add recipe to plan', exact: true }).click();
  await expect(page.getByText('Recipe saved to your meal plan.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Groceries', exact: true }).click();
  const oats = page.locator('.grocery-row').filter({ hasText: 'Rolled oats' });
  await expect(oats).toContainText('120 g');
  await oats.getByRole('checkbox').check();
  await page.reload();
  await page.getByRole('button', { name: 'Groceries', exact: true }).click();
  await expect(
    page.locator('.grocery-row').filter({ hasText: 'Rolled oats' }).getByRole('checkbox'),
  ).toBeChecked();
  await page.getByRole('button', { name: 'Meal prep', exact: true }).click();
  await page.getByLabel('Meal prep task').fill('Prepare tomorrow oats');
  await page.getByRole('button', { name: 'Add prep task', exact: true }).click();
  await page
    .getByRole('button', { name: 'Toggle prep task Prepare tomorrow oats', exact: true })
    .click();
  await page.getByRole('button', { name: 'Weekly planner', exact: true }).click();
  await page.getByRole('button', { name: 'Fill empty week slots', exact: true }).click();
  await expect(page.getByText(/Available empty meal slots filled/)).toBeVisible();
  const before = (await stored(page)).plans.length;
  await page.getByRole('button', { name: 'Fill empty week slots', exact: true }).click();
  expect((await stored(page)).plans.length).toBe(before);
  expect((await stored(page)).prep_tasks[0].completed).toBe(true);
});
test('calendar month keyboard rescheduling and timed ICS export keep session details', async ({
  page,
}) => {
  await local(page);
  await page.goto('/schedule');
  await page.getByLabel('Session name').fill('Calendar circuit');
  await page.getByLabel('Start time (optional)').fill('18:30');
  await page.getByLabel('Duration (minutes, optional)').fill('45');
  await page.getByRole('button', { name: 'Save session', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Calendar circuit', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Month', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Calendar session Calendar circuit on ' + localDate(),
      exact: true,
    })
    .click();
  await page.getByLabel('Move calendar session to').fill(offsetDate(2));
  await page.getByRole('button', { name: 'Move session', exact: true }).click();
  await page.reload();
  expect((await stored(page)).schedule[0].scheduled_date).toBe(offsetDate(2));
  expect((await stored(page)).schedule[0].start_time).toBe('18:30');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export calendar', exact: true }).click();
  const file = await downloaded;
  const text = await readFile((await file.path())!, 'utf8');
  expect(text).toContain('T183000');
  expect(text).toContain('DURATION:PT45M');
});
test('measurement CSV rejects invalid rows and keeps expanded dimensions on import export', async ({
  page,
}) => {
  await local(page);
  await page.goto('/body-stats');
  const file = page.getByLabel('Measurement CSV file');
  await file.setInputFiles({
    name: 'invalid.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('Date,Weight kg\n' + localDate() + ',-3'),
  });
  await page.getByRole('button', { name: 'Import CSV measurements', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'CSV row' })).toBeVisible();
  expect(await stored(page)).toBeUndefined();
  await file.setInputFiles({
    name: 'body.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'Date,Weight kg,Waist cm,Body fat percent,HRV ms\n' + localDate() + ',74,81,18,55',
    ),
  });
  await page.getByRole('button', { name: 'Import CSV measurements', exact: true }).click();
  await expect(page.getByText('Measurements imported.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Side', exact: true }).click();
  await expect(
    page.getByRole('img', { name: 'Side body measurement reference diagram' }),
  ).toBeVisible();
  await page.goto('/progress');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export measurements', exact: true }).click();
  const contents = await readFile((await (await download).path())!, 'utf8');
  expect(contents).toContain('Waist cm');
  expect(contents).toContain('81');
  expect((await stored(page)).body[0].waist).toBe(81);
});
test('goals coach notes and private weekly challenges persist without fake community members', async ({
  page,
}) => {
  await local(page);
  await page.goto('/progress');
  await page.getByRole('button', { name: 'Create goal', exact: true }).click();
  await page.getByLabel('Goal name').fill('Three good sessions');
  await page.getByLabel('Goal target').fill('3');
  await page.getByRole('button', { name: 'Save goal', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Three good sessions' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Three good sessions' })).toBeVisible();
  await page.goto('/progress');
  await page.getByRole('button', { name: 'Edit goal Three good sessions', exact: true }).click();
  await page.getByLabel('Goal target').fill('4');
  await page.getByRole('button', { name: 'Save goal', exact: true }).click();
  await page.reload();
  expect((await stored(page)).goals[0].target).toBe(4);
  await page.goto('/coach');
  await page.getByRole('button', { name: 'Memory & notes', exact: true }).click();
  await page.getByLabel('Note title').fill('Next training block');
  await page.getByLabel('Coaching note').fill('Keep the first week easy.');
  await page.getByRole('button', { name: 'Save coaching note', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Next training block' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Memory & notes', exact: true }).click();
  await expect(page.getByText('Keep the first week easy.', { exact: true })).toBeVisible();
  await page.goto('/leaderboard');
  await expect(page.getByText(/Local records stay on this browser/)).toBeVisible();
  await page.getByRole('button', { name: 'Weekly challenges', exact: true }).click();
  await page.getByRole('button', { name: 'Join weekly challenge', exact: true }).first().click();
  await page.reload();
  await page.getByRole('button', { name: 'Weekly challenges', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Leave weekly challenge', exact: true }),
  ).toBeVisible();
});
test('restored tabs dialogs charts and motion remain accessible and responsive', async ({
  page,
}) => {
  await local(page);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const axePath = path.resolve('node_modules/axe-core/axe.min.js');
  async function audit() {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await page.addScriptTag({ path: axePath });
    const violations = await page.evaluate(async () => {
      const axe = (
        window as unknown as {
          axe: {
            run: (
              o: unknown,
            ) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }>;
          };
        }
      ).axe;
      return (
        await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
      ).violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) }));
    });
    expect(violations).toEqual([]);
  }
  await page.goto('/meal-plans');
  for (const tab of ['Recipes', 'Groceries', 'Meal prep', 'Nutrition insights']) {
    await page.getByRole('button', { name: tab, exact: true }).click();
    await audit();
  }
  await page.goto('/workouts');
  await page.getByRole('button', { name: 'Exercise library', exact: true }).click();
  await audit();
  await page.getByRole('button', { name: 'View technique', exact: true }).first().click();
  await audit();
  await page.keyboard.press('Escape');
  await page.goto('/analytics');
  for (const tab of ['Correlations', 'What-if', 'Weekly report']) {
    await page.getByRole('button', { name: tab, exact: true }).click();
    await audit();
  }
  await page.goto('/scroll-showcase');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByRole('heading', { name: 'Find your rhythm.', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Change motion sculpture shape' }).click();
  await expect(page.locator('.motion-sculpture')).toHaveClass(/shape-1/);
  expect(
    await page
      .locator('.motion-sculpture span')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe('none');
  await audit();
  expect(errors).toEqual([]);
});
