import { expect, test, type Page } from '@playwright/test';
import { tourSteps } from '../../src/demo/tourScript';
import { enterMode, modeName, selectLanguage, startRepresentativeCase } from './entry';

type Language = 'ja' | 'en';
const exact = { exact: true } as const;
const target = (page: Page, id: string) => page.locator(`[data-demo-target="${id}"]`);
const recap = (page: Page) => page.getByTestId('case-summary');
const decision = (page: Page, name: string) => page.getByRole('button', { name, ...exact });
const guide = (page: Page) => page.getByTestId('guide-controls');
const copy = {
  ja: {
    hold: '保留', reject: '却下', decline: '追加支援を使わない', withdraw: '合意を撤回',
    wellbeing: 'ウェルビーイング', followUpGap: '部署は約束した勤務内の学習枠を提供しなかった',
    jump: '操作箇所へ', reopen: '操作案内を再表示',
    detail: 'ケースの説明を読む', holdCoordinates: /座標保留|座標表示を保留/u, noSharing: /共有項目なし/u,
  },
  en: {
    hold: 'Hold', reject: 'Reject', decline: 'Decline additional support', withdraw: 'Withdraw agreement',
    wellbeing: 'Wellbeing', followUpGap: 'The department did not provide the promised learning time during work hours',
    jump: 'Go to the control', reopen: 'Show hands-on instructions',
    detail: 'Read case explanation', holdCoordinates: /coordinates on hold|coordinate.*withheld/i, noSharing: /no shar|not shared|nothing.*shared/i,
  },
} as const;

async function approveBoth(page: Page) {
  await target(page, 'tab-foothold').click();
  await target(page, 'worker-approve').click();
  await expect(target(page, 'foothold-status')).toHaveAttribute('data-status', 'ready_for_approval');
  await target(page, 'open-organization').click();
  await target(page, 'organization-approve').click();
  await target(page, 'return-worker').click();
  await expect(target(page, 'foothold-status')).toHaveAttribute('data-status', 'approved');
}

async function openRecap(page: Page, mode: 'hands-on' | 'auto', status: string) {
  await page.getByTestId('case-recap').click();
  const card = recap(page);
  await expect(card).toHaveAttribute('data-case-id', 'development-demo-01');
  await expect(card).toHaveAttribute('data-mode', mode);
  await expect(card).toHaveAttribute('data-decision', status);
  await expect(card).toHaveAttribute('data-session-id', /\S/u);
  await expect(card).toHaveAttribute('data-revision', /^[1-9]\d*$/u);
  for (const heading of ['WHY', 'HOW', 'WHAT']) await expect(card).toContainText(heading);
  return card;
}

for (const lang of ['ja', 'en'] as const) {
  test(`WD-01/02/04/06/07/09 ${lang} journey and on-hold candidate explanations`, async ({ page, baseURL }) => {
    const c = copy[lang];
    const origin = new URL(baseURL!).origin;
    if (lang === 'en') {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
    }
    const nonStaticRequests: string[] = [];
    page.on('request', request => {
      const url = new URL(request.url());
      if (['http:', 'https:'].includes(url.protocol) && (url.origin !== origin || request.method() !== 'GET')) {
        nonStaticRequests.push(`${request.method()} ${url.href}`);
      }
    });
    await page.goto('/');
    await expect(page.getByTestId('language-selection')).toBeVisible();
    await expect(page.getByTestId('mode-selection')).toHaveCount(0);
    await selectLanguage(page, lang);
    const why = page.locator('[data-stage="why-how-what"]');
    for (const heading of ['WHY', 'HOW', 'WHAT']) await expect(why).toContainText(heading);
    await startRepresentativeCase(page);
    const introductoryDialogue = page.getByTestId('representative-dialogues');
    await introductoryDialogue.locator('summary').click();
    await expect(introductoryDialogue).toHaveAttribute('open', '');
    await page.getByTestId('mode-selection').getByRole('button', { name: modeName[lang].hands }).click();
    const instructions = page.getByTestId('hands-on-coach');
    const currentResult = instructions.getByTestId('hands-on-result');
    const initial = await currentResult.innerText();
    await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'learning');
    await instructions.getByRole('button', { name: c.jump, ...exact }).click();
    await expect(target(page, 'goal-up-wellbeing')).toBeFocused();
    await target(page, 'goal-up-wellbeing').click();
    await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'wellbeing');
    await expect(currentResult).not.toHaveText(initial);
    await page.keyboard.press('Escape');
    await expect(currentResult).toHaveCount(0);
    const reopen = instructions.getByRole('button', { name: c.reopen, ...exact });
    await expect(reopen).toBeFocused();
    await reopen.press('Enter');
    await expect(currentResult).not.toHaveText(initial);
    if (lang === 'en') {
      await expect(instructions).toContainText('Purpose');
      await expect(instructions).toContainText('Action');
      await instructions.getByRole('button', { name: 'Next', ...exact }).click();
      await expect(instructions).toContainText('Under what conditions could we try this?');
      await instructions.getByRole('button', { name: c.jump, ...exact }).click();
      await expect(target(page, 'conditions')).toBeFocused();
      await target(page, 'conditions').selectOption('missing');
      await expect(currentResult).toContainText('Conditional · resource unconfirmed');
      await target(page, 'conditions').selectOption('ready');
    }
    await target(page, 'tab-sharing').click();
    await decision(page, c.decline).click();
    await target(page, 'tab-foothold').click();
    await decision(page, c.hold).click();

    const actual = await openRecap(page, 'hands-on', 'held');
    await expect(actual).toContainText(c.wellbeing);
    await expect(actual.getByTestId('summary-sharing')).toHaveAttribute('data-current-fields', '');
    await expect(actual.getByTestId('summary-sharing')).toContainText(c.noSharing);
    await expect(actual.getByTestId('representative-follow-up')).toHaveCount(0);
    const comparisons = actual.getByTestId('live-comparison');
    await expect(comparisons).toHaveCount(4);
    await expect(actual.locator('[data-comparison="priority"]')).toHaveAttribute('data-changed', 'true');
    await expect(actual.locator('[data-comparison="sharing"]')).toHaveAttribute('data-changed', 'false');
    const recordings = actual.locator('.recorded-link');
    await recordings.locator('summary').click();
    const frames = recordings.getByRole('img');
    await expect(frames).toHaveCount(8);
    const sources = await frames.evaluateAll(images => images.map(image => image.getAttribute('src')));
    expect(sources.map(src => src?.split('/').slice(-2).join('/'))).toEqual(
      ['goal-priority', 'learning-time', 'same-revision', 'consent-preview'].flatMap(id =>
        ['before', 'after'].map(phase => `${lang}/${id}-${phase}.png`)),
    );

    await page.getByTestId('view-candidates').click();
    const gallery = page.getByTestId('candidate-gallery');
    await expect(gallery).toBeVisible();
    const cards = gallery.getByTestId('candidate-card');
    await expect(cards).toHaveCount(36);
    const caseIds = await cards.evaluateAll(entries => entries.map(entry => entry.getAttribute('data-case-id')).sort());
    expect(caseIds).toEqual(Array.from({ length: 36 }, (_, i) => `UC-${String(i + 1).padStart(3, '0')}`));
    for (const id of ['UC-001', 'UC-036']) {
      const candidate = gallery.locator(`[data-case-id="${id}"]`);
      await candidate.getByText(c.detail, exact).click();
      await expect(candidate.getByTestId('candidate-dialogue')).toBeVisible();
      await expect(candidate.getByTestId('coordinate-hold')).toContainText(c.holdCoordinates);
      expect(await candidate.getByTestId('candidate-sources').locator('a[href^="https://"]').count()).toBeGreaterThan(0);
      await expect(candidate.locator('canvas,textarea,input[type="text"]')).toHaveCount(0);
    }
    await page.getByTestId('followup-why').click();
    const followUp = page.getByTestId('follow-up-why');
    await expect(followUp).toBeVisible();
    await expect(followUp.getByTestId('follow-up-resource-gap')).toContainText(c.followUpGap);
    await expect(followUp.getByTestId('follow-up-study').locator('li')).toHaveCount(4);
    if (lang === 'en') expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    expect(nonStaticRequests).toEqual([]);
  });
}

test('WD-03/08 guided Escape and reopen preserve the choice boundary, and the recap stays isolated from hands-on', async ({ page }) => {
  test.setTimeout(45_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await enterMode(page, 'en');
  const initialHandsOn = await openRecap(page, 'hands-on', 'ready_for_approval');
  const handsOnSession = await initialHandsOn.getAttribute('data-session-id');
  await page.getByTestId('return-to-case').click();
  await decision(page, modeName.en.modeBack).click();
  await page.getByTestId('mode-selection').getByRole('button', { name: modeName.en.guided }).click();
  await expect(page.getByTestId('tutorial-overview')).toBeVisible();
  await page.getByTestId('tutorial-start').click();
  await expect(guide(page)).toHaveAttribute('data-phase', 'prompt');
  await page.keyboard.press('Escape');
  await expect(guide(page)).toHaveAttribute('data-status', 'paused');
  await expect(target(page, 'question-current')).toHaveAttribute('data-goal', 'learning');
  await page.getByTestId('tutorial-close').click();
  await expect(page.getByTestId('guide-panel')).toHaveCount(0);
  const reopen = page.getByTestId('tutorial-reopen');
  await expect(reopen).toBeFocused();
  await reopen.press('Enter');
  await expect(page.getByTestId('tutorial-continue')).toBeFocused();

  const proceed = page.getByTestId('tutorial-continue');
  for (const [index, step] of tourSteps.slice(0, 6).entries()) {
    await expect(guide(page)).toHaveAttribute('data-step', step.id);
    await expect(guide(page)).toHaveAttribute('data-phase', 'prompt');
    await expect(page.getByTestId('tutorial-purpose')).toBeVisible();
    await expect(page.getByTestId('tutorial-operation')).toBeVisible();
    await proceed.click();
    await expect(guide(page)).toHaveAttribute('data-phase', 'comparison');
    await expect(page.getByTestId('tutorial-result')).toBeVisible();
    if (index < 5) await proceed.click();
  }
  await expect(target(page, 'share-json')).toHaveAttribute('data-fields', 'goal,milestone,reviewDate');
  const guided = await openRecap(page, 'auto', 'approved');
  const guidedSession = await guided.getAttribute('data-session-id');
  await expect(guided.locator('[data-comparison="sharing"]')).toHaveAttribute('data-changed', 'true');
  await expect(guided.getByTestId('summary-sharing')).toHaveAttribute('data-current-fields', 'goal,milestone,reviewDate');
  const followUpExample = guided.getByTestId('representative-follow-up');
  await followUpExample.locator('summary').click();
  await expect(followUpExample).toContainText('The planned time was not available.');

  await page.getByTestId('return-to-case').click();
  await guide(page).getByRole('button', { name: 'Switch to hands-on', ...exact }).click();
  const handsOn = await openRecap(page, 'hands-on', 'ready_for_approval');
  await expect(handsOn).toHaveAttribute('data-session-id', handsOnSession!);
  expect(await handsOn.getAttribute('data-session-id')).not.toBe(guidedSession);
  await expect(handsOn.getByTestId('summary-sharing')).toContainText(copy.en.noSharing);
  await expect(handsOn.locator('[data-comparison="sharing"]')).toHaveAttribute('data-changed', 'false');
});

for (const outcome of ['missing', 'rejected', 'revoked'] as const) {
  test(`WD-08 recap accurately displays ${outcome} and keeps gallery available`, async ({ page }) => {
    await enterMode(page, 'en');
    if (outcome === 'revoked') {
      await approveBoth(page);
      await decision(page, copy.en.withdraw).click();
    } else {
      await target(page, 'tab-foothold').click();
      if (outcome === 'missing') await target(page, 'conditions').selectOption('missing');
      else await decision(page, copy.en.reject).click();
    }
    const state = outcome === 'missing' ? 'conditional_missing_resource' : outcome;
    await expect(target(page, 'foothold-status')).toHaveAttribute('data-status', state);
    const actual = await openRecap(page, 'hands-on', state);
    await expect(actual.getByTestId('summary-sharing')).toContainText(copy.en.noSharing);
    await expect(page.getByTestId('view-candidates')).toBeEnabled();
    if (outcome === 'missing') {
      await expect(actual.locator('[data-comparison="resources"]')).toHaveAttribute('data-changed', 'true');
      await page.getByTestId('return-to-case').click();
      await expect(target(page, 'worker-approve')).toHaveCount(0);
      await decision(page, copy.en.hold).click();
      const held = await openRecap(page, 'hands-on', 'held');
      await expect(held.locator('[data-comparison="resources"]')).toContainText('Unconfirmed');
      await expect(held.getByTestId('representative-follow-up')).toHaveCount(0);
    }
  });
}

test('WD-05/08 support changes create a new revision, reset approval, and invalidate scoped sharing', async ({ page }) => {
  await enterMode(page, 'en');
  await approveBoth(page);
  await target(page, 'tab-sharing').click();
  await target(page, 'share-recipient').selectOption('manager');
  await target(page, 'grant-share').click();
  await expect(target(page, 'share-json')).toHaveAttribute('data-fields', 'goal,milestone,reviewDate');
  await target(page, 'share-purpose').selectOption('follow_up');
  await expect(target(page, 'share-json')).toHaveAttribute('data-fields', '');
  await target(page, 'share-purpose').selectOption('development');
  await expect(target(page, 'share-json')).toHaveAttribute('data-fields', 'goal,milestone,reviewDate');
  const initialRevision = await target(page, 'share-version').innerText();

  await target(page, 'support-internal_ai').check();
  await expect(target(page, 'share-version')).not.toHaveText(initialRevision);
  await expect(target(page, 'share-json')).toHaveAttribute('data-fields', '');
  await expect(target(page, 'download-json')).toBeDisabled();
  await expect(target(page, 'grant-share')).toBeDisabled();
  const actual = await openRecap(page, 'hands-on', 'ready_for_approval');
  const nextRevision = String(Number(initialRevision.slice(1)) + 1);
  await expect(actual).toHaveAttribute('data-revision', nextRevision);
  await expect(actual.getByTestId('summary-sharing')).toContainText('Consent belongs to an earlier revision');
  await expect(actual.getByTestId('summary-sharing')).toContainText(copy.en.noSharing);
  await page.getByTestId('return-to-case').click();
  await approveBoth(page);
  await target(page, 'tab-sharing').click();
  await target(page, 'share-recipient').selectOption('manager');
  await expect(target(page, 'share-json')).toHaveAttribute('data-fields', '');
  await target(page, 'grant-share').click();
  const revised = await openRecap(page, 'hands-on', 'approved');
  await expect(revised).toHaveAttribute('data-revision', nextRevision);
  await expect(revised.getByTestId('summary-sharing')).toHaveAttribute('data-current-fields', 'goal,milestone,reviewDate');
});
