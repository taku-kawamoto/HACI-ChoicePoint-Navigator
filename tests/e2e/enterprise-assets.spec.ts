import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

async function approvedCase(page: Page, lang: 'ja' | 'en') {
  const field = (key: string) => page.getByTestId('pb-' + key);
  const view = (name: string) => field('view').selectOption(name);
  const actor = (role: 'W' | 'O' | 'R') => field('account').selectOption(role);
  const press = async (...steps: string[]) => {
    for (const step of steps) await field(step).click();
  };
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?model=enterprise');
  await press('lang-' + lang, 'start-hand', 'open-UC-013', 'consult-skip', 'sample', 'confirm', 'choice-request', 'grant');
  await actor('O');
  await press('sample', 'confirm', 'offer-sample', 'freeze');
  await actor('W');
  await view('agenda');
  await press('discuss', 'record', 'purpose');
  await actor('O');
  await view('diff');
  await press('purpose', 'approve');
  await actor('W');
  await view('diff');
  await press('approve');
  return { actor, field, press, view };
}

test('PB-AT08 · role-private learning, barrier response, transfer proof and independent D4 cells', async ({ page }) => {
  test.setTimeout(70_000);
  await page.setViewportSize({ width: 1280, height: 960 });
  const { actor, field, press, view } = await approvedCase(page, 'en');
  const worker = 'PRIVATE worker learning 712';
  const coordinator = 'PRIVATE coordinator learning 810';
  await view('assets');
  await field('learning').fill(worker);
  await press('learning-save', 'learning-review');
  await expect(field('assets')).toContainText(worker);
  await expect(field('procedure')).toHaveCount(0);

  await actor('O');
  await view('assets');
  await expect(page.locator('body')).not.toContainText(worker);
  await field('learning').fill(coordinator);
  await press('learning-save');
  await expect(field('assets')).toContainText(coordinator);
  const barriers = field('barriers');
  await barriers.getByRole('checkbox', { name: 'Support knowledge gap' }).check();
  await barriers.getByRole('checkbox', { name: 'Approval authority' }).check();
  await field('barrier-response').selectOption('ask');
  await press('save-barrier');
  await expect(barriers).toContainText('Support knowledge gap / Approval authority → Consult the approver or specialist');

  await press('procedure-next', 'procedure-next', 'procedure-next');
  const status = field('procedure').getByRole('status');
  await expect(status).toContainText('Reuse in another case remains unverified');
  await expect(field('procedure-next')).toBeDisabled();
  await field('transfer-proof').check();
  await press('procedure-next');
  await expect(status).toContainText('Use was confirmed in a separate fictional case');
  await expect(field('procedure-next')).toHaveCount(0);
  await expect(field('destination')).toHaveCount(0);

  await actor('W');
  await view('assets');
  await expect(field('assets')).toContainText(worker);
  await expect(page.locator('body')).not.toContainText(coordinator);
  await actor('R');
  await expect(field('hr')).toContainText('separate from the individual case');
  await expect(field('hr')).toContainText('2027-01-01 – 2027-03-31');
  await expect(field('metric-M-30')).toContainText('65%');
  await expect(field('metric-M-30')).toContainText('78 / 120');
  await expect(field('metric-M-30')).toContainText('Number of records in scope 120 · Records with missing information 12');
  await expect(field('metric-M-TRANSFER')).toContainText('Withheld');
  await expect(field('metric-M-TRANSFER')).not.toContainText(/\d/);
  await expect(page.locator('body')).not.toContainText(/PRIVATE worker|PRIVATE coordinator/);
  await expect(field('assets')).toHaveCount(0);
  await expect(field('portable')).toHaveCount(0);
});

test('PB-AT10/12 · optional D5 preview, change, withdrawal and exact local JSON with a selected zero', async ({ page }) => {
  test.setTimeout(70_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const { actor, field, press, view } = await approvedCase(page, 'ja');
  await view('plan');
  await field('track').selectOption('both');
  await press('cycle-approve');
  await actor('O');
  await view('plan');
  await press('cycle-approve');
  await actor('W');
  await view('rate');
  await press('goal-trial');
  await field('rating-state').selectOption('reported');
  await field('actual').fill('0');
  await field('evidence').fill('PRIVATE evidence 925');
  await press('rating-confirm');
  await expect(field('share-rating')).toHaveAttribute('aria-pressed', 'false');

  const remote: string[] = [];
  const origin = new URL(page.url()).origin;
  page.on('request', request => {
    const url = new URL(request.url());
    if (['http:', 'https:'].includes(url.protocol) && (url.origin !== origin || request.method() !== 'GET')) {
      remote.push(request.method() + ' ' + url.origin);
    }
  });
  await view('export');
  await expect(field('destination')).toHaveValue('');
  await expect(field('preview')).toBeDisabled();
  await expect(field('export-json')).toHaveCount(0);
  await field('destination').selectOption('device');
  await expect(field('portable').locator('input:checked')).toHaveCount(0);
  await field('export-goal').check();
  await press('preview');
  await expect(field('download')).toBeDisabled();
  const initial = JSON.parse(await field('export-json').innerText());
  expect(initial.recipient_class).toBe('device');
  expect(Object.keys(initial.fields)).toEqual(['goal']);
  await field('export-consent').check();
  await expect(field('download')).toBeEnabled();
  await field('destination').selectOption('personal_ai');
  await expect(field('download')).toHaveCount(0);
  await expect(field('export-json')).toHaveCount(0);
  await press('preview');
  await expect(field('export-consent')).not.toBeChecked();
  await field('export-consent').check();
  await press('export-reset');
  await expect(field('destination')).toHaveValue('');
  await expect(field('download')).toHaveCount(0);

  await field('destination').selectOption('personal_ai');
  await field('export-count-0').check();
  await press('preview');
  const preview = await field('export-json').textContent();
  expect(preview).not.toMatch(/PRIVATE|UC-013|case_id|context|record_ref|health_data|actor_ref|token/i);
  const payload = JSON.parse(preview!);
  expect(payload.recipient_class).toBe('personal_ai');
  expect(payload.export_alias).not.toBe(initial.export_alias);
  expect(payload.fields).toEqual({ trials: [0] });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await field('export-consent').press('Space');
  const [download] = await Promise.all([page.waitForEvent('download'), field('download').click()]);
  expect(download.suggestedFilename()).toBe('personal-follow-up.json');
  expect(await readFile(await download.path(), 'utf8')).toBe(preview);
  await expect(field('download')).toHaveCount(0);
  expect(remote).toEqual([]);
});
