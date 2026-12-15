import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { enterMode } from './entry';

const exact = { exact: true } as const;

function step(page: Page, name: string) {
  return page.getByRole('button', { name, ...exact });
}

const recipient = (page: Page) => page.getByRole('combobox', { name: /^共有相手/u });
const rolePreview = (page: Page) => page.getByRole('combobox', { name: /^権限プレビュー/u });
const jsonPreview = (page: Page) => page.getByLabel('共有JSONの確認', exact);
const shareField = (page: Page, name: string) =>
  page.getByRole('group', { name: '共有項目', ...exact }).getByRole('checkbox', { name, ...exact });

async function selectFields(page: Page, names: readonly string[]) {
  const group = page.getByRole('group', { name: '共有項目', ...exact });
  for (const box of await group.getByRole('checkbox').all()) await box.uncheck();
  for (const name of names) await shareField(page, name).check();
}

async function approveBoth(page: Page) {
  await enterMode(page);
  await step(page, '根拠を見る').click();
  await expect(page.getByRole('heading', { name: '架空データの根拠', ...exact })).toBeVisible();
  await step(page, '足場を比較').click();
  await step(page, '本人として承認').click();
  await expect(step(page, '本人承認済み')).toBeDisabled();
  await step(page, '組織の折衝画面を開く').click();
  await expect(page.getByRole('heading', { name: '部署の折衝', ...exact })).toBeVisible();
  await step(page, '部署としてこの版を承認').click();
  await expect(step(page, '部署承認済み')).toBeDisabled();
  await step(page, '本人に戻る').click();
  await expect(page.getByText('双方が同じ版を承認', exact)).toBeVisible();
  await step(page, '支援・共有プレビュー').click();
  await expect(page.getByRole('heading', { name: '同意と共有のプレビュー', ...exact })).toBeVisible();
}

async function setPrivateAnswer(page: Page, marker: string) {
  await page.getByLabel('架空の回答', exact).fill(marker);
  await step(page, '根拠候補を抽出').click();
  await expect(page.getByText('未分類・採点なし', exact)).toBeVisible();
  await expect(page.locator('q')).toHaveText(marker);
}

async function readDownload(page: Page, label: 'JSON' | 'Markdown') {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    step(page, label).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(label === 'JSON' ? /\.json$/u : /\.md$/u);
  return readFile(await download.path(), 'utf8');
}

async function expectOutputBlocked(page: Page) {
  await expect(step(page, 'JSON')).toBeDisabled();
  await expect(step(page, 'Markdown')).toBeDisabled();
  await expect(jsonPreview(page).locator('pre')).toHaveCount(0);
}

test('T14 unregistered worker evidence remains out of role views and downloaded JSON and Markdown', async ({ page }) => {
  const marker = ['qa', 'unregistered', 'sensitive', 'answer', '8147'].join('-');
  await approveBoth(page);
  await recipient(page).selectOption('manager');
  await selectFields(page, ['目標', 'マイルストーン']);
  await step(page, 'この項目の共有に同意').click();
  await setPrivateAnswer(page, marker);

  const preview = jsonPreview(page).locator('pre');
  await expect(preview).toContainText('"goal"');
  await expect(preview).not.toContainText(marker);

  const json = await readDownload(page, 'JSON');
  const markdown = await readDownload(page, 'Markdown');
  expect(Object.keys(JSON.parse(json)).sort()).toEqual(['goal', 'milestone']);
  expect(markdown.match(/^- [a-z]+:/gmu)?.sort()).toEqual(['- goal:', '- milestone:']);
  for (const body of [json, markdown]) {
    expect(body).not.toContain(marker);
    expect(body).not.toMatch(/evidence|quote|score|analysis|secret|raw/iu);
  }

  await step(page, '権限プレビューを開く').click();
  await expect(rolePreview(page)).toHaveValue('manager');
  const managerView = page.getByLabel('許可済みフィールド', exact);
  await expect(managerView).toContainText('"goal"');
  expect(JSON.parse(await managerView.innerText())).toEqual(JSON.parse(json));
  await expect(page.locator('body')).not.toContainText(marker);

  for (const role of ['hr', 'internal_ai', 'personal_ai']) {
    await rolePreview(page).selectOption(role);
    await expect(page.getByText('閲覧できる共有項目はありません。', exact)).toBeVisible();
    await expect(page.locator('body')).not.toContainText(marker);
  }
});

test('T15 no output for an unset recipient, mismatched purpose, revoked grant or stale plan revision', async ({ page }) => {
  await approveBoth(page);
  await expect(recipient(page)).toHaveValue('');
  await expectOutputBlocked(page);

  await recipient(page).selectOption('manager');
  await selectFields(page, ['目標']);
  await expectOutputBlocked(page);
  await step(page, 'この項目の共有に同意').click();
  await expect(step(page, 'JSON')).toBeEnabled();
  await expect(step(page, 'Markdown')).toBeEnabled();

  const purpose = page.getByRole('combobox', { name: /^目的/u });
  const grantedPurpose = await purpose.inputValue();
  await purpose.selectOption(grantedPurpose === 'development' ? 'follow_up' : 'development');
  await expectOutputBlocked(page);
  await purpose.selectOption(grantedPurpose);
  await selectFields(page, ['目標']);
  await expect(step(page, 'JSON')).toBeEnabled();
  await step(page, '共有を撤回').click();
  await expectOutputBlocked(page);

  await step(page, 'この項目の共有に同意').click();
  await expect(step(page, 'JSON')).toBeEnabled();
  const support = page.getByRole('checkbox', { name: '社内・部署AI', ...exact });
  await support.check();
  await expect(support).toBeChecked();
  await expectOutputBlocked(page);
  await expect(step(page, 'この項目の共有に同意')).toBeDisabled();
  await step(page, '足場を比較').click();
  await expect(page.getByText('v2', exact)).toBeVisible();
  await expect(step(page, '本人として承認')).toBeEnabled();
});

test('T16 worker inspector, private answer, selection and export preview reset across role changes', async ({ page }) => {
  const marker = ['qa', 'prior', 'role', 'answer', '5293'].join('-');
  await approveBoth(page);
  await recipient(page).selectOption('manager');
  await selectFields(page, ['成果物']);
  await step(page, 'この項目の共有に同意').click();
  await expect(jsonPreview(page).locator('pre')).toContainText('"deliverable"');
  await setPrivateAnswer(page, marker);

  await step(page, '権限プレビューを開く').click();
  await expect(rolePreview(page)).toHaveValue('manager');
  await expect(page.getByRole('combobox', { name: /^項目・スパンを選択/u })).toHaveCount(0);
  await expect(jsonPreview(page)).toHaveCount(0);
  await expect(page.getByRole('group', { name: '共有項目', ...exact })).toHaveCount(0);
  await expect(page.locator('q')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(marker);

  await rolePreview(page).selectOption('hr');
  await expect(page.getByText('閲覧できる共有項目はありません。', exact)).toBeVisible();
  await expect(page.getByLabel('許可済みフィールド', exact)).toHaveCount(0);
  await step(page, '本人に戻る').click();

  await expect(page.getByLabel('架空の回答', exact)).toHaveValue('');
  await expect(page.locator('q')).toHaveCount(0);
  await step(page, '支援・共有プレビュー').click();
  await expect(recipient(page)).toHaveValue('');
  await expect(shareField(page, '成果物')).not.toBeChecked();
  await expectOutputBlocked(page);
});
