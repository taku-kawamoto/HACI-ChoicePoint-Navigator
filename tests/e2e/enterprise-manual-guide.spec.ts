import { expect, test, type Page } from '@playwright/test';

function session(page: Page) {
  const id = (name: string) => page.getByTestId('pb-' + name);
  const marker = page.locator('[data-manual-next="true"]');
  async function press(...keys: string[]) {
    for (const key of keys) await id(key).click();
  }
  async function screen(name: string, target?: string) {
    await expect(id('screen')).toHaveAttribute('data-page', name);
    await expect(id('manual-guide').locator('dl > div')).toHaveCount(3);
    await expect(marker).toHaveCount(1);
    await expect(marker).toBeVisible();
    if (target) await expect(id(target)).toHaveAttribute('data-manual-next', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
  return { id, marker, press, screen, view: (name: string) => id('view').selectOption(name),
    role: (name: string) => id('account').selectOption(name) };
}

for (const lang of ['en', 'ja'] as const) {
  for (const width of [1280, 320]) {
    test('UX-10 · ' + lang + ' ' + width + ' · permitted targets, role changes and the shared course', async ({ page }) => {
      test.setTimeout(75000);
      await page.setViewportSize({ width, height: 812 });
      await page.goto('/?model=enterprise');
      const { id, marker, press, screen, view, role } = session(page);
      await press('lang-' + lang, 'start-hand');
      await screen('board');
      await expect(id('manual-guide').locator('dt').first()).toHaveText(lang === 'ja' ? 'この画面で確認すること' : 'What this screen is for');
      await press('guide-toggle');
      await expect(marker).toHaveCount(0);
      await press('open-UC-013', 'consult-skip');
      await expect(id('guide-toggle')).toHaveAttribute('aria-expanded', 'false');
      await press('guide-toggle');
      await screen('context');
      await press('pick-current-routine', 'pick-issue-time');
      await screen('context', 'pick-next');
      await press('sample');
      await screen('context', 'confirm');
      await id('edit-current').fill('Private fictional account 7403');
      await press('confirm');
      await screen('choice');
      await press('choice-request');
      await screen('share', 'recipient');
      await press('grant');
      await screen('share', 'account');
      await expect(id('manual-next-text')).toContainText(lang === 'ja' ? '職場の調整担当' : 'workplace coordinator');
      await press('withdraw');
      await screen('share', 'recipient');
      await role('O');
      await screen('board', 'account');
      await expect(id('manual-guide')).not.toContainText(/UC-013|7403/);
      await role('W');
      await press('open-UC-013');
      await view('share');
      await press('grant');
      await role('O');
      await screen('context');
      await expect(page.locator('body')).not.toContainText('7403');
      await press('sample', 'confirm');
      await screen('offers');
      await press('offer-sample');
      await screen('offers', 'freeze');
      await press('freeze');
      await screen('circle', 'circle-continue');
      await press('circle-continue');
      await screen('agenda', 'account');
      await role('W');
      await view('agenda');
      await screen('agenda', 'meeting-state');
      await press('discuss', 'record');
      await screen('diff', 'purpose');
      await press('purpose');
      await screen('diff', 'account');
      await role('O');
      await view('diff');
      await press('purpose');
      await screen('diff', 'approve');
      await press('approve');
      await screen('diff', 'account');
      await role('W');
      await view('diff');
      await press('approve');
      await view('plan');
      await screen('plan', 'track');
      await id('track').selectOption('both');
      await screen('plan', 'cycle-approve');
      await press('cycle-approve');
      await screen('plan', 'account');
      await role('O');
      await view('plan');
      await press('cycle-approve');
      await screen('plan', 'view');
      await role('W');
      for (const name of ['outcome', 'rate', 'reframe', 'timeline', 'assets', 'report', 'export', 'future']) {
        await view(name);
        await screen(name);
      }
      await press('finish');
      await screen('finish');
      await press('end-records');
      await screen('report', 'search');
      await role('R');
      await screen('hr');
      await role('X');
      await screen('audit');
      await role('outside');
      await screen('board', 'account');
      await expect(id('manual-guide')).not.toContainText(/UC-013|7403/);
    });
  }
}

test('UX-10 · showing and updating guidance does not scroll, focus a target, make a choice or grant consent', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/?model=enterprise');
  const { id, marker, press, screen } = session(page);
  await press('lang-en', 'start-hand', 'open-UC-013', 'consult-skip');
  await id('guide-toggle').focus();
  await page.evaluate(() => window.scrollTo(0, 200));
  const before = await page.evaluate(() => window.scrollY);
  for (const expanded of [false, true]) {
    await id('guide-toggle').evaluate(el => (el as HTMLButtonElement).click());
    await expect(id('guide-toggle')).toHaveAttribute('aria-expanded', String(expanded));
    await expect(id('guide-toggle')).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
  }
  await expect(marker).toHaveCount(1);
  await expect(id('pick-next')).toBeDisabled();
  await press('sample', 'confirm');
  await screen('choice');
  await expect(id('view').locator('option[value="share"]')).toHaveCount(0);
  await press('choice-request');
  await screen('share', 'recipient');
  await expect(id('projection')).toContainText('None');
  await expect(id('account')).toHaveValue('W');
});

for (const lang of ['ja', 'en'] as const) {
  test('UX-10 · ' + lang + ' · nurse consultation and separate authorization cross only the granted scope', async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: lang === 'en' ? 320 : 1280, height: 812 });
    const { id, marker, press, screen, view, role } = session(page);
    await page.goto('/?model=enterprise');
    await press('lang-' + lang, 'start-hand', 'open-UC-013', 'consult-skip', 'sample');
    await id('edit-current').fill('Unshared account 9397');
    await press('confirm', 'choice-request');
    await id('recipient').selectOption('H');
    await press('field-request', 'field-aim', 'grant');
    await screen('share', 'account');
    await expect(id('manual-next-text')).toContainText(lang === 'ja' ? '担当保健師' : 'Assigned occupational health nurse');
    await role('H');
    await screen('report', 'search');
    await expect(page.locator('body')).not.toContainText('9397');
    await role('W');
    await view('share');
    await press('grant');
    await role('O');
    await press('sample', 'confirm', 'offer-sample');
    await page.getByRole('combobox', { name: /条件を決められる範囲|Decision-making authority/ }).first().selectOption('external');
    await press('freeze');
    await role('W');
    await view('agenda');
    await press('discuss', 'record', 'purpose');
    await role('O');
    await view('diff');
    await press('purpose');
    await screen('diff', 'account');
    await expect(id('manual-next-text')).toContainText(lang === 'ja' ? '本人' : 'Employee');
    await role('A');
    await screen('board', 'account');
    await expect(page.locator('body')).not.toContainText('9397');
    await role('W');
    await press('open-UC-013');
    await view('diff');
    await screen('diff', 'view');
    await expect(id('manual-next-text')).toContainText(lang === 'ja' ? '決裁' : 'approver');
    await view('share');
    await id('recipient').selectOption('A');
    await press('grant');
    await view('diff');
    await screen('diff', 'account');
    await expect(id('manual-next-text')).toContainText(lang === 'ja' ? '資源・条件の決裁担当' : 'Resource approver');
    await role('A');
    await screen('decision');
    await expect(marker).toHaveAttribute('data-guide-authorize', 'true');
    await expect(page.locator('body')).not.toContainText('9397');
    await marker.click();
    await screen('decision', 'view');
    await role('W');
    await view('share');
    await id('recipient').selectOption('A');
    await press('withdraw');
    await role('A');
    await screen('board', 'account');
  });
}

for (const width of [1280, 320]) {
  test('UX-10 · ' + width + ' · recall the current guide from below without moving the page', async ({ page }) => {
    const { id, press, screen } = session(page);
    await page.setViewportSize({ width, height: 600 });
    await page.goto('/?model=enterprise');
    await press(width === 320 ? 'lang-ja' : 'lang-en', 'start-hand', 'open-UC-013', 'consult-skip', 'sample');
    const scroll = () => page.evaluate(() => window.scrollY);
    const guide = id('manual-guide');
    const chip = id('guide-chip');
    const peek = id('guide-peek');

    await guide.scrollIntoViewIfNeeded();
    await expect(chip).toHaveCount(0);
    const positionBelowGuide = await guide.evaluate(el => Math.ceil(el.getBoundingClientRect().bottom + scrollY) + 64);
    await page.evaluate(y => window.scrollTo(0, y), positionBelowGuide);
    await expect(chip).toBeInViewport();
    await expect(chip).toHaveAttribute('aria-expanded', 'false');

    // Dispatch the normal confirmation at this scroll position; automation must
    // not scroll the button into view before the app changes routes.
    await id('confirm').evaluate(el => (el as HTMLButtonElement).click());
    await screen('choice');
    await expect(chip).toBeInViewport();
    expect(await scroll()).toBe(positionBelowGuide);
    const original = await guide.locator('dl').textContent();
    const main = await id('screen').boundingBox();
    const button = await chip.boundingBox();
    expect(button!.x).toBeGreaterThanOrEqual(main!.x + main!.width);
    await chip.click();
    await expect(peek).toBeInViewport();
    await expect(peek.locator('dl')).toHaveText(original!);
    expect(await scroll()).toBe(positionBelowGuide);
    await chip.press('Escape');
    await expect(peek).toBeHidden();
    expect(await scroll()).toBe(positionBelowGuide);

    await id('guide-toggle').click();
    await page.evaluate(y => window.scrollTo(0, y), positionBelowGuide);
    await expect(chip).toBeInViewport();
    await expect(peek).toBeHidden();
    await expect(id('guide-toggle')).toHaveAttribute('aria-expanded', 'false');
    await chip.click();
    await expect(peek.locator('dl')).toHaveText(original!);
    await chip.click();
    await expect(peek).toBeHidden();
    await expect(id('guide-toggle')).toHaveAttribute('aria-expanded', 'false');
    expect(await scroll()).toBe(positionBelowGuide);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(chip).toHaveCount(0);
  });
}
