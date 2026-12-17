import { expect, test } from '@playwright/test';

for (const lang of ['ja','en'] as const) {
  test('FINAL-AT01–04 · '+lang+' · consultation, functional review and D0 boundaries', async ({page})=>{
    await page.setViewportSize({width:lang==='ja'?390:1280,height:844});
    const id = (key: string)=>page.getByTestId('pb-'+key);
    await page.goto('/?model=enterprise');
    await id('lang-'+lang).click();
    await id('journey').locator('summary').click();
    await expect(id('journey').locator('li')).toHaveCount(10);
    await id('start-demo').click();
    await expect(id('consult-dialogue').locator('ol li')).toHaveCount(6);
    await expect(id('consult-dialogue')).toContainText(lang==='ja'?'教材を閉じ':'close the materials');
    await id('switch').click();
    await id('open-UC-013').click();
    await expect(id('screen')).toHaveAttribute('data-page','consult');
    await expect(id('consult-status')).toContainText(lang==='ja'?'選択前':'No route chosen');
    await id('consult-try').click();
    await expect(id('consult-dialogue').locator('ol li')).toHaveCount(6);
    await id('consult-desired').selectOption('focus');
    await id('consult-constraints').selectOption('hours');
    await id('consult-point').selectOption('slot');
    await id('consult-confirm').click();
    await expect(id('original')).toHaveValue('');
    await id('pick-current-routine').click(); await id('pick-issue-time').click(); await id('pick-next').click();
    await expect(id('pick-desired-focus')).toHaveAttribute('aria-pressed','true');
    await expect(id('pick-constraints-hours')).toHaveAttribute('aria-pressed','true');
    await id('pick-desired-focus').click();
    await expect(id('pick-next')).toBeDisabled();
    await id('account').selectOption('O');
    await expect(id('empty')).toBeVisible();
    await id('account').selectOption('H');
    await id('assigned').click();
    await id('view').selectOption('clinical');
    const note = (await id('professional-note').locator('p').first().innerText()).trim();
    expect(note.length).toBeGreaterThan(10);
    await id('view').selectOption('report');
    await expect(id('history')).not.toContainText(note);
    for(const role of ['A','R','X','outside']){
      await id('account').selectOption(role);
      await expect(page.locator('body')).not.toContainText(note);
      await expect(page.locator('body')).not.toContainText('view.consult');
      await expect(page.locator('body')).not.toContainText('view.clinical');
      await expect(id('consult')).toHaveCount(0);
      await page.emulateMedia({media:'print'});
      await expect(page.locator('body')).not.toContainText(note);
      await page.emulateMedia({media:'screen'});
    }
  });

  test('FINAL-AT02/13 · '+lang+' · self-report, skip, deferral and decline are distinct outcomes',async({page})=>{
    const id=(key:string)=>page.getByTestId('pb-'+key);
    for(const [button,label] of [
      ['already',lang==='ja'?'本人申告':'worker report'],
      ['skip',lang==='ja'?'相談を省略':'Consultation skipped'],
      ['defer',lang==='ja'?'今回は保留':'Deferred for now'],
      ['decline',lang==='ja'?'今回は参加せず':'Declined this time'],
    ]) {
      await page.goto('/?model=enterprise'); await id('lang-'+lang).click(); await id('start-hand').click();
      await id('open-UC-007').click(); await id('consult-'+button).click();
      if(button==='already'){await expect(id('consult-dialogue')).toHaveCount(0); await id('consult-confirm').click();}
      if(button==='defer'||button==='decline'){
        await expect(id('screen')).toHaveAttribute('data-page','finish'); await id('end-records').click();
      } else await expect(id('screen')).toHaveAttribute('data-page','context');
      await id('view').selectOption('consult');
      await expect(id('consult-status')).toContainText(label);
      await id('account').selectOption('O');
      await expect(id('empty')).toBeVisible();
      await expect(id('consult-status')).toHaveCount(0);
    }
  });
}
