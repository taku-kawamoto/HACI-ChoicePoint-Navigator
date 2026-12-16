import { expect, test, type Locator, type Page } from '@playwright/test';
import { selectLanguage } from './entry';
import { chooseCatalogCase, completeContext, fillOptionalNotes, openProposal, replyToRequest, selectChoice } from './circle-flow';

type Language = 'ja' | 'en';
const next = (page: Page) => page.getByTestId('circle-next');
const nextWhat = (page: Page, side: 'worker' | 'organization') => page.getByTestId(`circle-${side}-next`);

// Scope to the opened dialog. A separate copy exists for printing.
async function inspectDecision(page: Page, side: 'worker' | 'organization', check: (evidence: Locator) => Promise<void>) {
  await page.getByTestId(`circle-detail-05-${side}`).click();
  const dialog = page.getByTestId('circle-detail');
  const evidence = dialog.getByTestId(`circle-evidence-05-${side}`);
  await expect(evidence).toBeVisible();
  await check(evidence);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
}

async function chooseActions(page: Page, lang: Language, id: string, actions: string[]) {
  await page.goto('/?model=circle');
  await selectLanguage(page, lang);
  await page.getByTestId('why-start-case').click();
  await page.getByTestId('enter-hands-on').click();
  await page.getByTestId('worker-goal').first().click();
  await next(page).click();
  await chooseCatalogCase(page, id);
  await next(page).click();
  for (const action of actions) {
    await page.getByTestId('worker-action').and(page.locator(`[value="${action}"]`)).check();
  }
}

const copy = {
  ja: {
    privateLabel: '記録も共有もしない', workLabel: '条件を理解し学習は未定',
    privateGoal: '今回は記録せず、共有もしない', privateAction: '残したい気づきだけ手元に書く',
    workGoal: '勤務条件を理解し、学ぶかはまだ決めない', workAction: '提示された勤務条件を比べる',
    learning: '余白があれば小さな学習を試す',
  },
  en: {
    privateLabel: 'No record or sharing', workLabel: 'Check terms, leave study open',
    privateGoal: 'Finish without a record or sharing', privateAction: 'Keep only the reflections I want',
    workGoal: 'Understand work conditions and leave learning open', workAction: 'Compare proposed work conditions',
    learning: 'Try a short learning task if capacity remains',
  },
};

for (const lang of ['ja', 'en'] as const) {
  test(`CM-07 ${lang}: UC-003 can replace writing with a no-record goal`, async ({ page }) => {
    await chooseActions(page, lang, 'UC-003', ['UC-003-W1']);
    const initialNote = 'Fictional initial note: I considered keeping a reflection.';
    await fillOptionalNotes(page, initialNote);
    await next(page).click();
    await expect(page.getByTestId('circle-no-share')).toBeChecked();
    await openProposal(page);
    await selectChoice(page, 'proceed', 'UC-003-G2');
    await next(page).click();

    const verifyPrivateChoice = async (evidence: Locator) => {
      await expect(evidence).toContainText(copy[lang].privateGoal);
      await expect(evidence).not.toContainText(copy[lang].privateAction);
      await expect(evidence).not.toContainText(initialNote);
    };
    await expect(nextWhat(page, 'worker')).toContainText(copy[lang].privateLabel);
    await expect(nextWhat(page, 'worker')).not.toContainText(initialNote);
    await inspectDecision(page, 'worker', verifyPrivateChoice);
    const initial = page.getByTestId('circle-initial-intent');
    await initial.locator('summary').click();
    await expect(initial).toContainText(copy[lang].privateAction);
    await expect(initial).toContainText(initialNote);
    await expect(page.getByTestId('approve-organization')).toHaveCount(0);
    await expect(page.getByTestId('plan-share-consent')).toHaveCount(0);

    await next(page).click();
    await page.getByTestId('circle-view-plan').click();
    await expect(nextWhat(page, 'worker')).toContainText(copy[lang].privateLabel);
    await inspectDecision(page, 'worker', verifyPrivateChoice);
  });

  test(`CM-07/08 ${lang}: UC-034 defers learning in both the circle and shared plan`, async ({ page }) => {
    await chooseActions(page, lang, 'UC-034', ['UC-034-W2', 'UC-034-W3']);
    await next(page).click();
    for (const id of ['UC-034-R1', 'UC-034-R2', 'UC-034-R3']) {
      await page.getByTestId('worker-request').and(page.locator(`[value="${id}"]`)).check();
    }
    await openProposal(page, true);
    await completeContext(page);
    const commitments = [
      'Explain pay and policy terms for the shorter schedule.',
      'Remove task B and arrange cover for that work.',
      'Provide a short learning module during working hours.',
    ];
    for (const [index, commitment] of commitments.entries()) {
      await replyToRequest(page, `UC-034-R${index + 1}`, {
        status: 'yes', commitment, owner: 'Fictional department lead',
        startDate: '2027-01-12', reviewDate: '2027-01-19', scope: 'Fictional shorter-hours arrangement',
      });
    }
    await selectChoice(page, 'proceed', 'UC-034-G1');
    await next(page).click();

    await expect(nextWhat(page, 'worker')).toContainText(copy[lang].workLabel);
    await inspectDecision(page, 'worker', async evidence => {
      await expect(evidence).toContainText(copy[lang].workGoal);
      await expect(evidence).toContainText(copy[lang].workAction);
      await expect(evidence).not.toContainText(copy[lang].learning);
    });
    await expect(nextWhat(page, 'organization').locator('strong')).toHaveCount(2);
    await inspectDecision(page, 'organization', async evidence => {
      await expect(evidence).toContainText(commitments[0]);
      await expect(evidence).toContainText(commitments[1]);
      await expect(evidence).not.toContainText(commitments[2]);
    });

    await page.getByTestId('purpose-worker').click();
    await page.getByTestId('purpose-organization').click();
    await page.getByTestId('approve-worker').click();
    await page.getByTestId('approve-organization').click();
    await page.getByTestId('plan-sharing-details').click();
    for (const field of ['goal', 'conditions', 'deliverable']) {
      await page.locator(`.circle-scope input[value="${field}"]`).check();
    }
    await page.getByTestId('plan-share-consent').click();
    const shared = page.getByTestId('plan-share-preview');
    await expect(shared).toContainText(copy[lang].workGoal);
    await expect(shared).toContainText(copy[lang].workAction);
    await expect(shared).toContainText(commitments[0]);
    await expect(shared).toContainText(commitments[1]);
    await expect(shared).not.toContainText(copy[lang].learning);
    await expect(shared).not.toContainText(commitments[2]);
  });
}

for (const choice of ['hold', 'stop', 'change', 'alternative'] as const) {
  test(`CM-07: ${choice} keeps a goal as a candidate without adopting its actions`, async ({ page }) => {
    await chooseActions(page, 'en', 'UC-034', ['UC-034-W3']);
    await next(page).click();
    await openProposal(page);
    await selectChoice(page, choice, 'UC-034-G2');
    await next(page).click();

    await expect(nextWhat(page, 'worker')).toContainText('Candidate');
    await inspectDecision(page, 'worker', async evidence => {
      await expect(evidence).toContainText('Candidate goal');
      await expect(evidence).toContainText('Try a small activity within confirmed conditions');
      await expect(evidence).not.toContainText(copy.en.learning);
      if (choice === 'change' || choice === 'alternative') {
        await expect(evidence).toContainText('Department review pending');
      }
    });
    await expect(page.getByTestId('approve-organization')).toHaveCount(0);
    await expect(page.locator('.circle-scope input[type="checkbox"]')).toHaveCount(0);
    await expect(page.getByTestId('plan-share-preview')).toHaveAttribute('data-fields', '');
  });
}
