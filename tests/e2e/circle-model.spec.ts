import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { selectLanguage } from './entry';

type Language = 'ja' | 'en';
type Mode = 'hands-on' | 'guided';

const step = (page: Page, id: string) => page.locator(`[data-testid="circle-step"][data-step="${id}"]`);
const next = (page: Page) => page.getByTestId('circle-next');
const request = (page: Page, id: string) => page.locator(`[data-request-id="${id}"]`);

async function enterCircle(page: Page, lang: Language = 'en', mode: Mode = 'hands-on', beforeStart?: () => Promise<void>) {
  await page.goto('/?model=circle');
  await selectLanguage(page, lang);
  await page.getByTestId('why-start-case').click();
  const start = page.getByTestId(`enter-${mode}`);
  if (beforeStart) {
    await expect(start).toBeVisible();
    await beforeStart();
  }
  await start.click();
  if (mode === 'hands-on') {
    await expect(page.getByTestId('circle-step')).toHaveAttribute('data-step', /^(intro|why)$/);
    if (await step(page, 'intro').isVisible()) await through(page, 'intro', 'why');
  }
}

async function through(page: Page, from: string, to: string) {
  await expect(step(page, from)).toBeVisible();
  await next(page).click();
  await expect(step(page, to)).toBeVisible();
}

async function chooseCase(page: Page, id: string) {
  await expect(step(page, 'how')).toBeVisible();
  const cards = await page.getByTestId('circle-case-card').count();
  expect(cards).toBeGreaterThan(0);
  expect(cards).toBeLessThanOrEqual(3);
  await page.getByTestId('case-select').selectOption(id);
  await through(page, 'how', 'what');
}

async function organizationRoute(page: Page, id: string, actions: string[], requests: string[]) {
  await enterCircle(page);
  await expect(step(page, 'why')).toBeVisible();
  await page.getByTestId('worker-goal').first().click();
  await through(page, 'why', 'how');
  await chooseCase(page, id);
  for (const action of actions) await page.getByTestId('worker-action').and(page.locator(`[value="${action}"]`)).check();
  await through(page, 'what', 'request');
  for (const selection of requests) await page.getByTestId('worker-request').and(page.locator(`[value="${selection}"]`)).check();
  await page.getByTestId('proposal-share-consent').click();
  await through(page, 'request', 'org-context');
}

async function recordEvidence(page: Page, filename: string) {
  if (process.env.HACI_CIRCLE_CAPTURE !== '1') return;
  const dir = 'docs/circle-model/reports/evidence';
  await mkdir(dir, { recursive: true });
  await page.screenshot({ path: join(dir, filename), fullPage: true, animations: 'disabled' });
}

test('CM-03–07 UC-008 keeps an early-report request separate from decision authority and response deadline', async ({ page }) => {
  await organizationRoute(page, 'UC-008', ['UC-008-W2', 'UC-008-W3'], ['UC-008-R1', 'UC-008-R2']);
  await expect(page.getByTestId('org-workload')).not.toHaveValue('3');
  await expect(page.getByTestId('org-staffing')).not.toHaveValue('3');
  await page.getByTestId('org-workload').selectOption('5');
  await expect(page.getByTestId('org-staffing')).toHaveValue('');
  await page.getByTestId('org-current').selectOption('1');
  await through(page, 'org-context', 'org-reply');

  const response = request(page, 'UC-008-R2');
  const reportRequest = 'Please report conflicting instructions early.';
  await response.getByTestId('org-request-status').selectOption('yes');
  await response.getByTestId('org-worker-request').fill(reportRequest);
  await response.getByTestId('org-free-reply').fill('Please identify the work orders that conflict.');
  await response.locator('input[data-condition="owner"]').fill('Operations lead');
  await response.locator('input[data-condition="startDate"]').fill('2027-01-12');
  await response.locator('input[data-condition="reviewDate"]').fill('2027-01-19');
  await expect(response.getByTestId('org-commitment')).toHaveValue('');
  await next(page).click();

  const choice = step(page, 'choice');
  await expect(choice).toBeVisible();
  await expect(choice).toContainText(reportRequest);
  const shown = request(page, 'UC-008-R2');
  await expect(shown.getByTestId('commitment-summary')).toHaveText('No commitment recorded');
  const assessment = shown.getByTestId('circle-condition-review');
  await expect(assessment).toHaveAttribute('data-status', 'free_unconfirmed');
  await expect(assessment.locator('[data-condition="authority"]')).toContainText('Unconfirmed');
  await expect(assessment.locator('[data-condition="responseDeadline"]')).toContainText('Unconfirmed');
  await choice.getByTestId('final-choice').selectOption('proceed');
  await choice.getByTestId('final-goal-option').selectOption('UC-008-G1');
  await expect(next(page)).toBeDisabled();
  await choice.getByTestId('final-choice').selectOption('hold');
  await next(page).click();
  const diagram = page.getByTestId('circle-diagram');
  await expect(diagram).toBeVisible();
  await expect(diagram).toContainText('WHAT');
  await expect(diagram).toContainText('HOW');
  await expect(diagram).toContainText('WHY');
  await expect(diagram).toContainText(/worker/i);
  await expect(diagram).toContainText(/department/i);
  await expect(diagram).toContainText(/candidate|proposal/i);
});

for (const id of ['UC-003', 'UC-006', 'UC-010']) {
  test(`CM-09 ${id} can finish a private path without a department agreement`, async ({ page }) => {
    await enterCircle(page, id === 'UC-003' ? 'ja' : 'en');
    await page.getByTestId('worker-goal').first().click();
    await through(page, 'why', 'how');
    await chooseCase(page, id);
    await page.getByTestId('worker-action').first().check();
    await next(page).click();
    const requestStep = step(page, 'request');
    if (await requestStep.isVisible()) await next(page).click();
    await expect(step(page, 'choice')).toBeVisible();
    await page.getByTestId('final-choice').selectOption('proceed');
    await page.getByTestId('final-goal-option').selectOption(`${id}-G1`);
    await next(page).click();
    await expect(page.getByTestId('circle-diagram')).toBeVisible();
    await expect(page.getByTestId('approve-organization')).toHaveCount(0);
    await expect(page.getByTestId('plan-share-consent')).toHaveCount(0);
  });
}

async function reachFollowUpField(page: Page, id: string) {
  for (let clicks = 0; clicks < 5; clicks++) {
    if (await page.getByTestId(id).isVisible()) return page.getByTestId(id);
    await page.getByTestId('follow-up-next').click();
  }
  await expect(page.getByTestId(id)).toBeVisible();
  return page.getByTestId(id);
}

test('CM-02/07/11–15 UC-034 keeps a possible alternative and contradictory follow-up observations distinct', async ({ page }) => {
  await organizationRoute(page, 'UC-034', ['UC-034-W1', 'UC-034-W2'], ['UC-034-R2']);
  await through(page, 'org-context', 'org-reply');
  const response = request(page, 'UC-034-R2');
  await response.getByTestId('org-request-status').selectOption('conditional');
  await response.getByTestId('org-commitment').fill('A duty can be removed after obtaining substitute coverage.');
  await response.getByTestId('org-free-reply').fill('Prioritize the remaining work before trying the shorter schedule.');
  await response.getByTestId('org-alternative').fill('Keep the current hours while checking coverage.');
  await through(page, 'org-reply', 'choice');
  await page.getByTestId('final-choice').selectOption('alternative');
  await page.getByTestId('final-alternative-option').selectOption('UC-034-R2');
  await next(page).click();

  await expect(page.getByTestId('circle-diagram')).toBeVisible();
  await expect(page.getByTestId('chosen-alternative')).toContainText('Keep the current hours while checking coverage.');
  await expect(page.getByTestId('chosen-alternative')).toContainText(/review|confirm/i);
  await through(page, 'diagram', 'follow-up');
  await page.getByTestId('open-organization-preview').click();
  const department = page.getByTestId('organization-preview');
  const beforePrivateObservation = await department.innerText();
  await department.getByRole('button', { name: 'Return to the worker side' }).click();
  await (await reachFollowUpField(page, 'circle-follow-up-view')).selectOption('both');
  await (await reachFollowUpField(page, 'follow-up-wellbeing')).selectOption('unchanged');
  await reachFollowUpField(page, 'follow-up-next-choice');
  await page.getByTestId('follow-up-record').click();
  await page.getByTestId('open-organization-preview').click();
  expect(await department.innerText()).toBe(beforePrivateObservation);
  await department.getByRole('button', { name: 'Return to the worker side' }).click();
  await expect(page.getByTestId('follow-up-phase')).toHaveValue('followup');
  await (await reachFollowUpField(page, 'follow-up-delivery-org')).selectOption('not_delivered');
  await page.getByTestId('follow-up-delivery-worker').selectOption('delivered');
  await (await reachFollowUpField(page, 'follow-up-wellbeing')).selectOption('worse');
  await page.getByTestId('follow-up-learning-activity').selectOption('not_started');
  await (await reachFollowUpField(page, 'follow-up-next-choice')).selectOption('hold');
  await page.getByTestId('follow-up-record').click();

  const followUp = page.getByTestId('follow-up-comparison');
  await expect(followUp).toBeVisible();
  await expect(followUp).toContainText(/not delivered/i);
  await expect(followUp).toContainText(/worse|deteriorat/i);
  await expect(followUp).toContainText(/not started/i);
  await expect(followUp).toContainText(/hold/i);
  await expect(followUp).toHaveAttribute('data-disagreement', 'true');
  await expect(followUp).toHaveAttribute('data-comparable', 'true');
  const baseline = followUp.locator('[data-observation-id="UC-034-O1"]');
  const latest = followUp.locator('[data-observation-id="UC-034-O2"]');
  await expect(baseline).toContainText('Unchanged');
  await expect(latest).toHaveAttribute('data-plan-revision', (await baseline.getAttribute('data-plan-revision'))!);
  await recordEvidence(page, 'uc034-follow-up-reports.png');
  await page.getByTestId('open-organization-preview').click();
  await expect(department).toContainText('Not delivered');
  await expect(department.getByTestId('follow-up-share-preview')).toHaveAttribute('data-fields', '');
  await expect(department).not.toContainText(/worse|not started|hold/i);
});

async function pressByTab(page: Page, target: Locator, key: string) {
  for (let index = 0; index < 100; index++) {
    if (await target.evaluate(element => document.activeElement === element)) {
      await page.keyboard.press(key);
      return;
    }
    await page.keyboard.press('Tab');
  }
  throw new Error(`Could not reach ${target} by Tab`);
}

test('CM-07/10/16 UC-036 can stop using the keyboard at 390px with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?model=circle');
  const chooseEnglish = page.getByTestId('language-selection').getByRole('button', { name: 'English', exact: true });
  await pressByTab(page, chooseEnglish, 'Enter');
  await pressByTab(page, page.getByTestId('why-start-case'), 'Enter');
  await pressByTab(page, page.getByTestId('enter-hands-on'), 'Enter');
  if (await step(page, 'intro').isVisible()) await pressByTab(page, next(page), 'Enter');
  await pressByTab(page, page.getByTestId('worker-goal').first(), 'Enter');
  await pressByTab(page, next(page), 'Enter');
  const catalog = page.getByTestId('case-select');
  const ids = await catalog.locator('option').evaluateAll(options =>
    options.map(option => (option as HTMLOptionElement).value).filter(id => /^UC-\d{3}$/.test(id)));
  expect(ids.sort()).toEqual(Array.from({ length: 36 }, (_, index) => `UC-${String(index + 1).padStart(3, '0')}`));
  await pressByTab(page, page.getByRole('button', { name: 'Compare all 36 cases' }), 'Enter');
  const nextThree = page.getByRole('button', { name: 'Next three', exact: true });
  for (let index = 0; index < 11; index++) await pressByTab(page, nextThree, 'Enter');
  const stopCase = page.getByTestId('circle-case-card').and(page.locator('[data-case-id="UC-036"]'));
  await pressByTab(page, stopCase.getByRole('button', { name: 'Choose this method' }), 'Enter');
  await expect(catalog).toHaveValue('UC-036');
  await pressByTab(page, next(page), 'Enter');
  const stopAction = page.getByTestId('worker-action').and(page.locator('[value="UC-036-W1"]'));
  await pressByTab(page, stopAction, 'Space');
  await expect(stopAction).toBeChecked();
  await pressByTab(page, next(page), 'Enter');
  if (await step(page, 'request').isVisible()) await pressByTab(page, next(page), 'Enter');
  await expect(step(page, 'choice')).toBeVisible();
  const choice = page.getByTestId('final-choice');
  // Native select typeahead chooses the localized option "Decline or stop".
  await pressByTab(page, choice, 'd');
  await expect(choice).toHaveValue('stop');
  await pressByTab(page, next(page), 'Enter');
  await expect(page.getByTestId('circle-diagram')).toBeVisible();
  await expect(page.getByTestId('circle-diagram')).toContainText(/stop/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 780, height: 1100 });
  await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
  await expect(page.getByTestId('circle-diagram')).toBeVisible();
  expect(await page.evaluate(() => ({
    zoom: getComputedStyle(document.documentElement).zoom,
    fits: document.documentElement.scrollWidth <= window.innerWidth,
  }))).toEqual({ zoom: '2', fits: true });
});

test('CM-01/10 guided and hands-on sessions do not share choices, and switching cases clears recorded state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: new Date('2027-01-01T00:00:00Z') });
  await enterCircle(page, 'ja', 'guided', async () => {
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000));
  });
  const guide = page.getByTestId('circle-guide');
  const runExample = page.getByTestId('circle-guide-run');
  await page.clock.runFor(100);
  await expect(guide).toHaveAttribute('data-phase', 'prompt');
  await page.getByTestId('circle-guide-manual').check();
  await expect(guide).toHaveAttribute('data-mode', 'manual');
  await expect(guide).toHaveAttribute('data-phase', 'prompt');
  await page.keyboard.press('Escape');
  await expect(guide).toHaveAttribute('data-status', 'paused');
  for (const [index, stage] of ['why', 'how', 'what', 'request', 'org-context', 'org-reply', 'choice'].entries()) {
    await expect(step(page, stage)).toBeVisible();
    await expect(guide).toHaveAttribute('data-phase', 'prompt');
    await runExample.click();
    await page.clock.runFor(100);
    await expect(guide).toHaveAttribute('data-phase', 'comparison');
    if (index < 6) {
      await runExample.click();
      await page.clock.runFor(100);
    }
  }
  await expect(page.getByTestId('final-choice')).toHaveValue('hold');
  await expect(request(page, 'UC-008-R2').getByTestId('circle-condition-review')).toHaveAttribute('data-status', 'free_unconfirmed');
  await page.getByTestId('circle-hands-switch').click();
  await expect(step(page, 'why')).toBeVisible();
  await expect(page.getByTestId('worker-goal').and(page.locator('[aria-pressed="true"]'))).toHaveCount(0);
  await page.getByTestId('worker-goal').first().click();
  await through(page, 'why', 'how');
  await chooseCase(page, 'UC-006');
  await page.getByTestId('worker-action').first().check();
  await next(page).click();
  if (await step(page, 'request').isVisible()) await next(page).click();
  await expect(step(page, 'choice')).toBeVisible();
  await page.getByTestId('final-choice').selectOption('hold');
  await next(page).click();
  await expect(page.getByTestId('circle-diagram')).toBeVisible();
  await page.getByTestId('circle-reset-case').click();
  await chooseCase(page, 'UC-031');
  await expect(page.getByTestId('worker-action').and(page.locator(':checked'))).toHaveCount(0);
  await next(page).click();
  await expect(page.getByTestId('worker-request').and(page.locator(':checked'))).toHaveCount(0);
});

test('CM-05/08/14/15 UC-008 uses explicit conditions and separate plan and follow-up scopes', async ({ page }) => {
  await organizationRoute(page, 'UC-008', ['UC-008-W2', 'UC-008-W3'], ['UC-008-R1', 'UC-008-R2']);
  await through(page, 'org-context', 'org-reply');

  const conditions = [
    { id: 'UC-008-R1', commitment: 'Remove the conflicting due date from the lower-priority assignment.',
      values: { owner: 'Scheduling lead', startDate: '2027-01-12', reviewDate: '2027-01-19', scope: 'Conflicting orders A and B' } },
    { id: 'UC-008-R2', commitment: 'Issue one priority decision for the two competing orders.',
      values: { owner: 'Operations lead', startDate: '2027-01-12', reviewDate: '2027-01-19',
        authority: 'Duty lead decides final priority', responseDeadline: 'By the end of the shift' } },
  ];
  for (const { id, commitment, values } of conditions) {
    const response = request(page, id);
    await response.getByTestId('org-request-status').selectOption('yes');
    if (id === 'UC-008-R1') await response.getByTestId('org-commitment').fill(commitment);
    for (const [field, value] of Object.entries(values)) {
      if (field === 'authority' || field === 'responseDeadline') continue;
      await response.locator(`input[data-condition="${field}"]`).fill(value);
    }
  }
  await request(page, 'UC-008-R2').getByTestId('org-worker-request').fill('Please report conflicting instructions early.');
  await through(page, 'org-reply', 'choice');
  await expect(request(page, 'UC-008-R2').getByTestId('circle-condition-review')).toHaveAttribute('data-status', 'free_unconfirmed');
  await recordEvidence(page, 'uc008-conditions-unconfirmed.png');
  await page.getByTestId('circle-back').click();
  await expect(step(page, 'org-reply')).toBeVisible();
  const r2 = request(page, 'UC-008-R2');
  await r2.getByTestId('org-commitment').fill(conditions[1].commitment);
  await r2.locator('input[data-condition="authority"]').fill(conditions[1].values.authority!);
  await r2.locator('input[data-condition="responseDeadline"]').fill(conditions[1].values.responseDeadline!);
  await through(page, 'org-reply', 'choice');
  await expect(request(page, 'UC-008-R2').getByTestId('circle-condition-review')).toHaveAttribute('data-status', 'specified');
  await expect(step(page, 'choice')).toContainText(conditions[1].commitment);
  await expect(step(page, 'choice')).toContainText('Duty lead decides final priority');
  await expect(step(page, 'choice')).toContainText('By the end of the shift');
  await page.getByTestId('final-choice').selectOption('proceed');
  await page.getByTestId('final-goal-option').selectOption('UC-008-G1');
  await recordEvidence(page, 'uc008-conditions-specified.png');
  await through(page, 'choice', 'diagram');

  await expect(page.getByTestId('approve-worker')).toBeDisabled();
  await page.getByTestId('purpose-worker').click();
  await page.getByTestId('purpose-organization').click();
  await page.getByTestId('approve-worker').click();
  await step(page, 'diagram').locator('.circle-scope input[value="goal"]').check();
  await expect(page.getByTestId('plan-share-consent')).toBeDisabled();
  await page.getByTestId('approve-organization').click();
  const plan = page.getByTestId('plan-share-preview');
  await expect(plan).toHaveAttribute('data-fields', '');
  await page.getByTestId('plan-share-consent').click();
  await expect(plan).toHaveAttribute('data-fields', 'goal');
  await page.getByTestId('plan-share-recipient').selectOption('hr');
  await expect(plan).toHaveAttribute('data-fields', '');

  await through(page, 'diagram', 'follow-up');
  await (await reachFollowUpField(page, 'circle-follow-up-view')).selectOption('learning');
  await (await reachFollowUpField(page, 'follow-up-delivery-org')).selectOption('delivered');
  await page.getByTestId('follow-up-delivery-worker').selectOption('delivered');
  await (await reachFollowUpField(page, 'follow-up-learning-activity')).selectOption('started');
  await (await reachFollowUpField(page, 'follow-up-next-choice')).selectOption('continue');
  await page.getByTestId('follow-up-record').click();
  const observation = page.getByTestId('follow-up-share-preview');
  await expect(observation).toHaveAttribute('data-fields', '');
  await step(page, 'follow-up').locator('.circle-scope input[value="milestone"]').check();
  await page.getByTestId('observe-share-consent').click();
  await expect(observation).toHaveAttribute('data-fields', 'milestone');
  await expect(observation).toContainText('Reviewed material or a procedure');

  await (await reachFollowUpField(page, 'follow-up-learning-activity')).selectOption('reusable');
  await (await reachFollowUpField(page, 'follow-up-next-choice')).selectOption('hold');
  await page.getByTestId('follow-up-record').click();
  await expect(page.getByTestId('observation-select')).toHaveValue('UC-008-O2');
  await expect(observation).toHaveAttribute('data-fields', '');
  await page.getByTestId('open-organization-preview').click();
  const department = page.getByTestId('organization-preview');
  await expect(department.getByTestId('follow-up-share-preview')).toHaveAttribute('data-fields', 'milestone');
  await expect(department).toContainText('Reviewed material or a procedure');
  await expect(department).not.toContainText('Kept a reusable procedure or example');
});
