import { expect, test, type Page } from '@playwright/test';
import { selectLanguage } from './entry';
import { chooseCatalogCase, completeContext, fillOptionalNotes, replyToRequest, selectChoice, through } from './circle-flow';

type Locale = 'ja' | 'en';
const note = 'Worker-only note 013';
const order = ['01', '02', '03', '04', '05'];
test.use({ hasTouch: true, reducedMotion: 'reduce' });

async function propose(page: Page, lang: Locale, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/?model=circle');
  await selectLanguage(page, lang);
  await page.getByTestId('why-start-case').click();
  await page.getByTestId('enter-hands-on').click();
  await page.locator('[data-goal-id="why-01"]').click();
  await through(page, 'why', 'how');
  await chooseCatalogCase(page, 'UC-013');
  await through(page, 'how', 'what');
  await page.locator('[value="UC-013-W1"]').check();
  await fillOptionalNotes(page, note);
  await through(page, 'what', 'request');
  for (const id of ['R1', 'R2']) await page.locator(`[value="UC-013-${id}"]`).check();
  await through(page, 'request', 'proposal');
}

// Chromium routes these touch points through native hit testing and scrolling.
// A vertical drag can trigger touchcancel. It must never turn the page.
async function drag(page: Page, dx: number, dy: number) {
  const center = await page.getByTestId('circle-rings').evaluate(el => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const rect = el.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  });
  const cdp = await page.context().newCDPSession(page);
  try {
    for (let step = 0; step <= 5; step++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: step === 0 ? 'touchStart' : 'touchMove',
        touchPoints: [{ x: center.x + dx * step / 5, y: center.y + dy * step / 5 }],
      });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } finally {
    await cdp.detach();
  }
}

async function checkOrder(page: Page, sides: string[]) {
  const controls = page.getByTestId('circle-rings').getByRole('button');
  const expected = order.flatMap(number => sides.map(side => `circle-detail-${number}-${side}`));
  await expect(controls).toHaveCount(expected.length);
  expect(await controls.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-testid')))).toEqual(expected);
  await controls.first().focus();
  for (const [index, id] of expected.entries()) {
    if (index) await page.keyboard.press('Tab');
    const current = page.getByTestId(id);
    await expect(current).toBeFocused();
    const actor = id.endsWith('worker') ? '本人|Worker' : '組織|Department';
    await expect(current).toHaveAccessibleName(new RegExp(`${id.split('-')[2]}.*(${actor})`));
  }
  await expect(page.getByTestId('circle-action-summary')).toHaveAttribute('data-number', '06');
}

async function checkWidth(page: Page, width: number) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  // Inspect the text and number, excluding decorative dots that intentionally
  // extend outside the controls to join the desktop ring.
  const clipped = await page.getByTestId('circle-rings').getByRole('button').evaluateAll(nodes =>
    nodes.flatMap(node => Array.from(node.children).filter(child => {
      const box = node.getBoundingClientRect();
      const rect = child.getBoundingClientRect();
      return rect.width && (rect.left < box.left - 1 || rect.right > box.right + 1 ||
        child.scrollWidth > child.clientWidth + 1 || child.scrollHeight > child.clientHeight + 1);
    }).map(child => child.textContent)));
  expect(clipped).toEqual([]);
}

for (const lang of ['ja', 'en'] as const) {
  for (const width of [1280, 390, 320]) {
    test(`EC-A01/02 · ${lang} ${width}px · paired order, evidence and unchanged consent`, async ({ page }) => {
      await propose(page, lang, width);
      const consent = page.getByTestId('proposal-share-consent');
      const purpose = page.getByTestId('circle-purpose');
      const aim = await purpose.innerText();
      const worker = page.getByTestId('circle-half-worker');
      const org = page.getByTestId('circle-half-organization');
      const figure = page.getByTestId('circle-figure');
      await expect(purpose).toBeVisible();
      await expect(page.getByTestId('circle-detail-01-worker')).toHaveCSS('animation-name', 'none');
      await expect(page.getByTestId('circle-detail-01-worker')).toHaveCSS('transition-duration', '0s');
      await expect(consent).toHaveAttribute('data-shared', 'false');
      await checkWidth(page, width);
      if (width === 1280) {
        await expect(worker).toBeHidden();
        await checkOrder(page, ['worker', 'organization']);
        const left = await page.getByTestId('circle-detail-01-worker').boundingBox();
        const right = await page.getByTestId('circle-detail-01-organization').boundingBox();
        expect(left!.x + left!.width).toBeLessThanOrEqual(right!.x);
      } else {
        await expect(figure.getByRole('status')).toContainText('1 / 2');
        await checkOrder(page, ['worker']);
        await drag(page, 2, -85);
        await expect(worker).toHaveAttribute('aria-pressed', 'true');
        await drag(page, -85, 2);
        await expect(figure.getByRole('status')).toContainText('2 / 2');
        await checkOrder(page, ['organization']);
        await checkWidth(page, width);
        await expect(purpose).toHaveText(aim, { useInnerText: true });
        await drag(page, 85, 2);
        await expect(worker).toHaveAttribute('aria-pressed', 'true');
        await org.click();
        await expect(org).toHaveAttribute('aria-pressed', 'true');
        await org.press('ArrowLeft');
        await expect(worker).toBeFocused();
        await worker.press('ArrowRight');
        await expect(org).toBeFocused();
        await worker.click();
        await expect(worker).toHaveAttribute('aria-pressed', 'true');
        const overview = page.getByTestId('circle-overview');
        await overview.locator('summary').click();
        await expect(overview).toContainText(lang === 'ja' ? '一単元で要点を確認' : 'Work through one unit');
        await expect(overview).toContainText(lang === 'ja' ? '教材と質問先' : 'Materials and Q&A contact');
        await expect(overview).not.toContainText(note);
      }
      await expect(consent).toHaveAttribute('data-shared', 'false');
      await consent.click();
      const trigger = page.getByTestId('circle-detail-01-worker');
      await trigger.press('Enter');
      const dialog = page.getByRole('dialog');
      await expect(dialog).toHaveAccessibleName(lang === 'ja' ? '原文と条件' : 'Wording and conditions');
      const original = lang === 'ja' ? '受講の許可はあるが、学習を始めにくい。' : 'Course access is allowed, but a worker repeatedly loses the promised slot to ordinary duties.';
      await expect(figure).not.toContainText(original);
      await expect(dialog.getByTestId('circle-evidence-01-worker')).toContainText(original);
      await expect(dialog).toContainText(/(出所|Source).*UC-013.*v\d+/);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(consent).toHaveAttribute('data-shared', 'true');

      // CSS zoom exercises narrow reflow as well as the text; it is not a device test.
      await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
      await expect(purpose).toBeVisible();
      await checkWidth(page, width);
      if (await org.isVisible()) {
        await org.click();
        await expect(page.getByTestId('circle-detail-05-organization')).toBeVisible();
        await checkWidth(page, width);
        await expect(consent).toHaveAttribute('data-shared', 'true');
      }
    });
  }

  test(`EC-A02 · ${lang} · changes to free text, sharing bounds and optional follow-up`, async ({ page }) => {
    await propose(page, lang, 390);
    await page.getByTestId('proposal-share-consent').click();
    await through(page, 'proposal', 'org-context');
    await completeContext(page, { busy: '4', staffing: '2', currentAction: '1' });
    await expect(page.getByTestId('organization-preview')).not.toContainText(note);
    await expect(page.getByTestId('circle-diagram')).toHaveCount(0);
    const edited = lang === 'ja' ? '1月5日14時から勤務内30分を確保。当番交代は含まない。'
      : 'Reserve 30 paid minutes from 14:00 on Jan 5. No duty cover included.';
    const reply = { status: 'yes', startDate: '2027-01-05', reviewDate: '2027-01-31' } as const;
    await replyToRequest(page, 'UC-013-R1', { ...reply, commitment: edited, owner: 'Sato', freeReply: 'Check with Sato' });
    await replyToRequest(page, 'UC-013-R2', { ...reply, commitment: 'One unit and a contact', owner: 'Suzuki' });
    await selectChoice(page, 'proceed', 'UC-013-G1');
    await through(page, 'choice', 'diagram');
    for (const id of ['purpose-worker', 'purpose-organization', 'approve-worker', 'approve-organization']) {
      await page.getByTestId(id).click();
    }
    const revision = await page.getByTestId('circle-revision').getAttribute('data-revision');
    const preview = page.getByTestId('plan-share-preview');
    await expect(preview).toHaveAttribute('data-fields', '');
    await page.getByTestId('plan-sharing-details').click();
    await page.locator('input[value="goal"]').check();
    await page.getByTestId('plan-share-consent').click();
    await expect(preview).toHaveAttribute('data-fields', 'goal');
    await drag(page, -85, 1);
    const org = page.getByTestId('circle-detail-05-organization');
    await expect(org).toBeVisible();
    await expect(org).not.toContainText(/勤務内30分|30 paid minutes/);
    await org.click();
    const dialog = page.getByRole('dialog');
    const evidence = dialog.getByTestId('circle-evidence-05-organization');
    for (const word of [edited, 'Sato', 'Check with Sato', 'Suzuki', '2027-01-05', '2027-01-31', `v${revision}`]) {
      await expect(evidence).toContainText(word);
    }
    await dialog.getByRole('button').click();
    await expect(page.getByTestId('circle-revision')).toHaveAttribute('data-revision', revision!);
    await expect(page.getByTestId('circle-approval-status')).toHaveAttribute('data-status', 'approved');
    await expect(page.getByTestId('circle-initial-intent')).toContainText(note);
    await expect(preview).toHaveAttribute('data-fields', 'goal');
    await expect(preview).not.toContainText(/Worker-only|Sato|Suzuki|勤務内30分|30 paid minutes/);
    await page.getByTestId('plan-share-recipient').selectOption('hr');
    await expect(preview).toHaveAttribute('data-fields', '');
    // A grant for both fields cannot override HR's field restriction.
    // Neither that grant nor its withdrawal changes the manager's own grant.
    await page.locator('input[value="conditions"]').check();
    await page.getByTestId('plan-share-consent').click();
    await expect(preview).toHaveAttribute('data-fields', 'goal');
    await expect(preview).not.toContainText(edited);
    await expect(preview).not.toContainText(/Worker-only|One unit and a contact|Sato/);
    await page.getByRole('button', { name: lang === 'ja' ? '同意を撤回' : 'Withdraw consent', exact: true }).click();
    await expect(preview).toHaveAttribute('data-fields', '');
    await page.getByTestId('plan-share-recipient').selectOption('department');
    await expect(preview).toHaveAttribute('data-fields', 'goal');

    const enrollment = page.getByTestId('circle-enrollment');
    await expect(enrollment).toHaveAttribute('data-decision', 'open');
    for (const decision of ['later', 'finish']) {
      await page.getByTestId(`circle-${decision}`).click();
      await expect(enrollment).toHaveAttribute('data-decision', decision);
      await expect(page.getByTestId('circle-follow-up-view')).toHaveCount(0);
      await expect(preview).toHaveAttribute('data-fields', 'goal');
    }
    await through(page, 'diagram', 'follow-up');
    await expect(page.getByTestId('circle-follow-up-view')).toHaveValue('none');
    await expect(page.getByTestId('circle-diagram')).toHaveCount(0);
    await expect(page.getByTestId('circle-view-plan')).toContainText(`v${revision}`);
    await page.getByTestId('circle-view-plan').click();
    await expect(page.getByTestId('circle-purpose')).toHaveAttribute('data-confirmed', 'true');
    await page.getByTestId('open-organization-preview').click();
    await expect(page.getByTestId('circle-diagram')).toHaveCount(0);
    await expect(page.getByTestId('organization-preview')).not.toContainText(/Worker-only|Sato|Suzuki/);
    await expect(page.getByTestId('follow-up-share-preview')).toHaveAttribute('data-fields', '');
  });
}
