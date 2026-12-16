import { expect, test, type Page } from '@playwright/test';
import { selectLanguage } from './entry';
import { chooseCatalogCase, openProposal, selectChoice } from './circle-flow';

const copy = {
  en: {
    questionSettings: 'Question and reference period',
    wellbeingQuestion: 'Wellbeing to review (workload, rest or work–life fit)',
    learningQuestion: 'Learning or coordination to review (trying a task or keeping a procedure)',
    period: 'Reference period for comparison',
    evidence: 'Evidence and reporting source (optional)',
    artifact: 'Procedure or example kept (optional)',
    workerDelivery: 'Worker’s view of delivery',
    wellbeing: 'Wellbeing',
    delivered: 'Reported delivered',
    notDelivered: 'Not delivered',
    maintained: 'Unchanged · maintained',
    returnToWorker: 'Return to the worker side',
    withdraw: 'Withdraw consent',
    noSharedFields: 'No shared fields',
  },
  ja: {
    questionSettings: '観点と対象期間の版',
    wellbeingQuestion: '確認するウェルビーイング（例 · 負担、休息、生活との両立）',
    learningQuestion: '確認する学習・調整（例 · 一件を試す、手順を残す）',
    period: '比較に使う対象期間',
    evidence: '根拠と報告元（任意）',
    artifact: '残った手順・作例（任意）',
    workerDelivery: '本人から見た実施',
    wellbeing: 'ウェルビーイング',
    delivered: '提供したとの報告',
    notDelivered: '条件未提供',
    maintained: '変化なし・維持',
    returnToWorker: 'デモの本人側へ戻る',
    withdraw: '同意を撤回',
    noSharedFields: '共有項目なし',
  },
} as const;

type Language = keyof typeof copy;

async function openFollowUp(page: Page, lang: Language) {
  await page.goto('/?model=circle');
  await selectLanguage(page, lang);
  await page.getByTestId('why-start-case').click();
  await page.getByTestId('enter-hands-on').click();
  await page.getByTestId('worker-goal').first().click();
  await page.getByTestId('circle-next').click();
  await chooseCatalogCase(page, 'UC-034');
  await page.getByTestId('circle-next').click();
  await page.getByTestId('circle-next').click();
  await openProposal(page);
  await selectChoice(page, 'hold');
  await page.getByTestId('circle-next').click();
  await page.getByTestId('circle-next').click();
  await expect(page.getByTestId('circle-step')).toHaveAttribute('data-step', 'follow-up');
}

async function recordObservation(page: Page, lang: Language, delivery: 'delivered' | 'not_delivered' | 'unknown', first = false) {
  await page.getByTestId('follow-up-delivery-org').selectOption(delivery);
  await page.getByTestId('follow-up-delivery-worker').selectOption(first ? 'delivered' : 'not_delivered');
  await page.getByTestId('follow-up-next').click();
  await page.getByTestId('follow-up-wellbeing').selectOption(first ? 'unchanged' : 'worse');
  await page.getByTestId('follow-up-learning-activity').selectOption(first ? 'started' : 'not_started');
  await page.getByLabel(copy[lang].evidence, { exact: true }).fill('PRIVATE_EVIDENCE');
  await page.getByLabel(copy[lang].artifact, { exact: true }).fill('PRIVATE_ARTIFACT');
  await page.getByTestId('follow-up-next').click();
  await page.getByTestId('follow-up-next-choice').selectOption(first ? 'continue' : 'hold');
  await page.getByTestId('follow-up-record').click();
}

for (const lang of ['en', 'ja'] as const) {
  test(`CM-13/14/15 ${lang} keeps each shared observation with its own report and hides newer private observations`, async ({ page }) => {
    const text = copy[lang];
    await openFollowUp(page, lang);
    await page.getByTestId('circle-follow-up-view').selectOption('both');
    await page.getByText(text.questionSettings, { exact: true }).click();
    await page.getByLabel(text.wellbeingQuestion, { exact: true }).fill('Workload at the first observation');
    await page.getByLabel(text.learningQuestion, { exact: true }).fill('PRIVATE_LEARNING_QUESTION');
    await page.getByLabel(text.period, { exact: true }).fill('First seven shifts');
    await recordObservation(page, lang, 'delivered', true);
    await page.locator('.circle-scope input[value="conditions"]').check();
    await page.locator('.circle-scope input[value="goal"]').check();
    await page.getByTestId('observe-share-consent').click();

    // Each observation's two delivery reports agree. Only the first personal record is shared.
    await page.getByLabel(text.wellbeingQuestion, { exact: true }).fill('PRIVATE_NEW_WELLBEING_QUESTION');
    await page.getByLabel(text.period, { exact: true }).fill('PRIVATE_NEW_PERIOD');
    await recordObservation(page, lang, 'not_delivered');
    await expect(page.getByTestId('observation-select')).toHaveValue('UC-034-O2');
    await expect(page.getByTestId('follow-up-share-preview')).toHaveAttribute('data-fields', '');
    await page.getByTestId('open-organization-preview').click();

    const department = page.getByTestId('organization-preview');
    const shared = department.getByTestId('follow-up-share-preview');
    const latestOwnReport = department.getByTestId('department-latest-delivery');
    await expect(shared).toContainText('UC-034-O1');
    await expect(shared).toContainText('2027-01-04');
    await expect(shared).toContainText('First seven shifts');
    await expect(shared.locator('dt').filter({ hasText: text.workerDelivery })).toHaveText(text.workerDelivery);
    await expect(shared.locator('dt').filter({ hasText: text.wellbeing })).toHaveText(text.wellbeing);
    await expect(shared).toContainText(text.maintained);
    await expect(shared.getByTestId('shared-department-delivery')).toHaveText(text.delivered);
    await expect(shared).not.toContainText(text.notDelivered);
    await expect(latestOwnReport).toContainText('2027-01-31');
    await expect(latestOwnReport).toContainText(text.notDelivered);
    for (const privateText of ['UC-034-O2', 'PRIVATE_NEW_PERIOD', 'PRIVATE_NEW_WELLBEING_QUESTION',
      'PRIVATE_LEARNING_QUESTION', 'PRIVATE_EVIDENCE', 'PRIVATE_ARTIFACT']) {
      expect(await department.innerHTML()).not.toContain(privateText);
    }

    // A further private observation without a new department report must not reveal its existence.
    const beforeAnotherPrivateRecord = await department.innerHTML();
    await department.getByRole('button', { name: text.returnToWorker, exact: true }).click();
    await recordObservation(page, lang, 'unknown');
    await expect(page.getByTestId('observation-select')).toHaveValue('UC-034-O3');
    await page.getByTestId('open-organization-preview').click();
    expect(await department.innerHTML()).toBe(beforeAnotherPrivateRecord);

    await department.getByRole('button', { name: text.returnToWorker, exact: true }).click();
    await page.getByTestId('observation-select').selectOption('UC-034-O1');
    await page.locator('.circle-scope').getByRole('button', { name: text.withdraw, exact: true }).click();
    await page.getByTestId('open-organization-preview').click();
    await expect(shared).toHaveAttribute('data-fields', '');
    await expect(shared).toContainText(text.noSharedFields);
    await expect(department).not.toContainText('UC-034-O1');
    await expect(department).not.toContainText('First seven shifts');
    await expect(latestOwnReport).toContainText('2027-01-31');
    await expect(latestOwnReport).toContainText(text.notDelivered);
  });
}
