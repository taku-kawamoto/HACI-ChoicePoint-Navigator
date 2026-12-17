import { expect, test, type Locator, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

function controls(page: Page) {
  const id = (key: string) => page.getByTestId('pb-' + key);
  return {
    id,
    press: async (...keys: string[]) => { for (const key of keys) await id(key).click(); },
    actor: (role: string) => id('account').selectOption(role),
    view: (pageName: string) => id('view').selectOption(pageName),
  };
}

async function unavailable(page: Page, control: Locator, reason: RegExp, state = 'blocked') {
  await expect(control).toBeDisabled();
  await expect(control).toHaveAttribute('data-operation-state', state);
  await expect(control).toHaveAccessibleDescription(reason);
  const description = await control.getAttribute('aria-describedby');
  await expect(page.locator('[id="' + description + '"]')).toBeVisible();
}

for (const lang of ['ja', 'en'] as const) {
  for (const width of [390, 1280]) {
    test('UX-09 ' + lang + ' ' + width + ' · operations explain actual prerequisites and role boundaries', async ({ page }) => {
      test.setTimeout(60000);
      await page.setViewportSize({ width, height: 840 });
      const { id, press, actor, view } = controls(page);
      const privateMarker = 'PRIVATE-UX09-' + width;
      await page.goto('/?model=enterprise');
      await press('lang-' + lang, 'start-hand', 'open-UC-013', 'consult-skip');
      await unavailable(page, id('pick-next'), lang === 'ja' ? /まだ決めていない/ : /Not sure yet/);
      await expect(id('picker').locator('span[data-operation-state="editable"]').first()).toBeVisible();
      await unavailable(page, id('prepare'), lang === 'ja' ? /架空の相談文/ : /example consultation note/);
      await press('sample');
      await id('edit-current').fill(privateMarker);
      await press('confirm', 'choice-request');
      await unavailable(page, id('withdraw'), lang === 'ja' ? /撤回できる同意/ : /no active consent/);
      await id('use').selectOption('resource');
      await unavailable(page, id('grant'), lang === 'ja' ? /使える目的/ : /allowed for this recipient/);
      await id('use').selectOption('meeting');
      await id('field-request').uncheck();
      await unavailable(page, id('grant'), lang === 'ja' ? /依頼/ : /request field/);
      await id('field-request').check();
      await expect(id('grant')).toHaveAttribute('data-operation-state', 'editable');
      await press('grant');
      await actor('O');
      await expect(page.locator('body')).not.toContainText(privateMarker);
      await press('sample', 'confirm');
      await unavailable(page, id('freeze'), lang === 'ja' ? /共通目的/ : /proposed shared aim/);
      await press('offer-sample', 'freeze');
      await view('agenda');
      await expect(id('record')).toHaveCount(0);
      await view('report');
      await expect(id('history').locator('[data-operation-state="readonly"]')).toBeVisible();
      await actor('W');
      await view('agenda');
      await unavailable(page, id('record'), lang === 'ja' ? /経路の理由/ : /reason for the selected meeting route/);
      await press('discuss', 'record');
      await unavailable(page, id('approve'), lang === 'ja' ? /この版の目的/ : /purpose of this version/);
      await press('purpose');
      await unavailable(page, id('purpose'), lang === 'ja' ? /すでに確認/ : /already confirmed this version/, 'confirmed');
      await actor('O');
      await view('diff');
      await press('purpose', 'approve');
      await unavailable(page, id('approve'), lang === 'ja' ? /承認を記録/ : /Approval is recorded/, 'confirmed');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
      await actor('W');
      await view('diff'); await press('approve');
      await view('plan');
      await id('track').selectOption('both');
      await press('cycle-approve');
      await unavailable(page, id('cycle-approve'), lang === 'ja' ? /計画を承認済み/ : /approved the current plan/, 'confirmed');
      await view('rate');
      await expect(id('rating-state')).toHaveCount(0);
      await actor('O');
      await view('plan');
      await press('cycle-approve');
      await view('rate');
      await unavailable(page, id('rating-confirm'), lang === 'ja' ? /観測状態/ : /observation status/);
      await id('rating-state').selectOption('reported');
      await unavailable(page, id('rating-confirm'), lang === 'ja' ? /0以上/ : /whole number of 0 or more/);
      await id('actual').fill('0');
      await press('rating-confirm');
      await unavailable(page, id('rating-confirm'), lang === 'ja' ? /記録済み/ : /already recorded/, 'confirmed');
      await view('timeline');
      await id('d30').locator('summary').first().click();
      await id('d30-date').fill('2027-02-04');
      await unavailable(page, id('d30-save'), lang === 'ja' ? /確認者/ : /reviewer/);
      await view('assets');
      await unavailable(page, id('save-barrier'), lang === 'ja' ? /障壁/ : /barrier/);
      await unavailable(page, id('learning-save'), lang === 'ja' ? /学び/ : /learning point/);
      await actor('W');
      await view('reframe');
      await unavailable(page, id('reframe-confirm'), lang === 'ja' ? /次の選択/ : /do next/);
      await view('export');
      await unavailable(page, id('preview'), lang === 'ja' ? /宛先/ : /destination/);
      await id('destination').selectOption('device');
      await unavailable(page, id('preview'), lang === 'ja' ? /一つ以上/ : /at least one item/);
      await id('export-goal').check();
      await press('preview');
      await unavailable(page, id('download'), lang === 'ja' ? /同意/ : /consent/);
      await view('share');
      await press('withdraw');
      for (const role of ['O', 'A', 'outside']) {
        await actor(role);
        await expect(id('empty')).toBeVisible();
        await expect(id('assigned')).toHaveCount(0);
        await expect(page.locator('body')).not.toContainText(privateMarker);
      }
    });
  }
}
