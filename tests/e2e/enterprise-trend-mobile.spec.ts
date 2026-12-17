import { expect, test } from '@playwright/test';

test.use({ hasTouch: true, reducedMotion: 'reduce' });

for (const lang of ['ja', 'en'] as const) {
  for (const width of [320, 390]) {
    test(`R3 period records · ${lang} · ${width}px at 100% and 200%`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/?model=enterprise');
      const id = (key: string) => page.getByTestId(key);
      await id('pb-lang-' + lang).click();
      await id('pb-start-r3').click();
      await expect(id('r3-asof')).toHaveValue('3');
      await id('r3-asof').selectOption('6');

      const title = page.getByRole('heading', { name: lang === 'ja' ? /周期別の記録/ : /Period records/ });
      const table = page.getByRole('table', { name: lang === 'ja' ? /周期別の記録/ : /Period records/ });
      const scroller = page.getByRole('region', { name: lang === 'ja' ? /周期別の記録/ : /Period records/ });
      await expect(table.locator('tbody tr')).toHaveCount(6);
      await expect(id('pb-trend-period-6')).toHaveAccessibleName(/Day84/);

      for (const zoom of [1, 2]) {
        await page.evaluate(value => { document.documentElement.style.zoom = String(value); }, zoom);
        const box = await title.evaluate(el => {
          const bounds = el.getBoundingClientRect();
          const available = el.parentElement!.getBoundingClientRect().width;
          return { width: bounds.width, height: bounds.height, available, line: parseFloat(getComputedStyle(el).lineHeight) };
        });
        // IMG_7348 previously wrapped into a 14.8px column in a 326px panel.
        expect(box.width).toBeGreaterThanOrEqual(box.available * .95);
        expect(box.height).toBeLessThan(box.line * zoom * (zoom === 1 ? 3 : 6));
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
        // The records themselves scroll horizontally, with all six row headers retained.
        await scroller.evaluate(el => { el.scrollLeft = el.scrollWidth; });
        expect(await scroller.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
        await scroller.evaluate(el => { el.scrollLeft = 0; });
        await id('pb-period-1').click();
        await expect(id('pb-trend-tab-1')).toHaveAttribute('aria-pressed', 'true');
        await id('pb-trend-tab-6').click();
        await expect(id('pb-trend-detail')).toHaveAttribute('data-cycle', '6');
        await expect(id('pb-period-6')).toHaveAttribute('aria-pressed', 'true');
      }
    });
  }
}
