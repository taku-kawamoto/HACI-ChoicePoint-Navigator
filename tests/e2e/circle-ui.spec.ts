import { expect, test, type Page } from '@playwright/test';
import { card, chooseCatalogCase, fillOptionalNotes, next, openProposal, selectChoice, step, through } from './circle-flow';
import { selectLanguage } from './entry';

async function enter(page: Page, lang: 'ja' | 'en') {
  await page.goto('/?model=circle');
  await selectLanguage(page, lang);
  await page.getByTestId('why-start-case').click();
}

test('UI-01/03/05 keeps the light palette separate from the request, the department and its consent', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 });
  await enter(page, 'en');
  const app = page.locator('.circle-app');
  await expect(app).toHaveCSS('background-color', 'rgb(247, 247, 249)');
  await expect(app).toHaveAttribute('data-tone', 'default');
  expect(await app.evaluate(element => getComputedStyle(element).getPropertyValue('--accent').trim().toLowerCase())).toBe('#6242a6');
  const intro = page.getByTestId('mode-selection');
  const introPalette = intro.locator('[data-color]');
  await expect(introPalette.first()).toBeHidden();
  await intro.getByText('Change display color', { exact: true }).click();
  await expect(introPalette.first()).toBeVisible();
  await expect(introPalette).toHaveCount(6);
  await expect(introPalette.and(page.locator('[aria-pressed="true"]'))).toHaveCount(0);
  await page.getByTestId('enter-hands-on').click();

  const aim = page.getByTestId('worker-goal').and(page.locator('[data-goal-id="why-02"]'));
  await aim.click();
  await page.getByText('Change display color', { exact: true }).click();
  const violet = page.locator('footer button[data-color="violet"]');
  await violet.click();
  await expect(app).toHaveAttribute('data-tone', 'violet');
  await expect(violet).toHaveAttribute('aria-pressed', 'true');
  await expect(aim).toHaveAttribute('aria-pressed', 'true');
  await through(page, 'why', 'how');
  await chooseCatalogCase(page, 'UC-008');
  const cards = page.getByTestId('circle-case-card');
  await expect(cards).toHaveCount(3);
  const rows = await cards.evaluateAll(elements => elements.map(element => Math.round(element.getBoundingClientRect().top)));
  expect(new Set(rows).size).toBe(3);

  await through(page, 'how', 'what');
  await page.locator('[data-testid="worker-action"][value="UC-008-W1"]').check();
  await through(page, 'what', 'request');
  await page.locator('[data-testid="worker-request"][value="UC-008-R2"]').check();
  await through(page, 'request', 'proposal');
  await expect(page.getByTestId('circle-diagram')).toHaveAttribute('data-phase', 'proposal');
  const consent = page.getByTestId('proposal-share-consent');
  await expect(consent).toHaveAttribute('data-shared', 'false');
  await consent.click();
  await expect(consent).toHaveAttribute('data-shared', 'true');
  const paletteSummary = page.getByText('Change display color', { exact: true });
  if (!await violet.isVisible()) await paletteSummary.click();
  await page.locator('footer button[data-color="rose"]').click();
  await expect(consent).toHaveAttribute('data-shared', 'true');
  await expect(app).toHaveAttribute('data-tone', 'rose');
  await through(page, 'proposal', 'org-context');
  await expect(app).toHaveClass(/circle-organization/);
  await expect(app).toHaveAttribute('data-tone', 'neutral');
  expect(await app.evaluate(element => getComputedStyle(element).getPropertyValue('--accent').trim().toLowerCase())).toBe('#475569');
  await expect(page.getByTestId('org-workload')).toBeVisible();
  await expect(page.getByTestId('org-staffing')).toHaveCount(0);
  await expect(page.getByTestId('org-current')).toHaveCount(0);
  await card(page, 'org-workload', '').click();
  await next(page).click();
  await expect(page.getByTestId('org-staffing')).toBeVisible();
  await expect(page.getByTestId('org-workload')).toHaveCount(0);
});

for (const lang of ['ja', 'en'] as const) {
  test(`UI-04/08 keeps the ${lang} concentric diagram and long notes readable at 390 px and 200% zoom`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await enter(page, lang);
    await page.getByTestId('enter-hands-on').click();
    await page.getByTestId('worker-goal').first().click();
    await through(page, 'why', 'how');
    await chooseCatalogCase(page, 'UC-003');
    await through(page, 'how', 'what');
    const longNote = (lang === 'ja' ? '本人の希望をこの場で整理する架空の補足です。' : 'Fictionalworkernoteswithanunbrokenwordforoverflowtesting').repeat(20).slice(0, 200);
    await fillOptionalNotes(page, longNote);
    await through(page, 'what', 'request');
    await openProposal(page);
    await selectChoice(page, 'hold');
    await through(page, 'choice', 'diagram');

    await expect(page.getByTestId('circle-figure')).toBeVisible();
    await expect(page.getByTestId('circle-purpose')).toBeVisible();
    await expect(page.getByTestId('circle-worker-next')).toBeVisible();
    await expect(page.getByTestId('circle-organization-next')).toBeHidden();
    await page.getByTestId('circle-half-organization').click();
    await expect(page.getByTestId('circle-organization-next')).toBeVisible();
    await expect(page.getByTestId('circle-worker-next')).toBeHidden();
    await page.getByTestId('circle-half-worker').click();
    await expect(page.getByTestId('circle-worker-next')).toBeVisible();
    const initial = page.getByTestId('circle-initial-intent');
    await initial.locator('summary').click();
    await expect(initial).toContainText(longNote);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

    await page.setViewportSize({ width: 780, height: 1100 });
    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    await expect(page.getByTestId('circle-purpose')).toBeVisible();
    await expect(initial).toContainText(longNote);
    await expect(step(page, 'diagram')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(780);

    const workerNext = page.locator('.circle-paper').getByTestId('circle-evidence-05-worker');
    await expect(page.getByTestId('circle-print')).toBeVisible();
    await page.emulateMedia({ media: 'print' });
    await expect(workerNext).toBeVisible();
    await expect(workerNext).toContainText(lang === 'ja' ? '保留' : 'Hold');
    await expect(initial).toBeHidden();
    await expect(page.locator('.circle-paper')).not.toContainText(longNote);
    await expect(page.getByTestId('circle-print')).toBeHidden();
  });
}
