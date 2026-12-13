import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';
async function local(page: Page) {
  await page
    .context()
    .addCookies([{ name: 'guest_mode', value: 'true', domain: '127.0.0.1', path: '/' }]);
  await page.goto('/');
  await expect(page.getByText('Local mode: records stay')).toBeVisible();
}
test('reference hero scrubs with scrolling and its controls tour and workspace handoff work', async ({
  page,
}) => {
  await local(page);
  const heading = page.getByRole('heading', {
    name: 'Close the gap linking intention and action',
    exact: true,
  });
  await expect(heading).toBeInViewport();
  await expect(page.locator('h1')).toHaveCount(1);
  // Scope to the mounted page, excluding temporary hidden streaming fragments.
  const video = page.locator('main .reference-hero video');
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).readyState))
    .toBeGreaterThanOrEqual(2);
  expect(
    await video.evaluate((v) => ({
      loop: (v as HTMLVideoElement).loop,
      autoplay: (v as HTMLVideoElement).autoplay,
      paused: (v as HTMLVideoElement).paused,
    })),
  ).toEqual({ loop: false, autoplay: false, paused: true });
  await video.evaluate((v) =>
    v.querySelector('source')!.dispatchEvent(new Event('error', { bubbles: true })),
  );
  await expect(
    page.getByRole('button', { name: 'Pause scroll animation', exact: true }),
  ).toBeVisible();
  const scene = page.locator('main .reference-hero-track');
  async function scrollToProgress(progress: number) {
    await scene.evaluate((node, fraction) => {
      const stage = node.querySelector<HTMLElement>('.reference-hero')!;
      const start = node.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: start + (node.clientHeight - stage.clientHeight) * fraction,
        behavior: 'instant',
      });
    }, progress);
  }
  const duration = await video.evaluate((v) => (v as HTMLVideoElement).duration - 1 / 30);
  await scrollToProgress(0.5);
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).currentTime))
    .toBeCloseTo(duration * 0.5, 1);
  expect(
    await page.locator('main .reference-hero').evaluate((v) => v.getBoundingClientRect().top),
  ).toBeCloseTo(0, 0);
  await scrollToProgress(0.25);
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).currentTime))
    .toBeCloseTo(duration * 0.25, 1);
  await expect.poll(() => video.evaluate((v) => (v as HTMLVideoElement).seeking)).toBe(false);
  const stillFrame = await video.evaluate((v) => (v as HTMLVideoElement).currentTime);
  // Deliberately observe idle time: the video must never advance independently.
  await page.waitForTimeout(250);
  expect(
    await video.evaluate((v) => {
      const error = (v as HTMLVideoElement).error;
      return error ? { code: error.code, message: error.message } : null;
    }),
  ).toBeNull();
  expect(await video.evaluate((v) => (v as HTMLVideoElement).currentTime)).toBe(stillFrame);
  await page.getByRole('button', { name: 'Pause scroll animation', exact: true }).click();
  await scrollToProgress(0.7);
  await expect(
    page.getByRole('button', { name: 'Enable scroll animation', exact: true }),
  ).toBeVisible();
  expect(await video.evaluate((v) => (v as HTMLVideoElement).currentTime)).toBe(stillFrame);
  await page.getByRole('button', { name: 'Enable scroll animation', exact: true }).click();
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).currentTime))
    .toBeCloseTo(duration * 0.7, 1);
  const mobile = page.viewportSize()!.width <= 640;
  expect(await video.evaluate((v) => (v as HTMLVideoElement).currentSrc)).toContain(
    mobile ? 'reference-scroll-mobile.mp4' : 'reference-scroll.mp4',
  );
  await page.getByRole('button', { name: 'Know More.', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('heading', { name: 'A little structure. A lot of possibility.' }),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Next step', exact: true }).click();
  await expect(
    dialog.getByRole('heading', { name: 'Give your week a little shape.' }),
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Next step', exact: true }).click();
  await dialog.getByRole('button', { name: 'Open my day', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /Let's build consistency/ })).toBeInViewport();
  await expect.poll(() => video.evaluate((v) => (v as HTMLVideoElement).paused)).toBe(true);
  expect(await page.evaluate(() => localStorage.getItem('fitmind_workspace_v2'))).toBeNull();
});
test('reference navigation exposes every page traps focus and restores page scrolling', async ({
  page,
}) => {
  await local(page);
  const trigger = page.getByRole('button', { name: 'Open navigation', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Explore FitMind' });
  await expect(dialog).toBeVisible();
  for (const name of [
    'Dashboard',
    'Workouts',
    'Schedule',
    'Food log',
    'Meal plans',
    'Body stats',
    'Progress',
    'Analytics',
    'Leaderboard',
    'AI coach',
    'Motion lab',
    'Settings',
  ])
    await expect(dialog.getByRole('link', { name, exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
  await trigger.click();
  await dialog.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page).toHaveURL(/settings/);
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
});
test('reference account links select the correct auth form and preserve local entry', async ({
  page,
}) => {
  await page.goto('/login?mode=signup');
  await expect(
    page.getByRole('heading', { name: 'Create your account', exact: true }),
  ).toBeVisible();
  async function enter() {
    const direct = page
      .getByRole('banner')
      .getByRole('link', { name: 'Enter', exact: true })
      .filter({ visible: true });
    if (await direct.count()) {
      await direct.click();
    } else {
      await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
      await page.getByRole('dialog').getByRole('link', { name: 'Enter', exact: true }).click();
    }
    await expect(page.getByRole('heading', { name: 'Welcome back', exact: true })).toBeVisible();
  }
  await enter();
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Create your account', exact: true }),
  ).toBeVisible();
  await enter();
  await page.getByRole('button', { name: 'Forgot password?', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Reset your password', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Continue in local mode', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Close the gap linking intention and action', exact: true }),
  ).toBeVisible();
});
test('public local assets reduced motion and media failure retain an accessible usable page', async ({
  page,
  request,
}) => {
  for (const url of [
    '/media/reference-scroll-mobile.mp4',
    '/fonts/neue-haas-text.woff2',
    '/media/reference-poster.jpg',
  ]) {
    const r = await request.get(url, { headers: { Range: 'bytes=0-255' } });
    expect([200, 206]).toContain(r.status());
    expect(r.headers()['content-type']).not.toContain('text/html');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await local(page);
  await expect(
    page.getByRole('button', { name: 'Enable scroll animation', exact: true }),
  ).toBeVisible();
  expect(
    await page
      .locator('main .reference-hero video')
      .evaluate((v) => (v as HTMLVideoElement).paused),
  ).toBe(true);
  await page.evaluate(() => window.scrollTo({ top: innerHeight * 0.5, behavior: 'instant' }));
  expect(
    await page
      .locator('main .reference-hero video')
      .evaluate((v) => (v as HTMLVideoElement).currentTime),
  ).toBe(0);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/media/*.mp4', (route) => route.abort());
  await page.goto('/login');
  await expect(
    page.getByRole('button', { name: 'Continue in local mode', exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => {
    const axe = (
      window as unknown as {
        axe: {
          run: (o: unknown) => Promise<{ violations: { id: string; nodes: { html: string }[] }[] }>;
        };
      }
    ).axe;
    return (
      await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
    ).violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) }));
  });
  expect(violations).toEqual([]);
  expect(errors).toEqual([]);
});

test('the supplied hero is a public landing page while private routes and APIs stay protected', async ({
  page,
  request,
}) => {
  const landing = await request.get('/');
  expect(landing.status()).toBe(200);
  expect(new URL(landing.url()).pathname).toBe('/');
  const privatePage = await request.get('/workouts');
  expect(new URL(privatePage.url()).pathname).toBe('/login');
  const api = await request.get('/api/workspace');
  expect([401, 503]).toContain(api.status());
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Close the gap linking intention and action', exact: true }),
  ).toBeInViewport();
  await expect(page.getByText('Calories logged today', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Try it Live', exact: true }).click();
  await expect(page.getByText('Local mode: records stay')).toBeVisible();
  expect((await page.context().cookies()).find((c) => c.name === 'guest_mode')?.value).toBe('true');
});
