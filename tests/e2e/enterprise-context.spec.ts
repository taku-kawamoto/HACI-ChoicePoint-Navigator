import { expect, test, type Page } from '@playwright/test';

test.use({ hasTouch: true, reducedMotion: 'reduce' });

async function openCase(page: Page, lang: 'ja' | 'en', width: number) {
  await page.setViewportSize({ width, height: 844 });
  await page.goto('/?model=enterprise');
  const id = (key: string) => page.getByTestId('pb-' + key);
  const press = async (...keys: string[]) => {
    for (const key of keys) await id(key).click();
  };
  await press('lang-' + lang, 'start-hand', 'open-UC-013', 'consult-skip');
  return {
    id,
    press,
    view: (v: string) => id('view').selectOption(v),
    actor: (r: string) => id('account').selectOption(r),
  };
}

async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
}

for (const lang of ['ja', 'en'] as const)
  for (const width of [1280, 390, 320]) {
    test(
      'B01 · ' + lang + ' ' + width + ' · both roles review words, revise and grant only the request',
      async ({ page }) => {
        test.setTimeout(55_000);
        const { actor, id, press, view } = await openCase(page, lang, width);
        const first = id('pick-current-routine');
        const second = id('pick-current-interrupted');
        const one = lang === 'ja' ? '通常業務を続けている' : 'I am doing my usual work';
        const two = lang === 'ja' ? '問い合わせで中断する' : 'I pause for inquiries';
        const goal = lang === 'ja' ? '勤務内の学習時間' : 'When to learn at work';
        const assigned = lang === 'ja' ? '通常の窓口を運営中' : 'The usual service desk is open';
        await fits(page);
        await expect(id('pick-next')).toBeDisabled();
        await expect(first).toHaveAccessibleName(one);
        await first.press('Space');
        await second.tap();
        await expect(first).toHaveAttribute('aria-pressed', 'true');
        await expect(second).toHaveAttribute('aria-pressed', 'true');
        await press('pick-current-undecided');
        await expect(first).toHaveAttribute('aria-pressed', 'false');
        await press('pick-current-routine', 'pick-current-interrupted', 'pick-issue-time');
        await expect(id('pick-current-undecided')).toHaveAttribute('aria-pressed', 'false');
        await press('pick-next');
        await expect(id('picker').getByRole('heading')).toBeFocused();
        await press('pick-back');
        await expect(first).toHaveAttribute('aria-pressed', 'true');
        await press('pick-next', 'pick-desired-focus', 'pick-constraints-hours', 'pick-next');
        await fits(page);
        await press('pick-available-material', 'pick-point-slot', 'pick-next');
        await expect(id('picked-current')).toContainText(one + ' / ' + two);
        await expect(id('correct-current')).toHaveAccessibleName(lang === 'ja' ? '今の働き方 · 修正' : 'Current working conditions · Edit');
        await expect(id('correct-issue')).toHaveAccessibleName(lang === 'ja' ? '気になっていること・調整したいこと · 修正' : 'What you would like to address · Edit');
        await expect(id('picked-point')).toContainText(goal);
        await expect(id('pick-review')).not.toContainText(/routine|interrupted|undecided|material\b/);
        await press('correct-current', 'pick-current-routine', 'pick-next', 'pick-next', 'pick-next');
        await expect(id('picked-current')).not.toContainText(one);
        await expect(id('picked-current')).toContainText(two);
        await fits(page);
        await press('confirm');
        await expect(id('my-context')).toContainText(two);
        await view('report');
        await expect(id('history')).toContainText(two);
        await expect(id('history')).toContainText(goal);
        await view('choice');
        await press('choice-request');
        await expect(id('projection')).toContainText(lang === 'ja' ? '該当なし' : 'None');
        await press('grant');
        await expect(id('projection')).not.toContainText(two);
        await actor('O');
        await expect(id('pick-current-routine')).toHaveCount(0);
        await expect(id('original')).toHaveValue('');
        await expect(page.locator('body')).not.toContainText(two);
        await press(
          'pick-current-serving',
          'pick-issue-cover',
          'pick-next',
          'pick-desired-continuity',
          'pick-constraints-staffing',
          'pick-next',
          'pick-available-rota',
          'pick-point-cover',
          'pick-next',
        );
        await expect(id('picked-current')).toContainText(assigned);
        await expect(id('correct-current')).toHaveAccessibleName(lang === 'ja' ? '職場の状況 · 修正' : 'Workplace context · Edit');
        await fits(page);
        await press('confirm');
        await expect(id('my-context')).toContainText(assigned);
        await view('report');
        await expect(id('history')).toContainText(assigned);
        await expect(id('history')).not.toContainText(two);
        await actor('W');
        await expect(second).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('body')).not.toContainText(assigned);
        await press('pick-current-routine', 'pick-cancel');
        await expect(first).toHaveAttribute('aria-pressed', 'false');
        await expect(second).toHaveAttribute('aria-pressed', 'true');
        await press('pick-current-routine', 'pick-next', 'pick-next', 'pick-next', 'confirm');
        await actor('O');
        await expect(id('empty')).toBeVisible();
      },
    );
  }

test('B01 · numeric IDs cannot confirm as text, manual editing and rejection remain possible', async ({ page }) => {
  const { id, press, actor } = await openCase(page, 'en', 390);
  await id('original').fill('１２');
  await expect(id('prepare')).toBeDisabled();
  await expect(page.getByRole('alert')).toContainText('description');
  await id('original').fill('Fictional original');
  await press('prepare');
  await id('original').selectText();
  await id('original').pressSequentially('Fictional original · edit');
  await expect(id('original')).toHaveValue('Fictional original · edit');
  await expect(id('confirm')).toHaveCount(0);
  await press('prepare');
  await id('edit-issue').fill('Conflicting tasks');
  await id('edit-desired').fill('Set priority');
  await id('edit-current').fill('2');
  await expect(id('confirm')).toBeDisabled();
  await press('reject');
  await press('sample');
  await id('edit-current').fill('Fictional correction with 30 minutes');
  await press('confirm');
  await expect(id('my-context')).toContainText('Fictional correction with 30 minutes');
  await page.getByLabel('Why you chose this option').fill('1');
  await expect(id('choice-request')).toBeDisabled();
  await page.getByLabel('Why you chose this option').fill('No need to share');
  await press('choice-private');
  await actor('O');
  await expect(id('empty')).toBeVisible();
});

test('B01 · optional note, cancel, long text, 200% zoom and private route', async ({ page }) => {
  const { id, press, actor, view } = await openCase(page, 'ja', 390);
  await press('pick-current-routine', 'pick-cancel');
  await expect(id('pick-next')).toBeDisabled();
  await press(
    'pick-current-undecided',
    'pick-issue-undecided',
    'pick-next',
    'pick-desired-undecided',
    'pick-constraints-undecided',
    'pick-next',
    'pick-available-undecided',
    'pick-point-undecided',
  );
  await id('picker').locator('summary').click();
  await id('pick-note').fill('③');
  await expect(id('pick-next')).toBeDisabled();
  await id('pick-note').fill('PRIVATE_NOTE_824'.repeat(120));
  await press('pick-next');
  await expect(id('pick-review')).toContainText('まだ決めていない');
  expect(
    await id('pick-review')
      .getByText(/PRIVATE_NOTE_824/)
      .evaluate((e) => e.scrollHeight > e.clientHeight),
  ).toBe(true);
  await page.evaluate(() => {
    document.documentElement.style.zoom = '2';
  });
  await fits(page);
  await page.evaluate(() => {
    document.documentElement.style.zoom = '1';
  });
  await press('confirm', 'choice-private');
  await view('report');
  await expect(id('history')).toContainText('PRIVATE_NOTE_824');
  await actor('O');
  await expect(id('empty')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('PRIVATE_NOTE_824');
});
