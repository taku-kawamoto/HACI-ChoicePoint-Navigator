import { test, expect } from '@playwright/test';

for (const lang of ['ja', 'en'] as const) {
  for (const width of [390, 1280]) {
    test('UX-11 · ' + lang + ' ' + width + ' · private manual exit, review, replay and entry', async ({page}) => {
      await page.setViewportSize({width, height:844});
      const id = (name: string) => page.getByTestId('pb-' + name);
      await page.goto('/?model=enterprise');
      await id('lang-' + lang).click();
      await id('start-hand').click();
      await id('finish').click();
      await expect(id('completion')).toBeVisible();
      await expect(id('completion').locator('.pb-finish-lists li')).toHaveCount(0);
      await id('end-records').click();
      await id('open-UC-013').click();
      await expect(id('history')).toBeVisible();
      await id('view').selectOption('choice');
      const reason = 'PRIVATE_HOLD_' + lang;
      await page.locator('main textarea').fill(reason);
      await id('choice-hold').click();
      await id('outcome-finish').click();
      await expect(id('end-reason')).toContainText(reason);
      await expect(id('completion').locator('.pb-finish-lists li')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
      await id('end-records').click();
      await expect(id('history')).toContainText(reason);
      await id('account').selectOption('H');
      await id('finish').click();
      await expect(page.locator('main')).not.toContainText(reason);
      await id('end-records').click();
      await expect(id('history')).not.toContainText(reason);
      for (const role of ['R','X','outside']) {
        await id('account').selectOption(role);
        if (role === 'X') await page.getByRole('button', {name: lang === 'ja' ? '苦情受付' : 'Log complaint'}).first().click();
        await id('finish').click();
        if (role === 'X') await expect(id('completion')).toContainText(lang === 'ja' ? '苦情を受け付けた × 1' : 'Logged a complaint × 1');
        await expect(page.locator('main')).not.toContainText(reason);
        await id('end-records').click();
        await expect(id(role === 'R' ? 'hr' : role === 'outside' ? 'empty' : 'screen')).toBeVisible();
      }
      await id('finish').click();
      page.once('dialog', dialog => dialog.accept());
      await id('end-replay').click();
      await expect(id('account')).toHaveValue('W');
      await id('open-UC-013').click();
      await id('view').selectOption('report');
      await expect(id('history')).not.toContainText(reason);
      await id('view').selectOption('choice');
      await page.locator('main textarea').fill('I have finished this consultation.');
      await id('choice-stop').click();
      await expect(id('screen')).toHaveAttribute('data-page','finish');
      await expect(id('end-reason')).toContainText('I have finished this consultation.');
      await expect(id('outcome')).toContainText(lang === 'ja' ? '健康支援' : 'Health support');
      page.once('dialog', dialog => dialog.accept());
      await id('end-home').click();
      await expect(id('start-hand')).toBeVisible();
    });

    test('UX-11 · ' + lang + ' ' + width + ' · timed demo exit, record, replay and mode isolation', async ({page}) => {
      await page.setViewportSize({width, height:844});
      const id = (name: string) => page.getByTestId('pb-' + name);
      await page.clock.install();
      await page.goto('/?model=enterprise');
      await id('lang-' + lang).click();
      await id('start-demo').click();
      await id('jump').selectOption('19');
      await id('pause').click();
      await page.clock.fastForward(7100);
      await expect(id('completion')).toBeVisible();
      await expect(id('demo')).toHaveAttribute('data-status','completed');
      await expect(id('completion')).toContainText(lang === 'ja' ? '調整と振り返りの体験を終えました' : 'Your guided experience is complete');
      await id('end-records').click();
      await expect(id('history')).toBeVisible();
      await id('jump').selectOption('20');
      await id('end-replay').click();
      await expect(id('demo')).toHaveAttribute('data-stage','board');
      await id('jump').selectOption('20');
      await id('end-home').click();
      await id('start-hand').click();
      await id('open-UC-013').click();
      await id('finish').click();
      await expect(id('completion')).not.toContainText(lang === 'ja' ? '双方が同じ計画を承認' : 'Both parties approved');
    });
  }
}
