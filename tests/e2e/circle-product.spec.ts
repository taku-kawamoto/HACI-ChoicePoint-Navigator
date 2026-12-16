import { mkdir } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { selectLanguage } from './entry';
import { chooseCatalogCase, completeContext, next, replyToRequest, selectChoice, through } from './circle-flow';

for (const lang of ['ja','en'] as const) for (const width of [390,1280]) {
  test(`PX-01–04/08–11 ${lang} ${width}: UC-013 keeps wishes, owners, consent and later reports distinct`, async ({ page }) => {
    await page.setViewportSize({width,height:960});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/?model=circle');
    await expect(page.getByTestId('language-selection')).toContainText('面談後、本人の希望を調整案にし、組織の回答とその後の変化を一枚で確かめます。');
    await selectLanguage(page,lang);
    await page.getByTestId('why-start-case').click(); await page.getByTestId('enter-hands-on').click();
    await page.locator('[data-goal-id="why-01"]').focus(); await page.keyboard.press('Enter');
    await through(page,'why','how'); await chooseCatalogCase(page,'UC-013');
    await expect(page.getByTestId('circle-case-card')).toHaveCount(3);
    await through(page,'how','what'); await page.locator('[value="UC-013-W1"]').check();
    await through(page,'what','request');
    for(const suffix of ['R1','R2']) await page.locator(`[value="UC-013-${suffix}"]`).check();
    await through(page,'request','proposal');
    await expect(page.getByTestId('proposal-share-consent')).toHaveAttribute('data-shared','false');
    await expect(page.getByTestId('circle-action-summary')).toContainText(lang==='ja'?'回答待ち':'Awaiting reply');
    await page.getByTestId('proposal-share-consent').click(); await next(page).click(); await completeContext(page);
    for(const suffix of ['R1','R2']) await replyToRequest(page,`UC-013-${suffix}`,{
      status:'yes',commitment:suffix==='R1'?'Reserve 30 paid minutes; remove enquiry duty; Tanaka has cover capacity.':'Provide the selected unit and an on-duty question contact.',
      owner:suffix==='R1'?'Manager Sato':'Training lead Suzuki',startDate:'2027-01-05',reviewDate:'2027-01-31',workerRequest:'Please choose one unit.',
    });
    await selectChoice(page,'proceed','UC-013-G1'); await next(page).click();
    await expect(page.getByTestId('circle-action-summary')).toContainText(lang==='ja'?'提案中':'Proposed');
    await page.getByTestId('purpose-worker').click(); await page.getByTestId('purpose-organization').click();
    await page.getByTestId('approve-worker').click();
    await expect(page.getByTestId('circle-approval-status')).not.toHaveAttribute('data-status','approved');
    await page.getByTestId('approve-organization').click();
    await expect(page.getByTestId('circle-approval-status')).toHaveAttribute('data-status','approved');
    await expect(page.getByTestId('plan-share-preview')).toHaveAttribute('data-fields','');
    await expect(page.getByTestId('circle-action-summary')).toContainText('Manager Sato');
    await expect(page.getByTestId('circle-action-summary')).toContainText('2027-01-05');
    if (width === 1280) {
      // EC-A03. Separate from the matched screenshots and human comprehension.
      const figure = page.getByTestId('circle-figure');
      expect((await figure.boundingBox())!.height).toBeLessThanOrEqual(700);
      const sizes = await figure.locator('.circle-caption, .circle-cell strong').evaluateAll(elements =>
        elements.map(node => parseFloat(getComputedStyle(node).fontSize)));
      expect(Math.min(...sizes)).toBeGreaterThanOrEqual(14);
    } else await page.getByTestId('circle-half-organization').click();
    await expect(page.getByTestId('circle-organization-next')).toBeVisible();
    await expect(page.getByTestId('circle-organization-next')).not.toContainText('Please choose one unit');
    await page.getByTestId('circle-detail-05-organization').click();
    const evidence = page.getByTestId('circle-detail').getByTestId('circle-evidence-05-organization');
    await expect(evidence).toBeVisible();
    await expect(evidence).toContainText('Please choose one unit');
    const commitments = evidence.getByTestId('commitment-summary');
    await expect(commitments).toHaveText([
      'Reserve 30 paid minutes; remove enquiry duty; Tanaka has cover capacity.',
      'Provide the selected unit and an on-duty question contact.',
    ]);
    await page.keyboard.press('Escape');
    await expect(evidence).toBeHidden();
    await next(page).click();
    await page.getByTestId('circle-follow-up-view').selectOption('learning');
    for(const phase of ['baseline','followup']) {
      await page.getByTestId('follow-up-phase').selectOption(phase);
      await page.getByTestId('follow-up-delivery-org').selectOption(phase==='baseline'?'unknown':'delivered');
      await page.getByTestId('follow-up-delivery-worker').selectOption(phase==='baseline'?'unknown':'partial');
      await page.getByTestId('follow-up-next').click();
      await page.getByTestId('follow-up-learning-activity').selectOption(phase==='baseline'?'not_started':'tried');
      await expect(page.getByTestId('follow-up-wellbeing')).toHaveCount(0);
      await page.getByTestId('follow-up-next').click(); await page.getByTestId('follow-up-next-choice').selectOption('hold');
      await page.getByTestId('follow-up-record').click();
    }
    const review=page.getByTestId('circle-product-review');
    await expect(review).toBeVisible(); await expect(review).toHaveAttribute('data-comparable','true');
    await expect(review).toContainText(lang==='ja'?'一部提供':'Partial delivery');
    await expect(review).not.toContainText(lang==='ja'?'ウェルビーイング':'Worker wellbeing');
    // A legacy global dl grid must not squeeze the delivery report into a vertical strip.
    if (width === 1280) {
      expect(await review.locator('dd').first().evaluate(element => element.getBoundingClientRect().width)).toBeGreaterThan(400);
      expect(await review.evaluate(element => element.getBoundingClientRect().height)).toBeLessThan(400);
    }
    await expect(page.getByTestId('circle-diagram')).toHaveCount(0);
    await page.getByTestId('circle-view-plan').click(); await expect(review).toHaveCount(0);
    await expect(page.getByTestId('circle-purpose')).toHaveAttribute('data-confirmed','true');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.evaluate(()=>{document.documentElement.style.zoom='2';});
    await expect(page.getByTestId('circle-purpose')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (process.env.HACI_CIRCLE_CAPTURE === '1') {
      await mkdir('test-results/circle-v11', {recursive:true});
      await page.screenshot({path:`test-results/circle-v11/product-${lang}-${width}-zoom200.png`,fullPage:true,animations:'disabled'});
    }
    await page.evaluate(()=>{document.documentElement.style.zoom='1';});
    await page.getByTestId('circle-view-review').click();
    await expect(review).toBeVisible();
    await expect(page.getByTestId('circle-diagram')).toHaveCount(0);
    await page.getByTestId('open-organization-preview').click();
    await expect(page.getByTestId('worker-wish')).toHaveCount(0);
    await expect(page.getByTestId('circle-diagram')).toHaveCount(0);
    await expect(page.getByTestId('follow-up-share-preview')).toHaveAttribute('data-fields','');
    await expect(page.getByTestId('organization-preview')).not.toContainText(lang==='ja'?'選んだ活動を試した':'Tried the activity');
  });
}
