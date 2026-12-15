import { expect, test, type Locator, type Page } from '@playwright/test';
import { tutorialContent, tutorialOverview, tutorialPanes } from '../../src/demo/tutorialContent';
import { modeName, selectLanguage, startRepresentativeCase } from './entry';

type Language = 'ja' | 'en';
const controls = (page: Page) => page.getByTestId('guide-controls');
const workspace = (page: Page) => page.getByTestId('guide-workspace');
const target = (page: Page, id: string) => workspace(page).locator(`[data-demo-target="${id}"]`);
const proceed = (page: Page) => page.getByTestId('tutorial-continue');

async function openReaderOverview(page: Page, lang: Language = 'ja') {
  await page.goto('/');
  await selectLanguage(page, lang);
  await startRepresentativeCase(page);
  // Deliberately bypass enterMode: its legacy test path opts into continuous playback.
  await page.getByTestId('mode-selection').getByRole('button', { name: modeName[lang].guided }).click();
  await expect(page.getByTestId('tutorial-overview')).toBeVisible();
}

async function expectPrompt(page: Page, id: string, lang: Language) {
  await expect(controls(page)).toHaveAttribute('data-step', id);
  await expect(controls(page)).toHaveAttribute('data-phase', 'prompt');
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');
  await expect(page.getByTestId('tutorial-purpose')).toContainText(tutorialContent[id].purpose[lang]);
  await expect(page.getByTestId('tutorial-operation')).toContainText(tutorialContent[id].action[lang]);
  await expect(page.getByTestId('tutorial-result')).toHaveCount(0);
  await expect(controls(page).getByRole('button', { name: lang === 'ja' ? '次へ' : 'Next', exact: true })).toBeDisabled();
  await expect(proceed(page)).toBeEnabled();
}

async function expectResult(page: Page, id: string, lang: Language) {
  await expect(controls(page)).toHaveAttribute('data-step', id);
  await expect(controls(page)).toHaveAttribute('data-phase', 'comparison');
  await expect(controls(page)).toHaveAttribute('data-status', 'paused');
  const result = page.getByTestId('tutorial-result');
  await expect(result).toBeVisible();
  await expect(result).toContainText(tutorialContent[id].before[lang]);
  await expect(result).toContainText(tutorialContent[id].after[lang]);
  // Recorded frames may be in an on-demand disclosure; the verified live result
  // above must be visible, and both evidence files must still be available.
  const images = page.getByTestId('guide-comparison').locator('img');
  await expect(images).toHaveCount(2);
  for (const image of await images.all()) {
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  }
  await expect(proceed(page)).toBeEnabled();
}

async function expectUncoveredTarget(page: Page, id: string, pane: 'goals' | 'inspector' | 'comparison') {
  const control = target(page, id);
  await expect(control).toBeVisible();
  await expect(page.getByTestId('tutorial-spotlight')).toHaveAttribute('data-target', id);
  await expect(page.getByTestId('tutorial-spotlight')).toHaveAttribute('data-pane', pane);
  await expect(workspace(page).locator(`[data-tutorial-active-pane="${pane}"] [data-demo-target="${id}"]`)).toHaveCount(1);
  // Assert the layout produced by the tutorial, without scrolling the target for it.
  await expect.poll(async () => control.evaluate(element => {
    const box = element.getBoundingClientRect();
    const popup = document.querySelector('[data-testid="guide-panel"]')!.getBoundingClientRect();
    const toolbar = document.querySelector('[data-testid="guide-controls"]')!.getBoundingClientRect();
    const overlapWidth = Math.max(0, Math.min(box.right, popup.right) - Math.max(box.left, popup.left));
    const overlapHeight = Math.max(0, Math.min(box.bottom, popup.bottom) - Math.max(box.top, popup.top));
    return box.left >= -1 && box.right <= innerWidth + 1 && box.top >= toolbar.bottom - 1 && box.bottom <= innerHeight + 1
      && (overlapWidth <= 1 || overlapHeight <= 1);
  })).toBe(true);
}

async function activateByTab(page: Page, locator: Locator) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await locator.evaluate(element => element === document.activeElement)) {
      await page.keyboard.press('Enter');
      return;
    }
    await page.keyboard.press('Tab');
  }
  throw new Error('The tutorial control cannot be reached by Tab.');
}

async function attachScreen(page: Page, name: string) {
  const path = test.info().outputPath(`${name}.png`);
  await page.screenshot({ path });
  await test.info().attach(name, { path, contentType: 'image/png' });
}

for (const lang of ['ja', 'en'] as const) {
  test(`tutorial ${lang} explains four panes and waits for each purpose → operation → result transition`, async ({ page }) => {
    test.setTimeout(40_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openReaderOverview(page, lang);
    const overview = page.getByTestId('tutorial-overview');
    await expect(overview).toContainText(tutorialOverview.purpose[lang]);
    await expect(overview).toContainText(tutorialOverview.layoutNote[lang]);
    for (const pane of tutorialPanes) {
      await expect(overview).toContainText(pane.title[lang]);
      await expect(overview).toContainText(pane.description[lang]);
    }
    await expect(controls(page)).toHaveAttribute('data-status', 'ready');
    await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'learning');
    await expect(page.getByTestId('tutorial-start')).toBeVisible();
    await expect(page.getByTestId('tutorial-autoplay')).toBeVisible();

    await page.getByTestId('tutorial-start').click();
    await expectPrompt(page, 'goal-priority', lang);
    await expectUncoveredTarget(page, 'goal-up-wellbeing', 'goals');
    if (lang === 'ja') await attachScreen(page, 'tutorial-ja-purpose-operation');
    // Longer than the old 1.7-second automatic prompt: reading cannot trigger the action.
    await page.waitForTimeout(1_900);
    await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'learning');
    await expect(page.getByTestId('tutorial-result')).toHaveCount(0);

    await proceed(page).click();
    await expectResult(page, 'goal-priority', lang);
    await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'wellbeing');
    await expectUncoveredTarget(page, 'question-current', 'goals');
    if (lang === 'ja') await attachScreen(page, 'tutorial-ja-result');
    // One browser path also exceeds the old comparison timer; the unit test covers both locales' engine.
    if (lang === 'ja') await page.waitForTimeout(9_000);
    await expect(controls(page)).toHaveAttribute('data-step', 'goal-priority');
    await expect(page.getByTestId('tutorial-result')).toBeVisible();

    await proceed(page).click();
    await expectPrompt(page, 'evidence-confirmation', lang);
    await expect(target(page, 'sample-confirmed')).toHaveCount(0);
    await expect(target(page, 'candidate-tag')).toHaveValue('X-META-02');
    await expectUncoveredTarget(page, 'confirm-sample', 'goals');
    await proceed(page).click();
    await expectResult(page, 'evidence-confirmation', lang);
    await expect(target(page, 'sample-confirmed')).toContainText(lang === 'ja' ? '確認済みの例文 · 1' : 'Sample confirmed · 1');

    await proceed(page).click();
    await expectPrompt(page, 'learning-time', lang);
    await expectUncoveredTarget(page, 'conditions', 'inspector');
    await expect(target(page, 'conditions')).toHaveValue('ready');
    await expect(target(page, 'worker-approve')).toHaveCount(1);
    await proceed(page).click();
    await expectResult(page, 'learning-time', lang);
    await expect(target(page, 'conditions')).toHaveValue('missing');
    await expect(target(page, 'foothold-status')).toHaveAttribute('data-status', 'conditional_missing_resource');
    await expect(target(page, 'worker-approve')).toHaveCount(0);
  });
}

test('tutorial retains explicit action gates across Escape, language, previous step and mode re-entry', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openReaderOverview(page);
  await page.getByTestId('tutorial-start').click();
  await expectPrompt(page, 'goal-priority', 'ja');
  await page.keyboard.press('Escape');
  await controls(page).getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expectPrompt(page, 'goal-priority', 'en');
  await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'learning');
  await proceed(page).click();
  await expectResult(page, 'goal-priority', 'en');
  await proceed(page).click();
  await expectPrompt(page, 'evidence-confirmation', 'en');
  await controls(page).getByRole('button', { name: 'Previous', exact: true }).click();
  await expectPrompt(page, 'goal-priority', 'en');
  await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'learning');
  await expect(target(page, 'sample-confirmed')).toHaveCount(0);
  await controls(page).getByRole('button', { name: modeName.en.modeBack, exact: true }).click();
  await page.getByTestId('mode-selection').getByRole('button', { name: modeName.en.guided }).click();
  await expect(page.getByTestId('tutorial-overview')).toBeVisible();
  await expect(controls(page)).toHaveAttribute('data-status', 'ready');
  await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'learning');
  await expect(page.getByTestId('tutorial-result')).toHaveCount(0);
});

test('tutorial keyboard flow keeps a distant control and its result uncovered at 390 px', async ({ page }) => {
  test.setTimeout(45_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await activateByTab(page, page.getByTestId('language-selection').getByRole('button', { name: 'English', exact: true }));
  await activateByTab(page, page.getByTestId('why-start-case'));
  await activateByTab(page, page.getByTestId('mode-selection').getByRole('button', { name: modeName.en.guided }));
  await expect(page.getByTestId('tutorial-overview')).toBeVisible();
  await activateByTab(page, page.getByTestId('tutorial-start'));
  await expectPrompt(page, 'goal-priority', 'en');
  await expectUncoveredTarget(page, 'goal-up-wellbeing', 'goals');
  await attachScreen(page, 'tutorial-mobile-purpose-operation');
  await activateByTab(page, proceed(page));
  await expectResult(page, 'goal-priority', 'en');
  await expectUncoveredTarget(page, 'question-current', 'goals');
  await attachScreen(page, 'tutorial-mobile-result');
  await activateByTab(page, proceed(page));
  await expectPrompt(page, 'evidence-confirmation', 'en');
  await expectUncoveredTarget(page, 'confirm-sample', 'goals');
  await activateByTab(page, proceed(page));
  await expectResult(page, 'evidence-confirmation', 'en');
  await expectUncoveredTarget(page, 'sample-confirmed', 'goals');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('tutorial never labels an unverified comparison as a result and retry requires another explicit action', async ({ page }) => {
  const image = '**/comparisons/ja/goal-priority-after.png';
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route(image, route => route.abort());
  await openReaderOverview(page);
  await page.getByTestId('tutorial-start').click();
  await expectPrompt(page, 'goal-priority', 'ja');
  await proceed(page).click();
  await expect(controls(page)).toHaveAttribute('data-status', 'error', { timeout: 12_000 });
  await expect(controls(page)).toHaveAttribute('data-step', 'goal-priority');
  await expect(page.getByTestId('tutorial-result')).toHaveCount(0);
  await expect(page.getByTestId('guide-comparison')).toHaveCount(0);
  await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'wellbeing');
  await page.unroute(image);
  await page.getByTestId('guide-panel').getByRole('button', { name: 'この手順を再試行', exact: true }).click();
  await expectPrompt(page, 'goal-priority', 'ja');
  await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'learning');
  await proceed(page).click();
  await expectResult(page, 'goal-priority', 'ja');
});
