import { expect, test, type Page } from '@playwright/test';

// Include collapsed option names and accessibility text, not DOM IDs, case keys or fixture values.
async function inspectDayLabels(page: Page, screen: string) {
  const text = await page.evaluate(() => {
    const labels = Array.from(document.querySelectorAll('[aria-label], [title], [placeholder], [alt], select option'), el =>
      [el.getAttribute('aria-label'), el.getAttribute('title'), el.getAttribute('placeholder'), el.getAttribute('alt'), el.tagName === 'OPTION' && el.textContent]
        .filter(Boolean).join(' '),
    );
    return [document.body.innerText, ...labels].join('\n');
  });
  expect(text, screen).not.toMatch(/\bD(?:0|[6-9]|\d{2,})\b/);
  return text;
}

for (const lang of ['ja', 'en'] as const) {
  for (const width of [390, 1440]) {
    test(`All walkthrough and timeline screens use exact Day labels · ${lang} · ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const id = (key: string) => page.getByTestId('pb-' + key);
      await page.goto('/?model=enterprise');
      await expect(page.locator('.pb-track').last().locator('span')).toHaveText(['Day0', 'Day30', 'Day84']);
      await inspectDayLabels(page, 'language');
      await id('lang-' + lang).click();
      await id('journey').locator('summary').click();
      await inspectDayLabels(page, 'introduction');
      await id('tour-start').click();
      for (let scene = 0; scene < 11; scene++) {
        await id('tour-menu').selectOption(String(scene));
        await inspectDayLabels(page, 'tour ' + (scene + 1));
      }
      await id('tour-demo').click();
      await expect(id('jump').locator('option')).toHaveCount(21);
      for (let scene = 0; scene < 21; scene++) {
        await id('jump').selectOption(String(scene));
        await inspectDayLabels(page, 'demo ' + (scene + 1));
      }

      await id('jump').selectOption('15');
      await id('open-r3').click();
      const dayOptions = page.getByTestId('r3-asof');
      const days = ['Day14', 'Day28', 'Day42', 'Day56', 'Day70', 'Day84'];
      for (const [index, day] of days.entries()) {
        const period = index + 1;
        await dayOptions.selectOption(String(period));
        await expect(dayOptions.locator('option:checked')).toContainText(day);
        await expect(id('trend-period-' + period).locator('.pt-day')).toHaveText(day);
        await expect(id('trend-tab-' + period)).toHaveAccessibleName(new RegExp(day));
        await inspectDayLabels(page, 'timeline ' + day);
      }
      await expect(id('trend-d30')).toHaveCount(0);
      await page.getByTestId('r3-role').selectOption('O');
      await expect(id('trend-d30')).toContainText('Day30');
      await id('trend-d30').click();
      await expect(page.getByTestId('r3-checkpoint').getByRole('heading')).toContainText('Day30');
      await page.emulateMedia({media:'print'});
      await inspectDayLabels(page, 'print');
      await page.emulateMedia({media:'screen'});
      await page.getByTestId('r3-close').click();
      await id('switch').click();
      await expect(id('account')).toHaveValue('W');
      await inspectDayLabels(page, 'hands-on');
    });
  }
}
