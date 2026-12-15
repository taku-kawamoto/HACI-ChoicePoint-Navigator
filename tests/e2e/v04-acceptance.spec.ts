import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { enterMode, languageName, modeName, selectLanguage, startRepresentativeCase } from './entry';
import { tourSteps } from '../../src/demo/tourScript';

type Language = 'ja' | 'en';
const exact = { exact: true } as const;

const copy = {
  ja: {
    pause: '一時停止', resume: '再開', previous: '前へ', next: '次へ', restart: '最初から', hands: 'ハンズオンへ', retry: 'この手順を再試行',
    map: 'キャリア軌道マップ', wellbeing: 'ウェルビーイング', evidence: '根拠を見る', foothold: '足場を比較', sharing: '支援・共有プレビュー',
  },
  en: {
    pause: 'Pause', resume: 'Resume', previous: 'Previous', next: 'Next', restart: 'Start over', hands: 'Switch to hands-on', retry: 'Retry this step',
    map: 'Career trajectory map', wellbeing: 'Wellbeing', evidence: 'Inspect evidence', foothold: 'Compare footholds', sharing: 'Support & sharing',
  },
} as const;

const secondStep = tourSteps[1].id;
const lastStep = tourSteps.at(-1)!.id;
const controls = (page: Page) => page.getByTestId('guide-controls');
const comparison = (page: Page) => page.getByTestId('guide-comparison');
const guide = (page: Page) => page.getByTestId('guide-panel');
const workspace = (page: Page) => page.getByTestId('guide-workspace');
const button = (page: Page, name: string) => page.getByRole('button', { name, ...exact });
const control = (page: Page, lang: Language, action: keyof typeof copy.ja) =>
  controls(page).getByRole('button', { name: copy[lang][action], ...exact });

async function expectComparison(page: Page, lang: Language, step: typeof tourSteps[number]) {
  await expect(controls(page)).toHaveAttribute('data-step', step.id);
  await expect(controls(page)).toHaveAttribute('data-phase', 'comparison');
  await expect(guide(page)).toContainText(step.targetLabel[lang]);
  for (const detail of [step.what, step.why, step.alternatives, step.result, step.judge]) {
    await expect(guide(page)).toContainText(detail[lang]);
  }
  const images = comparison(page).locator('img');
  await expect(images).toHaveCount(2);
  for (const [index, phase] of (['before', 'after'] as const).entries()) {
    const image = images.nth(index);
    await expect(image).toHaveAttribute('src', new RegExp(`comparisons/${lang}/${step.id}-${phase}\\.png$`, 'u'));
    await expect(image).toHaveAttribute('alt', phase === 'before' ? step.beforeAlt[lang] : step.afterAlt[lang]);
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
}

async function openAtFirstComparison(page: Page, lang: Language = 'ja') {
  await enterMode(page, lang, 'guided');
  await expectComparison(page, lang, tourSteps[0]);
  await control(page, lang, 'pause').click();
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');
}

async function nextComparison(page: Page, lang: Language, index: number) {
  await control(page, lang, 'next').click();
  await expectComparison(page, lang, tourSteps[index]);
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');
}

async function activateByTab(page: Page, locator: Locator) {
  for (let attempt = 0; attempt < 90; attempt++) {
    if (await locator.evaluate(element => element === document.activeElement)) {
      await page.keyboard.press('Enter');
      return;
    }
    await page.keyboard.press('Tab');
  }
  throw new Error('The control cannot be reached by Tab.');
}

for (const lang of ['ja', 'en'] as const) {
  test(`AT-01 ${lang} requires an explicit language and then an explicit mode`, async ({ page }) => {
    await page.goto('/');
    const language = page.getByTestId('language-selection');
    const modes = page.getByTestId('mode-selection');
    await expect(language.getByRole('button', { name: '日本語', ...exact })).toBeVisible();
    await expect(language.getByRole('button', { name: 'English', ...exact })).toBeVisible();
    await expect(modes).toHaveCount(0);
    await expect(page.getByRole('heading', { name: copy[lang].map })).toHaveCount(0);
    await selectLanguage(page, lang);
    await expect(modes).toHaveCount(0);
    await startRepresentativeCase(page);
    await expect(modes.getByRole('button', { name: modeName[lang].guided })).toBeVisible();
    await expect(modes.getByRole('button', { name: modeName[lang].hands })).toBeVisible();
    await expect(modes).toContainText(lang === 'ja' ? '架空ケース' : /fictional case/i);
    await modes.getByRole('button', { name: modeName[lang].languageBack }).click();
    await expect(language.getByRole('button', { name: languageName[lang], ...exact })).toBeVisible();
    await selectLanguage(page, lang);
    await startRepresentativeCase(page);
    await modes.getByRole('button', { name: modeName[lang].hands }).click();
    await expect(page.getByRole('heading', { name: copy[lang].map })).toBeVisible();
    await expect(controls(page)).toHaveCount(0);
    await page.reload();
    await expect(language).toBeVisible();
    await expect(modes).toHaveCount(0);
  });

  test(`AT-02/07 ${lang} guided playback changes the live UI and presents nine verified comparison pairs`, async ({ page }) => {
    test.setTimeout(100_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
      new MutationObserver(() => {
        const bar = document.querySelector('[data-testid="guide-controls"]');
        if (!bar) return;
        if (bar.getAttribute('data-step') === 'goal-priority' && bar.getAttribute('data-phase') === 'comparison' &&
            !performance.getEntriesByName('first-comparison').length) performance.mark('first-comparison');
        if (bar.getAttribute('data-step') === 'evidence-confirmation' &&
            !performance.getEntriesByName('second-step').length) performance.mark('second-step');
      }).observe(document, { attributes: true, attributeFilter: ['data-step', 'data-phase'], childList: true, subtree: true });
    });
    const external: string[] = [];
    page.on('request', request => {
      const url = new URL(request.url());
      if (['http:', 'https:'].includes(url.protocol) && url.origin !== 'http://127.0.0.1:4183') external.push(url.href);
    });
    await enterMode(page, lang, 'guided');
    await expect(controls(page)).toHaveAttribute('data-phase', 'prompt');
    const arrow = page.getByTestId('guide-arrow');
    await expect(arrow).toBeVisible();
    await expect(arrow).toHaveAttribute('data-target', tourSteps[0].operation.target);
    const arrowBox = (await arrow.boundingBox())!;
    const targetBox = (await workspace(page).locator(`[data-demo-target="${tourSteps[0].operation.target}"]`).boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(targetBox.y).toBeGreaterThanOrEqual(0);
    expect(targetBox.y + targetBox.height).toBeLessThanOrEqual(viewport.height);
    expect(Math.abs(arrowBox.y - targetBox.y)).toBeLessThan(65);
    await expect(guide(page)).toContainText(tourSteps[0].targetLabel[lang]);
    const focusWasButton = await controls(page).getByRole('button', { name: copy[lang].pause, ...exact }).evaluate(element => {
      (element as HTMLButtonElement).focus();
      return element === document.activeElement;
    });
    expect(focusWasButton).toBeTruthy();

    await expectComparison(page, lang, tourSteps[0]);
    await expect(control(page, lang, 'pause')).toBeFocused();
    if (lang === 'en') {
      await expect(controls(page)).toHaveAttribute('data-step', secondStep, { timeout: 15_000 });
      const dwell = await page.evaluate(() => performance.measure('comparison-dwell', 'first-comparison', 'second-step').duration);
      // Measure UI commits; the deterministic scheduler test asserts the exact eight-second minimum.
      expect(dwell).toBeGreaterThanOrEqual(7_900);
      await expectComparison(page, lang, tourSteps[1]);
      await control(page, lang, 'pause').click();
    } else {
      await control(page, lang, 'pause').click();
      await nextComparison(page, lang, 1);
    }
    await expect(workspace(page)).toContainText(lang === 'ja' ? '確認済みの例文' : 'Sample confirmed');
    await nextComparison(page, lang, 2);
    await expect(workspace(page)).toContainText(lang === 'ja' ? '条件付き・資源未確認' : 'Conditional · resource unconfirmed');
    await nextComparison(page, lang, 3);
    await expect(workspace(page)).toContainText(lang === 'ja' ? '条件が衝突・未成立' : 'Conflicting condition');
    await nextComparison(page, lang, 4);
    await expect(workspace(page)).toContainText(lang === 'ja' ? '双方が同じ版を承認' : 'Both parties approved this revision');
    await nextComparison(page, lang, 5);
    const livePreview = workspace(page).getByLabel(lang === 'ja' ? '共有JSONの確認' : 'Share JSON preview', exact).locator('pre');
    expect(Object.keys(JSON.parse(await livePreview.innerText())).sort()).toEqual(['goal', 'milestone', 'reviewDate']);
    await nextComparison(page, lang, 6);
    await expect(workspace(page).getByRole('combobox', { name: lang === 'ja' ? '権限プレビュー' : 'Role preview', ...exact })).toHaveValue('hr');
    await expect(workspace(page)).toContainText(lang === 'ja' ? '閲覧できる共有項目はありません' : 'No shared fields are available');
    await nextComparison(page, lang, 7);
    await expect(workspace(page).getByRole('table', { name: lang === 'ja' ? '項目別段階' : 'Item stages', ...exact }))
      .toContainText(lang === 'ja' ? 'B · 観測・確認済み' : 'B · Observed / reviewed');
    await nextComparison(page, lang, 8);
    await expect(workspace(page)).toContainText(lang === 'ja' ? '要件を満たす共有承認がありません' : 'There is no sharing authorization for these fields');
    expect(external).toEqual([]);
  });
}

test('AT-03 pause stops a prompt and comparison; replay, locale changes and restart stay isolated', async ({ page }) => {
  test.setTimeout(65_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await enterMode(page, 'ja', 'guided');
  await expect(controls(page)).toHaveAttribute('data-phase', /^(positioning|prompt)$/u);
  await page.keyboard.press('Escape');
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');
  const before = await workspace(page).locator('.goal-list .goal-row').first().innerText();
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await page.waitForTimeout(1_650);
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(scrollBefore, -1);
  expect(await workspace(page).locator('.goal-list .goal-row').first().innerText()).toBe(before);
  await control(page, 'ja', 'resume').click();
  await expectComparison(page, 'ja', tourSteps[0]);
  await control(page, 'ja', 'pause').click();
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');

  await nextComparison(page, 'ja', 1);
  await control(page, 'ja', 'previous').click();
  await expectComparison(page, 'ja', tourSteps[0]);
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');
  await expect(workspace(page)).not.toContainText('確認済みの例文');

  await button(page, 'EN').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expectComparison(page, 'en', tourSteps[0]);
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');
  await control(page, 'en', 'next').dblclick();
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');
  const current = await controls(page).getAttribute('data-step');
  expect(tourSteps.slice(1, 3).some(step => step.id === current)).toBeTruthy();
  await control(page, 'en', 'restart').click();
  await expectComparison(page, 'en', tourSteps[0]);
  await expect(workspace(page)).not.toContainText('Sample confirmed');
  await control(page, 'en', 'hands').click();
  await expect(controls(page)).toHaveCount(0);
  await expect(page.locator('.goal-list .goal-row').first()).toContainText('Learning assets');
});

test('AT-04 guided agreement and consent are isolated while hands-on plans persist between modes', async ({ page }) => {
  test.setTimeout(60_000);
  await enterMode(page, 'ja', 'hands');
  await button(page, '足場を比較').click();
  await page.getByLabel('対照シナリオを選択').selectOption('missing');
  await expect(page.getByText('条件付き・資源未確認')).toBeVisible();

  await button(page, modeName.ja.modeBack).click();
  await page.getByTestId('mode-selection').getByRole('button', { name: modeName.ja.guided }).click();
  await page.getByTestId('tutorial-autoplay').click();
  await expectComparison(page, 'ja', tourSteps[0]);
  await control(page, 'ja', 'pause').click();
  for (let index = 1; index <= 5; index++) await nextComparison(page, 'ja', index);
  await expect(workspace(page).getByLabel('共有JSONの確認', exact).locator('pre')).toContainText('"goal"');

  await control(page, 'ja', 'hands').click();
  await expect(controls(page)).toHaveCount(0);
  await button(page, '足場を比較').click();
  await expect(page.getByText('条件付き・資源未確認')).toBeVisible();
  await expect(page.getByText('双方が同じ版を承認', exact)).toHaveCount(0);
  await button(page, '支援・共有プレビュー').click();
  await expect(page.getByLabel(/^共有相手/u)).toHaveValue('');
  await expect(button(page, 'JSON')).toBeDisabled();
});

test('AT-06 valid Personal AI consent never includes non-portable department resources', async ({ page }) => {
  await enterMode(page, 'ja', 'hands');
  await button(page, '足場を比較').click();
  await button(page, '本人として承認').click();
  await button(page, '組織の折衝画面を開く').click();
  await button(page, '部署としてこの版を承認').click();
  await button(page, '本人に戻る').click();
  await button(page, '支援・共有プレビュー').click();
  await page.getByLabel(/^共有相手/u).selectOption('personal_ai');
  await page.getByRole('group', { name: '共有項目', ...exact }).getByRole('checkbox', { name: '提供資源' }).check();
  await button(page, 'この項目の共有に同意').click();
  const preview = page.getByLabel('共有JSONの確認', exact).locator('pre');
  await expect(preview).toContainText('"goal"');
  await expect(preview).not.toContainText('"resource"');
  const downloadPromise = page.waitForEvent('download');
  await button(page, 'JSON').click();
  expect(Object.keys(JSON.parse(await readFile(await (await downloadPromise).path(), 'utf8'))).sort())
    .toEqual(['goal', 'milestone', 'reviewDate']);

  await button(page, '権限プレビューを開く').click();
  await expect(page.getByLabel('許可済みフィールド', exact)).not.toContainText('"resource"');
  for (const role of ['nurse', 'internal_ai', 'hr', 'manager']) {
    await page.getByLabel(/^権限プレビュー/u).selectOption(role);
    await expect(page.getByText('閲覧できる共有項目はありません。', exact)).toBeVisible();
  }
});

test('AT-07 a missing comparison stops at the verified step and Retry recovers', async ({ page }) => {
  const pattern = '**/comparisons/ja/goal-priority-after.png';
  await page.route(pattern, route => route.abort());
  await enterMode(page, 'ja', 'guided');
  await expect(controls(page)).toHaveAttribute('data-status', 'error', { timeout: 12_000 });
  await expect(controls(page)).toHaveAttribute('data-step', tourSteps[0].id);
  await expect(comparison(page)).toHaveCount(0);
  await expect(control(page, 'ja', 'hands')).toBeVisible();
  await page.unroute(pattern);
  // Retry belongs to the guide error region even if it is laid out outside the fixed bar.
  await button(page, copy.ja.retry).click();
  await expectComparison(page, 'ja', tourSteps[0]);
});

test('AT-08 keyboard-only through all comparison steps at 390 px without WebGL', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, id: string) { return id.startsWith('webgl') ? null : context.call(this, id); },
    });
  });
  await page.goto('/');
  await activateByTab(page, page.getByTestId('language-selection').getByRole('button', { name: 'English', ...exact }));
  await activateByTab(page, page.getByTestId('why-start-case'));
  await activateByTab(page, page.getByTestId('mode-selection').getByRole('button', { name: modeName.en.guided }));
  await activateByTab(page, page.getByTestId('tutorial-autoplay'));
  await expectComparison(page, 'en', tourSteps[0]);
  await page.keyboard.press('Escape');
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');

  for (let index = 1; index < tourSteps.length; index++) {
    await activateByTab(page, control(page, 'en', 'next'));
    await expectComparison(page, 'en', tourSteps[index]);
  }
  await expect(controls(page)).toHaveAttribute('data-step', lastStep);
  await expect(page.getByText('3D is unavailable. Compare the table and ordinal distribution instead.', exact)).toHaveCount(1);
  const imagePositions = await comparison(page).locator('img').evaluateAll(images => images.map(image => image.getBoundingClientRect().top));
  expect(imagePositions[1]).toBeGreaterThan(imagePositions[0]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await activateByTab(page, control(page, 'en', 'resume'));
  await expect(controls(page)).toHaveAttribute('data-status', 'completed', { timeout: 13_000 });
  await expect(control(page, 'en', 'next')).toBeDisabled();
});

test('AT-07 an unavailable operation target stops with the current workspace unchanged and can be retried', async ({ page }) => {
  await page.addInitScript(() => {
    const selector = '[data-demo-target="goal-up-wellbeing"]';
    const removeTarget = () => document.querySelector(selector)?.setAttribute('data-demo-target', 'qa-missing-target');
    const observer = new MutationObserver(removeTarget);
    observer.observe(document, { attributes: true, childList: true, subtree: true });
    window.addEventListener('qa-restore-demo-target', () => {
      observer.disconnect();
      document.querySelector('[data-demo-target="qa-missing-target"]')?.setAttribute('data-demo-target', 'goal-up-wellbeing');
    }, { once: true });
  });
  await enterMode(page, 'en', 'guided');
  await expect(controls(page)).toHaveAttribute('data-status', 'error', { timeout: 15_000 });
  await expect(controls(page)).toHaveAttribute('data-step', tourSteps[0].id);
  await expect(workspace(page).locator('.goal-list .goal-row').first()).toContainText('Learning assets');
  await expect(comparison(page)).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event('qa-restore-demo-target')));
  await button(page, copy.en.retry).click();
  await expectComparison(page, 'en', tourSteps[0]);
  await expect(workspace(page).locator('.goal-list .goal-row').first()).toContainText('Wellbeing');
});

test('AT-03 Escape cancels animated scrolling in progress', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    let interrupted = false;
    window.addEventListener('scroll', () => {
      const toolbar = document.querySelector('[data-testid="guide-controls"]');
      if (interrupted || toolbar?.getAttribute('data-phase') !== 'positioning' || scrollY < 4) return;
      interrupted = true;
      performance.mark('interrupted-while-scrolling');
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    }, { passive: true });
  });
  await enterMode(page, 'en', 'guided');
  await expect(controls(page)).toHaveAttribute('data-status', 'paused', { timeout: 10_000 });
  await expect(controls(page)).toHaveAttribute('data-phase', 'positioning');
  const stoppedAt = await page.evaluate(() => window.scrollY);
  expect(stoppedAt).toBeGreaterThan(0);
  expect(await page.evaluate(() => performance.getEntriesByName('interrupted-while-scrolling').length)).toBe(1);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.scrollY)).toBe(stoppedAt);
  await expect(workspace(page).locator('.goal-list .goal-row').first()).toContainText('Learning assets');
  await control(page, 'en', 'resume').click();
  await expectComparison(page, 'en', tourSteps[0]);
});
