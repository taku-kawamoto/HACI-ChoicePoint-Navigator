import { expect, test, type Locator } from '@playwright/test';

async function verifyGuide(scope: Locator) {
  const cues = scope.locator('dl.reading-cues:visible');
  await expect(cues).toHaveCount(1);
  await expect(cues.locator('dt')).toHaveText(['WATCH', 'THINK', 'DO']);
  for (const row of await cues.locator('dd').all()) await expect(row).not.toHaveText('');
}

for (const lang of ['ja', 'en'] as const) {
  for (const width of [390, 1280]) {
    test('Introduction and direct routes · ' + lang + ' · ' + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/?model=enterprise');
      const id = (key: string) => page.getByTestId('pb-' + key);
      const main = page.getByRole('main');
      await verifyGuide(main);
      await expect(main.locator('dd').last()).toContainText('Choose your language');
      await expect(id('lang-en')).toBeVisible();
      await expect(id('lang-ja')).toBeVisible();
      await expect(id('start-play')).toHaveCount(0);
      await id('lang-' + lang).click();
      await verifyGuide(main);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(main.locator('dd').last()).toContainText(lang === 'ja' ? '時系列グラフから見る' : 'straight to the timeline');
      await expect(id('start-play')).toContainText(/140/);
      await expect(main.locator('.ux-shortcuts button').first()).toHaveAttribute('data-testid', 'pb-start-r3');
      await expect(id('start-demo')).toBeVisible();
      await expect(id('start-hand')).toBeVisible();
      await expect(id('tour-start')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);

      await id('start-r3').click();
      await verifyGuide(main);
      const date = page.getByTestId('r3-asof');
      await date.selectOption('2');
      await expect(date).toHaveValue('2');
      await page.getByTestId('r3-close').click();
      await id('tour-start').click();
      await verifyGuide(id('tour'));
      await id('tour-exit').click();
      await id('start-demo').click();
      await verifyGuide(id('screen'));
      await expect(id('demo')).toHaveAttribute('data-status', 'paused');
      await page.getByRole('button', { name: lang === 'ja' ? '入口へ' : 'Home', exact: true }).click();
      await id('start-hand').click();
      await verifyGuide(main);
      await expect(id('account')).toHaveValue('W');
    });
  }
}

for (const lang of ['ja', 'en']) {
  test('Every narrated scene identifies its own visible reading target · ' + lang, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?model=enterprise');
    const id = (key: string) => page.getByTestId('pb-' + key);
    await id('lang-' + lang).click();
    await id('tour-start').click();
    for (let i = 0; i < 11; i++) {
      if (i) await id('tour-menu').selectOption(String(i));
      await verifyGuide(id('tour'));
      await expect(id('tour').locator('.ux-example-row.current').first()).toBeVisible();
    }
    await id('tour-demo').click();
    const count = await id('jump').locator('option').count();
    expect(count).toBe(21);
    for (let n = 0; n < count; n++) {
      await id('jump').selectOption(String(n));
      await verifyGuide(id('screen'));
      await expect(id('screen').locator('[data-reading-target="true"]')).toBeVisible();
    }
    await id('jump').selectOption('15');
    await id('trend-tab-3').click();
    await expect(id('trend-detail')).toHaveAttribute('data-cycle', '3');
    await expect(id('screen').locator('[data-reading-target="true"]')).toHaveAttribute('aria-pressed', 'true');
    await id('open-r3').click();
    await verifyGuide(page.locator('main'));
    await expect(page.getByTestId('r3-asof')).toHaveClass(/r3-date-target/);
  });
}
