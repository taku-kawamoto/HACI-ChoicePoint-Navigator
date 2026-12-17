import { expect, test } from '@playwright/test';

for (const lang of ['ja', 'en']) {
  test('R3 · ' + lang + ' · source selection, date scope, withdrawal and return', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?model=enterprise');
    await page.getByTestId('pb-lang-' + lang).click();
    await page.getByTestId('pb-start-r3').click();
    await expect(page.getByTestId('r3-projection')).toBeVisible();
    await page.getByTestId('r3-close').click();
    await page.getByTestId('pb-start-demo').click();
    await page.getByTestId('pb-jump').selectOption('15');
    await page.getByTestId('pb-open-r3').click();
    await expect(page.getByTestId('r3-projection')).toContainText('50%');
    await expect(page.getByTestId('pb-trend-period-4')).toHaveCount(0);
    await page.getByTestId('r3-asof').selectOption('4');
    await expect(page.getByTestId('r3-checkpoint')).toHaveCount(0);
    await page.getByTestId('r3-role').selectOption('O');
    await page.getByTestId('pb-trend-d30').click();
    await expect(page.locator('#pb-day30-detail')).toBeFocused();
    await expect(page.getByTestId('r3-checkpoint')).toContainText('18');
    const provision = page.getByTestId('pb-trend-provision');
    await expect(provision).toContainText('2/3');
    await expect(provision).toContainText('3/3');
    await page.getByTestId('r3-role').selectOption('W');
    await page.getByTestId('r3-revoke').check();
    await page.getByTestId('r3-role').selectOption('O');
    await expect(provision).not.toContainText('2/3');
    await expect(provision).toContainText('3/3');
    await expect(page.getByTestId('r3-revoke')).toHaveCount(0);
    const table = page.getByTestId('pb-trend-table');
    const workerColumn = lang === 'ja' ? '本人から見た支援の状況' : "Employee's shared observation of support";
    await page.emulateMedia({ media: 'print' });
    await expect(table).toBeVisible();
    await expect(table).not.toContainText(workerColumn);
    await expect(provision.locator('[data-mark="W"]')).toHaveCount(0);
    await expect(provision).not.toContainText('2/3');
    await expect(provision).toContainText('3/3');
    await expect(page.locator('body')).not.toContainText(/R3-OBS|R3-GRANT|source_basis|valid_until/);
    await page.emulateMedia({ media: 'screen' });
    await page.getByTestId('r3-close').click();
    await expect(page.getByTestId('pb-demo')).toHaveAttribute('data-stage', 'timeline');
    await expect(page.getByTestId('pb-demo')).toHaveAttribute('data-status', 'paused');
    await page.getByTestId('pb-switch').click();
    await expect(page.getByTestId('pb-open-r3')).toHaveCount(0);
  });
}
