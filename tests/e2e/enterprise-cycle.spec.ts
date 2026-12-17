import { test, expect, type Page } from '@playwright/test';

async function openJointPlan(page: Page) {
  const control = (key: string) => page.getByTestId('pb-' + key);
  const press = async (...steps: string[]) => {
    for (const key of steps) await control(key).click();
  };
  await page.goto('/?model=enterprise');
  await press('lang-en', 'start-hand', 'open-UC-013', 'consult-skip', 'sample', 'confirm', 'choice-request', 'grant');
  await control('account').selectOption('O');
  await press('sample', 'confirm', 'offer-sample', 'freeze');
  await control('account').selectOption('W');
  await control('view').selectOption('agenda');
  await press('discuss', 'record', 'purpose');
  await control('account').selectOption('O');
  await control('view').selectOption('diff');
  await press('purpose', 'approve');
  await control('account').selectOption('W');
  await control('view').selectOption('diff');
  await press('approve');
}

test('PB-AT04–07/12 · human approvals, two accounts, D30, withdrawal and a smaller draft', async ({ page }) => {
  test.setTimeout(80_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openJointPlan(page);
  const field = (key: string) => page.getByTestId('pb-' + key);
  const view = (key: string) => field('view').selectOption(key);
  const actor = (role: 'W' | 'O') => field('account').selectOption(role);
  const secret = 'PRIVATE correction 4715';
  const reason = 'Fewer opportunities this week';

  async function checkWorkplaceTrend(shared: boolean) {
    await expect(field('account')).toHaveValue('O');
    await expect(field('view')).toHaveValue('timeline');
    await field('trend-workplace').click();
    const point = field('trend-resource-period-1');
    await expect(point).toHaveAccessibleName(/Week 2 \(Day14\)/);
    await expect(field('trend-tab-1')).toHaveText('Day14');
    const pairing = field('trend-provision');
    const table = field('trend-table');
    await point.click();
    await expect(point).toHaveAccessibleName(/Workplace provision report 3\/4 times · 75%/);
    if (shared) await expect(point).toHaveAccessibleName(/Employee's shared observation of support 2\/4 times · 50%/);
    else {
      await expect(point).not.toHaveAccessibleName(/Employee's shared observation of support/);
      await expect(field('trend-supply').locator('.pt-legend')).not.toContainText("Employee's shared observation of support");
      await expect(table.locator('thead')).not.toContainText("Employee's shared observation of support");
    }
    await expect(field('trend-detail')).toHaveAttribute('data-cycle', '1');
    await expect(field('trend-score')).toContainText('3/4 times · 75%');
    await expect(field('trend-detail')).toContainText('Offered');
    await expect(field('period-1')).toHaveAttribute('aria-pressed', 'true');
    await expect(table).toContainText('3/4 times · 75%');
    await expect(table).toContainText('Offered');
    if (shared) {
      await expect(pairing).toContainText('2/4 times · 50%');
      await expect(pairing).toContainText('Accounts differ');
      await expect(table).toContainText('2/4 times · 50%');
    } else {
      await expect(field('timeline')).not.toContainText(/2\/4 times|Accounts differ/);
      await expect(point).not.toHaveAttribute('title', /2\/4 times/);
    }
    const markup = await field('timeline').evaluate((el) => el.outerHTML);
    expect(markup).not.toContain(secret);
    expect(markup).not.toContain(reason);
  }

  await view('plan');
  await field('track').selectOption('both');
  await field('cycle-approve').click();
  await view('rate');
  await expect(field('rating-state')).toHaveCount(0);
  await actor('O');
  await view('plan');
  await field('cycle-approve').click();
  await view('rate');
  await field('goal-slot').click();
  await field('supply-offered').click();
  await expect(field('rating-state')).toHaveValue('');
  await field('rating-state').selectOption('reported');
  await expect(field('range')).toHaveAccessibleName(/Number you observed/);
  await expect(field('actual')).toHaveValue('');
  await expect(field('rating-confirm')).toBeDisabled();
  await field('range').focus();
  for (let step = 0; step < 3; step++) await page.keyboard.press('ArrowRight');
  await expect(field('actual')).toHaveValue('3');
  await field('rating-confirm').click();
  await expect(field('cycles')).toContainText('75%');

  await actor('W');
  await view('rate');
  await field('goal-slot').click();
  await expect(field('rating-state')).toHaveValue('');
  await field('rating-state').selectOption('reported');
  await field('actual').fill('2');
  await field('obstacle').fill(secret);
  await field('rating-confirm').click();
  await expect(field('share-rating')).toHaveAttribute('aria-pressed', 'false');
  await actor('O');
  await view('timeline');
  await checkWorkplaceTrend(false);
  await actor('W');
  await view('rate');
  await field('goal-slot').click();
  await field('share-rating').click();
  await expect(field('share-rating')).toHaveAttribute('aria-pressed', 'true');

  await actor('O');
  await view('reframe');
  await expect(field('results-1')).toContainText('3/4 times');
  await expect(field('results-1')).toContainText('2/4 times');
  await expect(field('results-1')).toContainText('Accounts differ');
  await expect(page.locator('body')).not.toContainText(secret);
  await field('reframe-trend').click();
  await checkWorkplaceTrend(true);
  await field('d30').locator('summary').first().click();
  await field('d30-date').fill('2027-02-04');
  await field('d30-by').selectOption('coordinator');
  await field('d30-result').selectOption('partial');
  await field('d30-minutes').fill('18');
  await field('d30-save').click();
  await expect(field('d30').getByRole('status')).toContainText('Partly confirmed');
  await expect(field('d30').getByRole('status')).toContainText('2027-02-03');
  await expect(field('d30').getByRole('status')).toContainText('2027-02-04');

  await actor('W');
  await view('plan');
  await field('track').selectOption('none');
  await view('rate');
  await field('goal-slot').click();
  await expect(field('rating-state')).toHaveCount(0);
  await expect(field('share-rating')).toHaveAttribute('aria-pressed', 'true');
  await field('share-rating').click();
  await expect(field('share-rating')).toHaveCount(0);
  await view('plan');
  await field('track').selectOption('both');
  await view('reframe');
  await expect(field('results-1')).toContainText('2/4 times');
  await actor('O');
  await view('reframe');
  await expect(field('results-1')).not.toContainText('2/4 times');
  await expect(field('results-1')).not.toContainText('Accounts differ');
  await expect(field('results-1')).toContainText('3/4 times');
  await field('reframe-trend').click();
  await checkWorkplaceTrend(false);

  await actor('W');
  await view('reframe');
  await field('decision').selectOption('reduce');
  await field('reason').fill(reason);
  await field('reframe-confirm').click();
  await field('next-cycle').click();
  await view('plan');
  await field('cycle-2').click();
  await expect(field('cycles')).toContainText('3 times');
  await expect(field('cycle-approve')).toBeEnabled();
  await view('rate');
  await field('cycle-2').click();
  await expect(field('rating-state')).toHaveCount(0);

  // The smaller target stays a draft even after the worker signs it.
  await view('plan');
  await field('cycle-approve').click();
  await actor('O');
  await view('timeline');
  await checkWorkplaceTrend(false);
  await expect(field('trend-period-2')).toHaveCount(0);
  await expect(field('period-2')).toHaveCount(0);
  await expect(field('trend-score')).not.toContainText('Next target');
  await expect(field('trend-next')).toBeDisabled();

  await view('plan');
  await field('cycle-2').click();
  await field('cycle-approve').click();
  await view('timeline');
  await checkWorkplaceTrend(false);
  await expect(field('trend-score')).toContainText('Next target 3 times');
  await field('period-2').click();
  await expect(field('trend-resource-period-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(field('trend-detail')).toHaveAttribute('data-cycle', '2');
  await field('trend-reframe').click();
  await expect(field('view')).toHaveValue('reframe');
  await expect(field('cycles')).toHaveAttribute('data-cycle', '2');
  await expect(field('results-2')).toContainText('3 times');
  await field('reframe-trend').click();
  await expect(field('trend-detail')).toHaveAttribute('data-cycle', '2');
  await expect(field('period-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(field('timeline')).not.toContainText(reason);
  await expect(field('timeline')).not.toContainText(secret);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
