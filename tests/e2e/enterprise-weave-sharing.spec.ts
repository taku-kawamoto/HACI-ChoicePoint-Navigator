import { expect, test } from '@playwright/test';

const copy = {
  ja: {
    question: '今の働き方について教えてください。',
    choice: '職場と働く条件を相談する',
    preview: '相手に見える内容を確認する',
    noShare: '今回は共有しない',
    grant: 'この範囲で共有することに同意する',
    withdraw: 'この共有への同意を取り消す',
    field: '調整依頼',
    invalidUse: 'この宛先で使える目的を選んでください。',
  },
  en: {
    question: 'What is your current working situation?',
    choice: 'Discuss adjustments with the workplace',
    preview: 'Preview what will be shared',
    noShare: 'Do not share this time',
    grant: 'Agree to share these details',
    withdraw: 'Withdraw permission to share',
    field: 'Adjustment request',
    invalidUse: 'Choose the purpose allowed for this recipient.',
  },
};

for (const lang of ['ja', 'en'] as const) {
  test('TPO-AT06/08 · previews, declining and withdrawing respect the actual disclosure state · ' + lang, async ({ page }) => {
    const c = copy[lang];
    const id = (key: string) => page.getByTestId('pb-' + key);
    const privateNote = 'Private fictional employee note 6097';
    await page.setViewportSize({ width: lang === 'ja' ? 390 : 1280, height: 844 });
    await page.goto('/?model=enterprise');
    for (const key of ['lang-' + lang, 'start-hand', 'open-UC-013', 'consult-skip']) await id(key).click();
    await expect(page.getByText(c.question, { exact: true })).toBeVisible();
    await id('sample').click();
    await id('edit-current').fill(privateNote);
    await id('confirm').click();
    await expect(id('choice-request')).toContainText(c.choice);
    await id('choice-request').click();
    const preview = id('scope-preview');
    await expect(preview.locator('summary')).toHaveText(c.preview);
    await preview.locator('summary').press('Enter');
    await expect(preview).toContainText(c.field);
    await expect(preview).not.toContainText(privateNote);
    await expect(id('projection')).not.toContainText(c.field);
    await expect(id('no-share')).toHaveAccessibleName(c.noShare);
    await id('no-share').click();
    await expect(id('screen')).toHaveAttribute('data-page', 'choice');
    await id('choice-request').click();
    await expect(id('withdraw')).toBeDisabled();
    await expect(id('grant')).toHaveAccessibleName(c.grant);
    await id('grant').click();
    await expect(id('projection')).toContainText(c.field);
    await expect(id('no-share')).toHaveCount(0);
    await id('use').selectOption('consult');
    await expect(id('grant')).toBeDisabled();
    await preview.locator('summary').click();
    await expect(preview).toContainText(c.invalidUse);
    await expect(preview).not.toContainText(c.field);
    await expect(id('no-share')).toHaveCount(0);
    await id('use').selectOption('meeting');
    await expect(id('withdraw')).toHaveAccessibleName(c.withdraw);
    await id('withdraw').click();
    await expect(id('projection')).not.toContainText(c.field);
    await id('account').selectOption('O');
    await expect(id('open-UC-013')).toHaveCount(0);
    await expect(page.getByText(privateNote)).toHaveCount(0);
  });
}
