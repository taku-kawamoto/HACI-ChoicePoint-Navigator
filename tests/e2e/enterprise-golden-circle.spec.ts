import { expect, test } from '@playwright/test';

for (const [lang, widths] of [['ja', [390, 1440, 320, 768, 1440]], ['en', [1440, 390, 320, 768, 1440]]] as const) {
  test('Golden Circle · ' + lang + ' · comparison board keeps circular layers and readable labels on resize', async ({ page }) => {
    await page.setViewportSize({ width: widths[0], height: 900 });
    await page.goto('/?model=enterprise');
    await page.getByTestId('pb-lang-' + lang).click();
    await page.getByTestId('pb-start-demo').click();
    await page.getByTestId('pb-jump').selectOption('6');
    const figure = page.getByTestId('circle-figure');
    const name = lang === 'ja' ? 'HACIゴールデンサークル' : 'HACI Golden Circle';
    await expect(figure).toHaveAccessibleName(name);
    await expect(figure.getByRole('heading', { name, exact: true })).toBeVisible();
    const rows = figure.locator('.circle-pair');
    await expect(rows).toHaveCount(5);
    const purpose = rows.nth(2).getByTestId('circle-purpose');
    await expect(purpose.locator('strong')).not.toBeEmpty();
    await expect(purpose.locator('span')).toContainText('WHY');
    const diameters: number[] = [];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const workerHalf = figure.getByTestId('circle-half-worker');
      const mobile = await workerHalf.isVisible();
      if (mobile) await workerHalf.click();
      const shapes = await figure.locator('[data-golden-ring]').evaluateAll(nodes => nodes.map(node => {
        const box = node.getBoundingClientRect();
        return {
          name: node.getAttribute('data-golden-ring'), diameter: box.width, height: box.height,
          x: box.x + box.width / 2, y: box.y + box.height / 2, round: getComputedStyle(node).borderRadius,
        };
      }));
      expect(shapes.map(ring => ring.name)).toEqual(['what', 'how', 'why']);
      diameters.push(shapes[0].diameter);
      for (const [i, ring] of shapes.entries()) {
        expect(Math.abs(ring.diameter - ring.height)).toBeLessThan(.1);
        expect(Math.abs(ring.x - shapes[0].x)).toBeLessThan(.1);
        expect(Math.abs(ring.y - shapes[0].y)).toBeLessThan(.1);
        expect(ring.round).toBe('50%');
        expect(ring.diameter).toBeGreaterThan(0);
        if (i > 0) expect(ring.diameter).toBeLessThan(shapes[i - 1].diameter);
      }
      const bounds = (await figure.locator('.golden-backdrop').boundingBox())!;
      expect(shapes[0].x).toBeCloseTo(mobile ? bounds.x + bounds.width - 1 : bounds.x + bounds.width / 2, 0);
      const left = figure.locator('.circle-cell[data-side="worker"]:visible');
      const right = figure.locator('.circle-cell[data-side="organization"]:visible');
      await expect(left).toHaveCount(5);
      await expect(right).toHaveCount(mobile ? 0 : 5);
      if (mobile) {
        await figure.getByTestId('circle-half-worker').press('ArrowRight');
        await expect(right).toHaveCount(5);
        // On the light card both role-specific purpose statements need dark ink.
        await expect(right.nth(2).locator('strong').first()).toHaveCSS('color', 'rgb(45, 33, 61)');
        await expect(left).toHaveCount(0);
        const outer = (await figure.locator('[data-golden-ring="what"]').boundingBox())!;
        expect(outer.x + outer.width / 2).toBeCloseTo(bounds.x + 1, 0);
        await figure.getByTestId('circle-half-organization').press('ArrowLeft');
      }
      const labels = mobile ? left.locator('.circle-mobile-ring') : rows.locator('.circle-axis');
      expect((await labels.allInnerTexts()).map(text => text.replace(/[^A-Z]/g, ''))).toEqual(
        mobile ? ['WHAT', 'HOW', 'WHY', 'HOW', 'WHAT'] : ['WHAT', 'HOW', 'HOW', 'WHAT']
      );
      for (const label of [...await labels.all(), purpose.locator('span')]) {
        await label.evaluate(el => el.scrollIntoView({block: 'center', behavior: 'instant'}));
        const readability = await label.evaluate(el => {
          const text = new Range();
          text.selectNodeContents(el);
          const box = text.getBoundingClientRect();
          const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          return {size: parseFloat(getComputedStyle(el).fontSize), visible: el.contains(hit) || el.closest('button')?.contains(hit)};
        });
        expect(readability.size).toBeGreaterThanOrEqual(16);
        expect(readability.visible).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    }
    expect(new Set(diameters).size).toBeGreaterThan(2);
  });
}
