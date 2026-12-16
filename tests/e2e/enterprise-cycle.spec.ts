import { test, expect, type Page } from '@playwright/test';

async function openJointPlan(page: Page) {
  const control = (key: string) => page.getByTestId('pb-' + key);
  const press = async (...steps: string[]) => {
    for (const key of steps) await control(key).click();
  };
  await page.goto('/?model=enterprise');
  await press('lang-en', 'start-hand', 'open-UC-013', 'sample', 'confirm', 'choice-request', 'grant');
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
  await expect(field('range')).toHaveAccessibleName(/Observed value/);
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
  await field('share-rating').click();
  await expect(field('share-rating')).toHaveAttribute('aria-pressed', 'true');

  await actor('O');
  await view('reframe');
  await expect(field('results-1')).toContainText('3/4 times');
  await expect(field('results-1')).toContainText('2/4 times');
  await expect(field('results-1')).toContainText('Accounts differ');
  await expect(page.locator('body')).not.toContainText(secret);
  await view('timeline');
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

  await actor('W');
  await view('reframe');
  await field('decision').selectOption('reduce');
  await field('reason').fill('Fewer opportunities this week');
  await field('reframe-confirm').click();
  await field('next-cycle').click();
  await view('plan');
  await field('cycle-2').click();
  await expect(field('cycles')).toContainText('3 times');
  await expect(field('cycle-approve')).toBeEnabled();
  await view('rate');
  await field('cycle-2').click();
  await expect(field('rating-state')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
