import { test, expect, type Page } from '@playwright/test';

test.use({ hasTouch: true, reducedMotion: 'reduce' });

async function enter(page: Page, lang: string, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.clock.install({ time: new Date('2027-01-01T00:00:00Z') });
  await page.goto('/?model=enterprise');
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  const id = (key: string) => page.getByTestId('pb-' + key);
  async function click(...keys: string[]) {
    for (const key of keys) await id(key).click();
  }
  await click('lang-' + lang);
  return { id, click };
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
}
for (const lang of ['ja', 'en']) {
  for (const width of [1280, 390, 320]) {
    test(
      'Enterprise UX · ' + lang + ' ' + width + ' · manual tour first, untouched cases and alias search',
      async ({ page }) => {
        const { id, click } = await enter(page, lang, width, width === 320 ? 568 : 844);
        await click('tour-start');
        await page.clock.runFor(31000);
        await expect(id('tour')).toHaveAttribute('data-scene', '1');
        await expect(id('tour-back')).toBeDisabled();
        for (const [i, subject] of [
          'overview',
          'A',
          'A',
          'A',
          'B',
          'B',
          'C',
          'C',
          'manager',
          'hr',
          'start',
        ].entries()) {
          if (i) await click('tour-next');
          await expect(id('tour')).toHaveAttribute('data-scene', String(i + 1));
          await expect(id('tour')).toHaveAttribute('data-subject', subject);
          await expect(id('tour')).not.toContainText(/PAIR-|UC-\d|undefined|null/);
          await expect(id('account')).toHaveCount(0);
          await expect(id('tour-back')).toBeInViewport({ ratio: 0.95 });
          if (i === 7) await expect(id('tour-review')).toContainText(/2 \/ 4\s+50%/);
          if (subject === 'hr') {
            await expect(id('tour-aggregate')).toContainText('2027 Q1');
            await expect(id('tour-aggregate')).not.toContainText(/D(?:ay)?(?:42|56)|[ABC]さん|Person [ABC]/);
          }
          await fits(page);
          if (width > 320) expect(await page.evaluate(() => scrollY)).toBe(0);
        }
        await click('tour-replay');
        await expect(id('tour')).toHaveAttribute('data-status', 'paused');
        await id('tour-menu').selectOption('10');
        await click('tour-hand');
        const cases = page.locator('.pb-list-row');
        await expect(cases).toHaveCount(10);
        for (const [i, key] of ['UC-007', 'UC-035', 'UC-013'].entries()) {
          await expect(cases.nth(i)).toHaveAttribute('data-testid', 'pb-open-' + key);
          await expect(cases.nth(i)).toContainText(['A', 'B', 'C'][i] + (lang === 'ja' ? 'さん' : ''));
        }
        await page.getByRole('searchbox').fill('ＰＡＩＲ－００２');
        await expect(cases).toHaveCount(1);
        await click('open-UC-013', 'consult-skip');
        await expect(id('original')).toHaveValue('');
        await id('account').selectOption('O');
        await expect(id('empty')).toBeVisible();
      },
    );

    test(
      'Enterprise UX · ' + lang + ' ' + width + ' · explicit locate, chart, provision, table and history',
      async ({ page }) => {
        const { id, click } = await enter(page, lang, width, 844);
        await click('tour-start');
        await id('tour-menu').selectOption('10');
        await click('tour-demo');
        await id('jump').selectOption('3');
        await expect(id('demo')).toHaveAttribute('data-status', 'paused');
        const before = await page.evaluate(() => scrollY);
        await page.clock.runFor(11000);
        expect(await page.evaluate(() => scrollY)).toBe(before);
        await click('locate');
        const why = page.getByTestId('circle-detail-03-worker');
        await expect(why).toBeFocused();
        await expect(why).toBeInViewport({ ratio: 0.99 });
        const bounds = await id('playback-dock').boundingBox();
        const target = await why.boundingBox();
        expect(target!.y).toBeGreaterThanOrEqual(0);
        expect(target!.y + target!.height).toBeLessThanOrEqual(bounds!.y + 1);
        await id('jump').selectOption('15');
        await expect(id('trend')).toBeVisible();
        await click('trend-period-3');
        await expect(id('trend-detail')).toHaveAttribute('data-cycle', '3');
        await expect(id('trend-detail')).toContainText('Day42');
        await expect(id('trend-score')).toContainText(/2\/4(回| times) · 50%/);
        await expect(id('trend-score')).toContainText(/(次の目標|Next target)\s*3(回| times)/);
        await expect(id('period-3')).toHaveAttribute('aria-pressed', 'true');
        await expect(id('trend-reframe')).toHaveCount(0);
        await id('trend-period-3').press('ArrowRight');
        await expect(id('trend-period-4')).toBeFocused();
        await expect(id('trend-provision')).toContainText('Day56');
        if (width < 500) await click('trend-workplace');
        await id('trend-resource').selectOption('cover');
        await click('trend-resource-period-3');
        await expect(id('trend-provision')).toContainText('Day42');
        await click('period-2');
        await expect(id('trend-detail')).toHaveAttribute('data-cycle', '2');
        await expect(id('trend-resource-period-2')).toHaveAttribute('aria-pressed', 'true');
        await click('trend-next');
        await expect(id('trend-detail')).toHaveAttribute('data-cycle', '3');
        await fits(page);
        await id('jump').selectOption('17');
        await expect(id('trend')).toHaveCount(0);
        await expect(id('hr')).toBeVisible();
        await click('switch', 'open-UC-013', 'consult-skip');
        await expect(id('original')).toHaveValue('');
      },
    );
  }
  test('Enterprise UX · ' + lang + ' · keyboard, opt-in timer, interruption, replay and exit', async ({ page }) => {
    const { id, click } = await enter(page, lang, 390, 844);
    await click('tour-start');
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft']) await page.keyboard.press(key);
    await expect(id('tour')).toHaveAttribute('data-scene', '3');
    await page.keyboard.press('Home');
    await expect(id('tour')).toHaveAttribute('data-scene', '1');
    await id('tour-speed').selectOption('7000');
    await click('tour-play');
    await page.clock.runFor(7100);
    await expect(id('tour')).toHaveAttribute('data-scene', '2');
    await page.keyboard.press('Escape');
    await page.clock.runFor(15000);
    await expect(id('tour')).toHaveAttribute('data-scene', '2');
    await click('tour-play');
    for (let scene = 3; scene <= 11; scene++) {
      await page.clock.runFor(7100);
      await expect(id('tour')).toHaveAttribute('data-scene', String(scene));
    }
    await expect(id('tour')).toHaveAttribute('data-status', 'completed');
    await click('tour-back', 'tour-next', 'tour-replay', 'tour-exit', 'start-demo', 'pause');
    await page.mouse.wheel(0, 200);
    await expect(id('demo')).toHaveAttribute('data-status', 'paused');
    await page.clock.runFor(8000);
    await expect(id('demo')).toHaveAttribute('data-stage', 'board');
  });
}

for (const lang of ['ja', 'en']) {
  test('Enterprise UX · ' + lang + ' · 200% CSS zoom leaves chart controls operable at 390px', async ({ page }) => {
    const { id, click } = await enter(page, lang, 390, 844);
    await page.evaluate(() => {
      document.documentElement.style.zoom = '2';
    });
    await click('tour-start', 'tour-next');
    await fits(page);
    await id('tour-menu').selectOption('10');
    await click('tour-demo');
    await id('jump').selectOption('15');
    await click('trend-period-3');
    await expect(id('trend-detail')).toHaveAttribute('data-cycle', '3');
    await click('trend-workplace', 'trend-resource-period-2');
    await expect(id('trend-detail')).toHaveAttribute('data-cycle', '2');
    await fits(page);
  });
}
