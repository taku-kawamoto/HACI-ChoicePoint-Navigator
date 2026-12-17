import { test, expect, type Page } from '@playwright/test';

test.use({ hasTouch: true, reducedMotion: 'reduce' });
const stages = [
  'board',
  'worker',
  'org',
  'circle',
  'agenda',
  'diff',
  'agreement',
  'plan',
  'rate',
  'reframe',
  'cycle2',
  'cycle3',
  'cycle4',
  'cycle5',
  'cycle6',
  'timeline',
  'assets',
  'hr',
  'report',
  'export',
  'future',
];
function controls(page: Page) {
  const id = (name: string) => page.getByTestId('pb-' + name);
  async function press(...keys: string[]) {
    for (const k of keys) await id(k).click();
  }
  return { id, press, role: (name: string) => id('account').selectOption(name) };
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
}

for (const lang of ['ja', 'en']) {
  test('PB-AT06/11/13 · ' + lang + ' · timed UC-013, pause, navigation and fresh manual session', async ({ page }) => {
    test.setTimeout(60000);
    const { id, press, role } = controls(page);
    const downloads: string[] = [];
    page.on('download', (file) => downloads.push(file.suggestedFilename()));
    await page.setViewportSize({ width: lang === 'en' ? 390 : 1280, height: 844 });
    await page.clock.install({ time: new Date('2027-01-01T00:00:00Z') });
    await page.goto('/?model=enterprise');
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
    await press('lang-' + lang, 'start-demo');
    await page.clock.runFor(16000);
    await expect(id('demo')).toHaveAttribute('data-stage', 'board');
    await press('next', 'back', 'pause');
    for (const [i, stage] of stages.entries()) {
      if (i) await page.clock.runFor(7100);
      await expect(id('demo')).toHaveAttribute('data-stage', stage);
      await fits(page);
      if (stage === 'worker') {
        await page.clock.runFor(1000);
        await expect(id('original')).toBeInViewport();
      }
      if (stage === 'circle') {
        await page.getByTestId('circle-detail-03-worker').press('Enter');
        await page.clock.runFor(9500);
        await expect(id('demo')).toHaveAttribute('data-status', 'paused');
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.keyboard.press('Escape');
        await press('pause');
      }
      if (stage === 'diff') await expect(id('diff')).toBeVisible();
      if (stage === 'rate') await expect(id('cycles')).toContainText('75%');
      if (stage.startsWith('cycle')) await expect(id('cycles')).toHaveAttribute('data-cycle', stage.slice(-1));
      if (stage === 'cycle4') await expect(id('counterpart')).toBeVisible();
      if (stage === 'cycle6') await expect(id('cycles')).toContainText(lang === 'ja' ? '実施状況は未確認です' : 'Not observed');
      if (stage === 'hr') await expect(id('hr')).toBeVisible();
      if (stage === 'timeline' || stage === 'report' || stage === 'export') {
        const panel = id(stage === 'timeline' ? 'trend' : stage === 'report' ? 'history' : 'export-json');
        await expect(panel).toContainText(lang === 'ja' ? '効果は未検証' : 'are untested');
      }
      if (stage === 'export') await expect(id('export-json')).toBeVisible();
    }
    await expect(page.getByTestId('sheet-delivery')).toBeVisible();
    const optionalFuture = page.locator('details').filter({has:id('future')});
    await optionalFuture.locator('summary').first().click();
    await expect(id('future')).toBeVisible();
    await expect(id('demo')).toHaveAttribute('data-status', 'completed');
    expect(downloads).toEqual([]);
    await press('switch', 'open-UC-013', 'consult-skip');
    await expect(id('original')).toHaveValue('');
    await expect(id('view').locator('option[value="plan"]')).toHaveCount(0);
    await role('O');
    await expect(id('empty')).toBeVisible();
  });

  for (const width of [1280, 390, 320]) {
    test(
      'PB-AT12 · ' + lang + ' ' + width + ' · paired circle, keyboard, dialog focus and reflow',
      async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        const { press } = controls(page);
        const circle = (name: string) => page.getByTestId('circle-' + name);
        await page.goto('/?model=enterprise');
        await press('lang-' + lang, 'start-demo', 'next', 'next', 'next');
        await fits(page);
        if (width < 768) {
          await circle('half-organization').tap();
          await expect(circle('figure')).toHaveAttribute('data-side', 'organization');
          await circle('half-organization').press('ArrowLeft');
          await expect(circle('half-worker')).toBeFocused();
        }
        const trigger = circle('detail-03-worker');
        await trigger.press('Enter');
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
        await page.evaluate(() => {
          document.documentElement.style.zoom = '2';
        });
        await expect(circle('purpose')).toBeVisible();
        if (width === 320) {
          const textShare = await trigger.locator('.circle-cell-copy').evaluate(copy =>
            copy.getBoundingClientRect().width / copy.closest('button')!.getBoundingClientRect().width);
          expect(textShare).toBeGreaterThan(0.7);
        }
        await fits(page);
        await press('next');
        await fits(page);
      },
    );
  }
}

test('PB-AT02/03/10 · corrections, recipient, title, search and print respect active scope', async ({ page }) => {
  const { id, press, role } = controls(page);
  await page.setViewportSize({ width: 320, height: 800 });
  const secret = 'UNSHARED_728';
  await page.goto('/?model=enterprise');
  await press('lang-en', 'start-hand', 'open-UC-013', 'consult-skip', 'sample', 'reject');
  await role('O');
  await expect(id('empty')).toBeVisible();
  await role('W');
  await press('open-UC-013', 'sample');
  await id('edit-current').fill(secret.repeat(45));
  await press('confirm');
  await fits(page);
  await press('choice-request');
  await id('use').selectOption('resource');
  await expect(id('grant')).toBeDisabled();
  await id('use').selectOption('meeting');
  await press('grant');
  await expect(id('projection')).not.toContainText(secret);
  await role('O');
  await expect(id('original')).toHaveValue('');
  await press('sample', 'confirm', 'offer-sample', 'freeze');
  await id('view').selectOption('agenda');
  await expect(id('agenda')).not.toContainText(secret);
  await expect(id('agenda-authority')).toContainText('Materials and a contact for questions');
  await id('view').selectOption('report');
  await expect(id('history')).not.toContainText(secret);
  await id('search').fill(secret);
  await expect(id('history').locator('article')).toHaveCount(0);
  await id('search').clear();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('body')).not.toContainText(secret);
  await page.emulateMedia({ media: 'screen' });
  await role('H');
  await expect(id('history')).not.toContainText(secret);
  await page.getByRole('button', { name: 'Examples', exact: true }).click();
  await expect(id('assigned')).not.toContainText('2027-01-18');
  await role('W');
  await press('open-UC-013');
  await id('view').selectOption('report');
  await expect(id('history')).toContainText(secret);
  await id('view').selectOption('share');
  await press('withdraw');
  for (const name of ['O', 'outside', 'A']) {
    await role(name);
    await expect(id('empty')).toBeVisible();
    await expect(id('agenda')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText('Materials and a contact for questions');
    await expect(id('assigned')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(secret);
  }
});

test('PB-AT09/13 · six pairs and four exceptions allow private paths and stopping', async ({ page }) => {
  test.setTimeout(60000);
  const { id, press, role } = controls(page);
  await page.goto('/?model=enterprise');
  await press('lang-ja', 'start-hand');
  const cases = ['025', '013', '007', '035', '024', '005', '028', '029', '003', '006'];
  const decisions = [
    'consult',
    'private',
    'hold',
    'stop',
    'decline',
    'private',
    'hold',
    'consult',
    'private',
    'decline',
  ];
  for (const [i, code] of cases.entries()) {
    await press('open-UC-' + code, 'consult-skip');
    await expect(id('original')).toHaveValue('');
    await press('sample', 'confirm');
    const source = id('comparison').locator('details').first();
    const reference = i < 6 ? 'PAIR-00' + (i + 1) : 'UC-' + code;
    expect(await id('comparison').innerText()).not.toContain(reference);
    await source.locator('summary').click();
    await expect(source).toContainText(reference);
    const remaining = ['副担当がいない日は縮小', '繁忙日の確保', '引受け容量が足りない日は保留',
      '許可端末の不足', '決裁者の確認まで', '中立窓口で条件だけ'];
    if (i < remaining.length) await expect(id('comparison')).toContainText(remaining[i]);
    if (i >= 8) await expect(id('choice-request')).toHaveCount(0);
    await press('choice-' + decisions[i]);
    await expect(id('outcome')).toContainText('健康支援');
    await role('O');
    await expect(id('empty')).toBeVisible();
    await role('W');
  }
});
