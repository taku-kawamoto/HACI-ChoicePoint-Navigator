import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { selectLanguage } from './entry';
import { card, chooseCatalogCase, openProposal, selectChoice } from './circle-flow';

type Language = 'ja' | 'en';
const stages = ['why', 'how', 'what', 'request', 'proposal', 'org-context', 'org-reply', 'choice', 'diagram', 'follow-up'] as const;
type Stage = typeof stages[number];

const guide = (page: Page) => page.getByTestId('circle-guide');
const screen = (page: Page) => page.getByTestId('circle-step');

async function openAutoplay(page: Page, lang: Language) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: new Date('2027-01-01T00:00:00Z') });
  await page.goto('/?model=circle');
  await selectLanguage(page, lang);
  await page.getByTestId('why-start-case').click();
  const start = page.getByTestId('enter-guided');
  await expect(start).toBeVisible();
  // Finish lazy/Suspense entry rendering before freezing the autoplay timers.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000));
  await start.click();
  await reachPhase(page, 'why', 'prompt', 'running');
  await expect(guide(page)).toHaveAttribute('data-mode', 'auto');
}

async function reachPhase(page: Page, stage: Stage, phase: 'prompt' | 'comparison', status?: string) {
  // Let layout/verification frames finish without waiting through a later autoplay stage.
  for (let attempt = 0; attempt < 80; attempt++) {
    const state = await guide(page).evaluate(element => ({
      stage: element.dataset.stage, phase: element.dataset.phase, status: element.dataset.status,
    }));
    expect(state.status).not.toBe('error');
    if (state.stage === stage && state.phase === phase && (!status || state.status === status)) return;
    await page.clock.runFor(25);
  }
  await expect(guide(page)).toHaveAttribute('data-stage', stage);
  await expect(guide(page)).toHaveAttribute('data-phase', phase);
  if (status) await expect(guide(page)).toHaveAttribute('data-status', status);
}

async function expectPositionedTarget(page: Page, stage: Stage) {
  await page.clock.runFor(32);
  const target = page.locator(`[data-circle-guide-target="${stage}"]`);
  await expect(target).toHaveCount(1);
  await expect(target).toBeVisible();
  await expect.poll(() => target.evaluate(element => {
    const box = element.getBoundingClientRect();
    const toolbar = document.querySelector('[data-testid="circle-guide"]')!.getBoundingClientRect();
    return {
      focused: element === document.activeElement || element.contains(document.activeElement),
      visible: box.left >= -1 && box.right <= innerWidth + 1
        && box.top < innerHeight - 24 && box.bottom > 1
        && (box.top >= toolbar.bottom - 2 || box.bottom <= toolbar.top + 2 || box.left >= toolbar.right - 2 || box.right <= toolbar.left + 2),
    };
  })).toEqual({ focused: true, visible: true });
}

async function recordEvidence(page: Page, lang: Language, stage: 'diagram' | 'follow-up') {
  if (process.env.HACI_CIRCLE_CAPTURE !== '1') return;
  const directory = 'test-results/circle-v11';
  await mkdir(directory, { recursive: true });
  await page.screenshot({ path: join(directory, `autodemo-${lang}-${stage}.png`), fullPage: false, animations: 'disabled' });
}

async function expectAppliedExample(page: Page, stage: Stage, lang: Language) {
  if (stage === 'why') {
    await expect(page.locator('[data-testid="worker-goal"][data-goal-id="why-01"]')).toHaveAttribute('aria-pressed', 'true');
  } else if (stage === 'how') {
    await expect(screen(page)).toHaveAttribute('data-case-id', 'UC-013');
  } else if (stage === 'what') {
    await expect(page.locator('[data-testid="worker-action"][value="UC-013-W1"]')).toBeChecked();
    await expect(page.locator('[data-testid="worker-action"]:checked')).toHaveCount(1);
  } else if (stage === 'request') {
    await expect(page.locator('[data-testid="worker-request"][value="UC-013-R2"]')).toBeChecked();
  } else if (stage === 'proposal') {
    await expect(page.getByTestId('circle-diagram')).toHaveAttribute('data-phase', 'proposal');
    await expect(page.getByTestId('proposal-share-consent')).toContainText(lang === 'ja' ? '撤回' : 'Withdraw');
  } else if (stage === 'org-context') {
    await expect(card(page, 'org-current', '1')).toHaveAttribute('aria-pressed', 'true');
  } else if (stage === 'org-reply') {
    const reply = page.locator('[data-request-id="UC-013-R1"]');
    await expect(reply.getByTestId('org-commitment')).not.toHaveValue('');
    await expect(reply.getByTestId('circle-condition-review')).toHaveAttribute('data-status', 'specified');
  } else if (stage === 'choice') {
    await expect(card(page, 'final-choice', 'proceed')).toHaveAttribute('aria-pressed', 'true');
  } else if (stage === 'diagram') {
    await expect(page.getByTestId('circle-purpose')).toHaveAttribute('data-confirmed', 'true');
    await expect(page.getByTestId('approve-organization')).toHaveCount(1);
    await expect(page.getByTestId('circle-approval-status')).toHaveAttribute('data-status', 'approved');
    await expect(page.getByTestId('circle-enrollment').getByTestId('circle-next')).toBeDisabled();
    await expect(page.getByTestId('plan-share-preview')).toHaveAttribute('data-fields', '');
  } else {
    await expect(page.getByTestId('circle-product-review')).toBeVisible();
    await expect(page.getByTestId('circle-diagram')).toHaveCount(0);
    const comparison = page.getByTestId('follow-up-comparison');
    const records = comparison.locator('[data-observation-id]');
    await expect(records).toHaveCount(2);
    const first = records.and(page.locator('[data-observation-id="UC-013-O1"]'));
    const current = records.and(page.locator('[data-observation-id="UC-013-O2"]'));
    await expect(current).toHaveAttribute('data-plan-revision', (await first.getAttribute('data-plan-revision'))!);
    await expect(current).toContainText(lang === 'ja' ? '提供したとの報告' : 'Reported delivered');
    await expect(current).toContainText(lang === 'ja' ? '変化なし・維持' : 'Unchanged · maintained');
    await expect(current).toContainText(lang === 'ja' ? '条件を変える' : 'Change conditions');
    await expect(page.getByTestId('follow-up-share-preview')).toHaveAttribute('data-fields', '');
  }
}

for (const lang of ['ja', 'en'] as const) {
  test(`EC-A04 Circle ${lang} automatically demonstrates purpose, operation and result through the circle and fictional follow-up`, async ({ page }) => {
    test.setTimeout(60_000);
    if (lang === 'en') await page.setViewportSize({ width: 390, height: 844 });
    await openAutoplay(page, lang);

    for (const [index, stage] of stages.entries()) {
      await reachPhase(page, stage, 'prompt', 'running');
      await expect(screen(page)).toHaveAttribute('data-step', stage);
      await expect(page.getByTestId('circle-guide-purpose')).not.toHaveText('');
      await expect(page.getByTestId('circle-guide-operation')).not.toHaveText('');
      await expect(page.getByTestId('circle-guide-result')).not.toBeVisible();
      await expectPositionedTarget(page, stage);

      if (lang === 'en' && stage === 'diagram') {
        await expect(page.getByTestId('circle-half-worker')).toHaveAttribute('aria-pressed', 'true');
      }
      // No step button is pressed: normal autoplay timers must perform the visible example.
      await page.clock.runFor(2_000);
      await reachPhase(page, stage, 'comparison', 'running');
      await expect(page.getByTestId('circle-guide-result')).toBeVisible();
      await expectAppliedExample(page, stage, lang);
      await expectPositionedTarget(page, stage);
      if (stage === 'diagram') {
        const figure = page.getByTestId('circle-figure');
        const toolbar = guide(page);
        expect((await figure.boundingBox())!.y).toBeGreaterThan((await toolbar.boundingBox())!.height);
        if (lang === 'en') await expect(page.getByTestId('circle-half-organization')).toHaveAttribute('aria-pressed', 'true');
        await recordEvidence(page, lang, stage);
      }
      if (index < stages.length - 1) {
        await page.clock.runFor(7_000);
        await reachPhase(page, stages[index + 1], 'prompt', 'running');
      }
    }

    await page.clock.runFor(8_000);
    await expect(guide(page)).toHaveAttribute('data-status', 'completed');
    await expect(screen(page)).toHaveAttribute('data-step', 'follow-up');
    await expectPositionedTarget(page, 'follow-up');
    await recordEvidence(page, lang, 'follow-up');
    await page.clock.runFor(120_000);
    await expect(page.getByTestId('follow-up-comparison').locator('[data-observation-id]')).toHaveCount(2);

    if (lang === 'en') {
      // Rebuilding the previous stage must clear the old observations before replaying the follow-up.
      await page.getByTestId('circle-guide-previous').click();
      await reachPhase(page, 'diagram', 'comparison', 'paused');
      await page.getByTestId('circle-half-organization').click();
      await page.getByTestId('circle-detail-05-organization').click();
      await expect(page.getByRole('dialog')).toContainText('Remove enquiry duty');
      await page.clock.runFor(12_000);
      await expect(guide(page)).toHaveAttribute('data-status', 'paused');
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('plan-share-preview')).toHaveAttribute('data-fields', '');
      await page.getByTestId('circle-guide-run').click();
      await page.clock.runFor(7_000);
      await reachPhase(page, 'follow-up', 'prompt', 'running');
      await expect(page.getByTestId('follow-up-comparison')).toHaveCount(0);
      await page.clock.runFor(2_000);
      await reachPhase(page, 'follow-up', 'comparison', 'running');
      await expectAppliedExample(page, 'follow-up', lang);
    }

    // Leaving the synthetic example starts a fresh hands-on session, including observations and consent.
    await page.getByTestId('circle-hands-switch').click();
    await expect(guide(page)).toHaveCount(0);
    await expect(screen(page)).toHaveAttribute('data-step', 'why');
    await page.clock.runFor(120_000);
    await expect(page.locator('[data-testid="worker-goal"][aria-pressed="true"]')).toHaveCount(0);
    await page.getByTestId('worker-goal').first().click();
    await page.getByTestId('circle-next').click();
    await chooseCatalogCase(page, 'UC-008');
    await page.getByTestId('circle-next').click();
    await expect(page.locator('[data-testid="worker-action"]:checked')).toHaveCount(0);
    await page.getByTestId('circle-next').click();
    await expect(page.locator('[data-testid="worker-request"]:checked')).toHaveCount(0);
    await expect(page.getByTestId('proposal-share-consent')).toHaveCount(0);
    await openProposal(page);
    await selectChoice(page, 'hold');
    await page.getByTestId('circle-next').click();
    await expect(page.getByTestId('plan-share-preview')).toHaveAttribute('data-fields', '');
    await page.getByTestId('circle-next').click();
    await expect(page.getByTestId('circle-follow-up-view')).toHaveValue('none');
    await expect(page.getByTestId('follow-up-comparison')).toHaveCount(0);
    await expect(page.getByTestId('observe-share-consent')).toHaveCount(0);
  });
}

test('Circle autoplay freezes pending actions, resumes, replays previous steps and cancels before hands-on', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await openAutoplay(page, 'en');

  // Changing from auto to manual during the prompt must cancel its already-scheduled action.
  await page.getByTestId('circle-guide-manual').check();
  await expect(guide(page)).toHaveAttribute('data-mode', 'manual');
  await expect(guide(page)).toHaveAttribute('data-status', 'paused');
  await page.clock.runFor(60_000);
  await expect(guide(page)).toHaveAttribute('data-stage', 'why');
  await expect(guide(page)).toHaveAttribute('data-phase', 'prompt');
  await expect(page.locator('[data-testid="worker-goal"][aria-pressed="true"]')).toHaveCount(0);
  await page.getByTestId('circle-guide-run').click();
  await reachPhase(page, 'why', 'comparison', 'paused');
  await expectAppliedExample(page, 'why', 'en');

  await page.getByTestId('circle-guide-manual').uncheck();
  await expect(guide(page)).toHaveAttribute('data-mode', 'auto');
  await expect(guide(page)).toHaveAttribute('data-status', 'running');
  await page.clock.runFor(8_000);
  await reachPhase(page, 'how', 'prompt', 'running');
  await page.keyboard.press('Escape');
  await expect(guide(page)).toHaveAttribute('data-status', 'paused');
  await page.clock.runFor(60_000);
  await expect(guide(page)).toHaveAttribute('data-stage', 'how');
  await expect(guide(page)).toHaveAttribute('data-phase', 'prompt');
  await expect(screen(page)).not.toHaveAttribute('data-case-id', 'UC-008');

  await page.getByTestId('circle-guide-run').click();
  await page.clock.runFor(2_000);
  await reachPhase(page, 'how', 'comparison', 'running');
  await expectAppliedExample(page, 'how', 'en');
  await page.getByTestId('circle-guide-pause').click();
  await page.getByTestId('circle-guide-previous').click();
  await reachPhase(page, 'why', 'comparison', 'paused');
  await expect(screen(page)).not.toHaveAttribute('data-case-id', 'UC-008');
  await page.clock.runFor(60_000);
  await expect(guide(page)).toHaveAttribute('data-stage', 'why');

  await page.getByTestId('circle-guide-restart').click();
  await reachPhase(page, 'why', 'prompt', 'running');
  await expect(page.locator('[data-testid="worker-goal"][aria-pressed="true"]')).toHaveCount(0);
  await page.clock.runFor(2_000);
  await reachPhase(page, 'why', 'comparison', 'running');
  await page.clock.runFor(8_000);
  await reachPhase(page, 'how', 'prompt', 'running');
  await page.getByTestId('circle-hands-switch').click();
  await page.clock.runFor(120_000);
  await expect(guide(page)).toHaveCount(0);
  await expect(screen(page)).toHaveAttribute('data-step', 'why');
  await expect(screen(page)).not.toHaveAttribute('data-case-id', 'UC-008');
  await expect(page.locator('[data-testid="worker-goal"][aria-pressed="true"]')).toHaveCount(0);
});
