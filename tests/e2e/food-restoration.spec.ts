import { test, expect } from '@playwright/test';
test('favorites reuse portions and edited consumed plans keep independent meal snapshots', async ({
  page,
}) => {
  await page
    .context()
    .addCookies([{ name: 'guest_mode', value: 'true', domain: '127.0.0.1', path: '/' }]);
  await page.goto('/meal-plans');
  await page.getByLabel('Food name and portion').fill('Original planned meal');
  await page.getByLabel('Calories (kcal)').fill('300');
  await page.getByRole('button', { name: 'Save planned meal', exact: true }).click();
  await page
    .getByRole('button', { name: 'Log planned meal Original planned meal', exact: true })
    .click();
  await expect(page.getByText('Logged to food diary', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: 'Edit planned meal Original planned meal', exact: true })
    .click();
  await page.getByLabel('Food name and portion').fill('Replacement meal');
  await page.getByLabel('Calories (kcal)').fill('450');
  await page.getByRole('button', { name: 'Save planned meal', exact: true }).click();
  await page
    .getByRole('button', { name: 'Log planned meal Replacement meal', exact: true })
    .click();
  await expect(page.getByText('Logged to food diary', { exact: true })).toBeVisible();
  await page.goto('/food-log');
  await expect(page.getByText('Original planned meal', { exact: true })).toBeVisible();
  await expect(page.getByText('Replacement meal', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Favorite Replacement meal', exact: true }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Quick log Replacement meal', exact: true }).click();
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem('fitmind_workspace_v2')!).data,
  );
  expect(
    saved.food.filter((f: { food_name: string }) => f.food_name === 'Original planned meal'),
  ).toHaveLength(1);
  expect(
    saved.food.filter((f: { food_name: string }) => f.food_name === 'Replacement meal'),
  ).toHaveLength(2);
  expect(saved.food.reduce((s: number, f: { cals: number }) => s + f.cals, 0)).toBe(1200);
});
