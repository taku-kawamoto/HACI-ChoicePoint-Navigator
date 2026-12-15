import { expect, test } from '@playwright/test';
import { enterMode } from './entry';

test('the three-step portfolio tour, supported 3D and bilingual scenarios', async ({ page }) => {
  const appOrigin = 'http://127.0.0.1:4183';
  const external: string[] = [];
  const errors: string[] = [];
  page.on('request', request => {
    if (request.url().startsWith('http') && !request.url().startsWith(appOrigin + '/')) external.push(request.url());
  });
  page.on('pageerror', error => errors.push(error.message));
  await enterMode(page);
  await expect(page.getByRole('heading', { name: 'キャリア軌道マップ' })).toBeVisible();
  const camera = page.getByRole('group', { name: 'カメラ操作' });
  await expect(camera).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await camera.getByRole('button', { name: '側面' }).click();
  await camera.getByRole('button', { name: '視点を戻す' }).click();

  await page.getByRole('button', { name: '根拠を見る' }).click();
  await expect(page.getByRole('heading', { name: '架空データの根拠' })).toBeVisible();
  await page.getByRole('button', { name: '足場を比較' }).click();
  await expect(page.getByText('条件が衝突・未成立')).toHaveCount(0);
  await page.getByLabel('対照シナリオを選択').selectOption('conflict');
  await expect(page.getByText('条件が衝突・未成立')).toBeVisible();
  await expect(page.getByRole('button', { name: '本人として承認' })).toHaveCount(0);
  await page.getByLabel('対照シナリオを選択').selectOption('missing');
  await expect(page.getByText('条件付き・資源未確認')).toBeVisible();
  await page.getByRole('button', { name: '支援・共有プレビュー' }).click();
  await expect(page.getByRole('heading', { name: '選択型フォローアップ' })).toBeVisible();

  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Career trajectory map' })).toBeVisible();
  await page.getByLabel('Scenario to negotiate and inspect').selectOption('development');
  await page.getByRole('button', { name: 'Compare footholds' }).click();
  await expect(page.getByText('A draft worksheet and facilitation notes')).toBeVisible();
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test('T17 keeps an edited answer separate from confirmed structured evidence', async ({ page }) => {
  await enterMode(page);
  await page.getByRole('button', { name: '架空の例文' }).click();
  await page.getByRole('button', { name: '根拠候補を抽出' }).click();
  await expect(page.getByText('X-META-02 · 候補 1')).toBeVisible();
  await page.getByLabel('根拠タグを選ぶ').selectOption('X-META-02');
  await page.getByRole('button', { name: '本人として例文を確認' }).click();
  await expect(page.getByText('確認済みの例文 · 1')).toBeVisible();
  await page.getByLabel('架空の回答').fill('📘 手順を同僚に自分の言葉で説明できた！');
  await expect(page.getByText('確認済みの例文 · 1')).toHaveCount(0);
  await page.getByRole('button', { name: '根拠候補を抽出' }).click();
  await expect(page.getByText('未分類・採点なし')).toBeVisible();
});

test('T18 uses item table and a 3×5 ordinal distribution with WebGL unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const readContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value(this: HTMLCanvasElement, id: string) {
      return id.startsWith('webgl') ? null : readContext.call(this, id);
    }});
  });
  await enterMode(page);
  await expect(page.getByText('3D表示を利用できないため、比較表と分布を表示します。')).toBeVisible();
  await expect(page.getByRole('table', { name: '項目別段階' })).toBeVisible();
  const distribution = page.getByRole('table', { name: '3×5段階分布' });
  await expect(distribution.getByRole('row')).toHaveCount(7);
  await expect(distribution.getByRole('row').nth(1).getByRole('cell')).toHaveCount(5);
  await page.getByLabel('比較対象 A').selectOption('before');
  await expect(page.getByText('並置のみ')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('department edits create a new revision and require a concrete resource commitment', async ({ page }) => {
  await enterMode(page);
  await page.getByRole('button', { name: '足場を比較' }).click();
  await page.getByRole('button', { name: '本人として承認' }).click();
  await page.getByRole('button', { name: '組織の折衝画面を開く' }).click();
  await page.getByLabel('学習枠・週あたり時間').fill('3');
  await page.getByLabel('部署が学習枠を確約する').uncheck();
  await page.getByRole('button', { name: '新しい提案版に保存' }).click();
  await expect(page.getByRole('button', { name: '部署としてこの版を承認' })).toBeDisabled();
  await page.getByRole('button', { name: '本人に戻る' }).click();
  await expect(page.getByText('条件付き・資源未確認')).toBeVisible();
  await expect(page.getByText('学習枠 週3時間 · 未確認')).toBeVisible();
  await expect(page.getByText('v2', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '本人承認済み' })).toHaveCount(0);
});
