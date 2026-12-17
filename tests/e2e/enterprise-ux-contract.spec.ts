import { expect, test } from '@playwright/test';

test.use({ hasTouch: true, reducedMotion: 'reduce' });

for (const lang of ['ja', 'en'] as const) {
  test('UX-AT03/04 · ' + lang + ' · missing 03 stops and can be retried', async ({ page }) => {
    await page.clock.install();
    await page.goto('/?model=enterprise');
    const id = (n: string) => page.getByTestId('pb-' + n);
    await id('lang-' + lang).click();
    await id('start-demo').click();
    await expect(id('demo')).toHaveAttribute('data-status', 'paused');
    await page.clock.fastForward(16000);
    await expect(id('demo')).toHaveAttribute('data-stage', 'board');
    await id('jump').selectOption('3');
    const override = await page.addStyleTag({ content: '.circle-pair[data-number="03"] { display: none !important; }' });
    await id('locate').click();
    await expect(id('missing-target')).toBeVisible();
    await id('pause').click();
    await page.clock.fastForward(16000);
    await expect(id('demo')).toHaveAttribute('data-status', 'paused');
    await expect(id('demo')).toHaveAttribute('data-stage', 'circle');
    await override.evaluate(node => node.parentNode?.removeChild(node));
    await id('locate').click();
    await expect(id('missing-target')).toHaveCount(0);
    await expect(page.locator(':focus')).toHaveAttribute('data-testid', 'circle-detail-03-worker');
  });

  test('UX-AT12/13 · ' + lang + ' · period tab, day-30 marker, table stay synchronized', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 768 });
    await page.goto('/?model=enterprise');
    const id = (n: string) => page.getByTestId('pb-' + n);
    await id('lang-' + lang).tap();
    await id('start-demo').tap();
    await id('jump').selectOption('15');
    await id('trend-tab-4').press('Enter');
    await expect(id('trend-detail')).toHaveAttribute('data-cycle', '4');
    await expect(id('trend-period-4')).toHaveAttribute('aria-pressed', 'true');
    await id('trend-d30').tap();
    await expect(id('d30')).toBeFocused();
    await expect(id('trend-detail')).toHaveAttribute('data-cycle', '4');
    await expect(page.getByTestId(/^pb-trend-tab-\d+$/)).toHaveCount(6);
    await id('trend-tab-3').tap();
    await expect(id('trend-score')).toContainText('50%');
  });
}

for (const lang of ['ja', 'en'] as const) {
  for (const [width, height] of [[1280, 960], [390, 844], [320, 768]]) {
    test('UX-AT17 · ' + lang + ' ' + width + '×' + height + ' · 200% chapters and timeline', async ({page}) => {
      await page.setViewportSize({width, height});
      await page.goto('/?model=enterprise');
      await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
      const id = (name: string) => page.getByTestId('pb-' + name);
      const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
      await id('lang-' + lang).tap();
      await id('tour-start').tap();
      for (let i = 0; i < 11; i++) {
        if (i) await id('tour-next').press('Enter');
        await expect(id('tour')).toHaveAttribute('data-scene', String(i + 1));
        await fits();
      }
      await id('tour-demo').tap();
      await id('jump').selectOption('15');
      await id('trend-tab-3').press('Space');
      await expect(id('trend-detail')).toHaveAttribute('data-cycle', '3');
      await id('period-4').tap();
      await expect(id('trend-tab-4')).toHaveAttribute('aria-pressed', 'true');
      await fits();
      expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    });
  }
}

test('UX-AT17 · desktop exit keeps the pager separate when wider fonts wrap', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 844});
  await page.goto('/?model=enterprise');
  const id = (name: string) => page.getByTestId('pb-' + name);
  await id('lang-en').click();
  await id('tour-start').click();
  // Linux and macOS ship different default fonts. Force taller lines so the check
  // also exercises the overflow path on hosts where the normal exit scene fits.
  await page.addStyleTag({content: '.ux-example-row strong {font: 22px/1.8 monospace} .ux-hint {font-size:19px}'});
  await id('tour-menu').selectOption('10');
  await expect(id('tour-back')).toBeInViewport({ratio: 0.95});
  const scene = page.locator('[data-playback-scroll]');
  const pager = id('playback-dock');
  const [panel, controls] = await Promise.all([scene.boundingBox(), pager.boundingBox()]);
  expect(panel!.y + panel!.height).toBeLessThanOrEqual(controls!.y + 1);
  await id('tour-demo').focus();
  await expect(id('tour-demo')).toBeInViewport({ratio: 0.95});
  await expect(id('tour-back')).toBeInViewport({ratio: 0.95});
  await id('tour-replay').click();
  expect(await scene.evaluate(el => el.scrollTop)).toBe(0);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});
