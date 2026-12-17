import { expect, test, type Locator } from '@playwright/test';

async function checkHeadingRows(headings: Locator, tinted = false) {
  const rows = await headings.evaluateAll(elements => elements.map(el => {
    const bounds = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    // Text/background can differ from adjacent prose and still be hard to read.
    function luminance(rgb: string) {
      const [r, g, b] = rgb.match(/[\d.]+/g)!.map(Number).map(value => {
        const channel = value / 255;
        return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
      });
      return .2126 * r + .7152 * g + .0722 * b;
    }
    const fg = luminance(style.color);
    let backdrop = el;
    while (backdrop.parentElement && getComputedStyle(backdrop).backgroundColor === 'rgba(0, 0, 0, 0)') {
      backdrop = backdrop.parentElement;
    }
    const background = getComputedStyle(backdrop).backgroundColor;
    const bg = luminance(background === 'rgba(0, 0, 0, 0)' ? 'rgb(255,255,255)' : background);
    return {
      text: el.textContent, weight: Number(style.fontWeight), background: style.backgroundColor,
      contrast: (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05),
      fits: el.scrollWidth <= el.clientWidth + 1 && bounds.right <= innerWidth + 1,
    };
  }));
  expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) {
    expect(row.weight).toBeGreaterThanOrEqual(600);
    if (tinted) expect(row.background).not.toMatch(/^(rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\))$/);
    else expect(row.background).toMatch(/^(rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\))$/);
    expect(row.contrast).toBeGreaterThanOrEqual(4.5);
    expect(row.fits, row.text ?? '').toBe(true);
  }
}

for (const lang of ['ja', 'en'] as const) {
  for (const width of [390, 1440]) {
    test(`Review board · prose headings · ${lang} ${width}px`, async ({ page }) => {
      await page.setViewportSize({width, height: 900});
      await page.goto('/?model=enterprise');
      await page.getByTestId('pb-lang-' + lang).click();
      await page.getByTestId('pb-start-demo').click();
      const jump = page.getByTestId('pb-jump');
      await jump.selectOption('4');
      const agenda = page.getByTestId('pb-agenda');
      const categories = agenda.getByRole('heading', { level: 3 });
      await expect(categories).toHaveCount(6);
      await checkHeadingRows(categories, true);
      // Request details inside a definition list keep their own visual hierarchy.
      const entry = agenda.getByRole('listitem').first();
      await expect(entry.locator('strong')).toHaveCSS('color',
        await entry.locator('dd').first().evaluate(el => getComputedStyle(el).color));

      await jump.selectOption('5');
      const columns = page.getByTestId('pb-diff').locator('.pb-panel');
      await expect(columns).toHaveCount(2);
      for (const column of await columns.all()) {
        const headings = column.getByRole('heading', {level: 4});
        await expect(headings).toHaveCount(2);
        await checkHeadingRows(headings);
      }
      await jump.selectOption('7');
      const goals = page.locator('.pb-plan-goal');
      await checkHeadingRows(goals.locator('h3'));

      await jump.selectOption('17');
      const metrics = page.locator('.pb-measures');
      await checkHeadingRows(metrics.locator('h3'));
      await jump.selectOption('20');
      await page.getByTestId('sheet-preview').click();
      const preview = page.getByTestId('sheet-contents');
      await checkHeadingRows(preview.locator('h3'));

      await page.getByTestId('pb-end-home').click();
      for (const action of ['start-hand', 'open-UC-013', 'consult-skip', 'sample', 'confirm']) {
        await page.getByTestId('pb-' + action).click();
      }
      const comparison = page.getByTestId('pb-comparison').locator('article');
      await expect(comparison).toHaveCount(2);
      await checkHeadingRows(comparison.locator('h3'));
    });
  }
}
