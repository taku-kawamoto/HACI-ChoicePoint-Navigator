import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { PDFDocument } from 'pdf-lib';

async function saveSheet(page: Page, info: TestInfo, name: string) {
  const id = (key:string) => page.getByTestId('sheet-' + key);
  await id('preview').click();
  await expect(id('contents')).toBeVisible();
  await expect(id('generate')).toBeDisabled();
  await id('confirm').press('Enter');
  await id('generate').click();
  await expect(id('download')).toBeVisible();
  await id('view-pdf').click();
  const preview = page.locator('img.sheet-frame');
  await expect(preview).toHaveAttribute('src',/^blob:/);
  await expect.poll(() => preview.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(960);
  const generatedHash = await preview.evaluate(async node => {
    const url = node.getAttribute('data-pdf-url')!;
    const data = await (await fetch(url)).arrayBuffer();
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    return [...digest].map(byte => byte.toString(16).padStart(2, '0')).join('');
  });
  const pending = page.waitForEvent('download');
  await id('download').click();
  const download = await pending;
  const dir = process.env.HACI_FINAL_EVIDENCE_DIR || info.outputPath('final-pdfs');
  await mkdir(dir, {recursive:true});
  const path = join(dir,name+'-'+download.suggestedFilename());
  await download.saveAs(path);
  const bytes = await readFile(path);
  expect(bytes.subarray(0,5).toString()).toBe('%PDF-');
  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(1);
  expect(pdf.getPage(0).getSize()).toEqual({width:960,height:540});
  expect(pdf.getAuthor()).toBe('Weave Circle · Powered by HACI');
  expect(pdf.getSubject()).toMatch(/^Weave Circle v2\.4 · /);
  expect(download.suggestedFilename()).toMatch(/^Weave-Circle-(worker|workplace|hr-organization)-learning-v2\.4-(ja|en)\.pdf$/);
  const sha = createHash('sha256').update(bytes).digest('hex');
  expect(generatedHash).toBe(sha);
  await expect(page.locator('.sheet-delivery details').filter({hasText:'SHA-256'})).toContainText(sha);
  await expect(id('delivery')).toHaveAttribute('data-state','download_requested');
  await writeFile(path+'.receipt.json',JSON.stringify({file:download.suggestedFilename(),sha256:sha,bytes:bytes.length,
    pages:1,width:960,height:540,role:await id('delivery').getAttribute('data-role'),preview:await id('contents').innerText()},null,2));
}

for (const lang of ['ja','en'] as const) {
  test('FINAL-AT05/06/10/11/12/14 · '+lang+' · explicit role-bound PDF handoff',async({page},info)=>{
    test.setTimeout(75000);
    await page.setViewportSize({width:lang==='ja'?1280:390,height:844});
    const downloads:string[]=[];
    page.on('download',d=>downloads.push(d.suggestedFilename()));
    await page.goto('/?model=enterprise');
    await page.getByTestId('pb-lang-'+lang).click();
    await page.getByTestId('pb-start-demo').click();
    await expect(page.getByTestId('pb-consult-dialogue')).toBeVisible();
    const jump=page.getByTestId('pb-jump');
    await jump.selectOption({index:(await jump.locator('option').count())-1});
    await expect(page.getByTestId('pb-completion')).toBeVisible();
    for(const [i,role] of ['W','O','R'].entries()){
      await page.getByTestId('sheet-demo-role').selectOption(role);
      await expect(page.getByTestId('sheet-delivery')).toHaveAttribute('data-state','draft');
      await expect(page.getByTestId('sheet-download')).toHaveCount(0);
      expect(downloads).toHaveLength(i);
      await saveSheet(page,info,'guided');
      expect(downloads).toHaveLength(i+1);
    }
    await page.getByTestId('pb-end-records').click();
    await expect(page.getByTestId('pb-hr')).toBeVisible();
    await expect(page.getByTestId('pb-history')).toHaveCount(0);
  });

  test('FINAL-AT03/12/13 · '+lang+' · a deferred worker can save independently, other accounts cannot inspect that sheet',async({page},info)=>{
    const id=(name:string)=>page.getByTestId('pb-'+name);
    await page.setViewportSize({width:lang==='ja'?390:1280,height:844});
    await page.goto('/?model=enterprise');
    await id('lang-'+lang).click();
    await id('start-hand').click();
    await id('open-UC-013').click();
    await id('consult-defer').click();
    await expect(id('completion')).toBeVisible();
    await saveSheet(page,info,'deferred');
    await id('account').selectOption('O');
    await expect(id('empty')).toBeVisible();
    await id('finish').click();
    await expect(page.getByTestId('sheet-unavailable')).toBeVisible();
    await expect(page.getByTestId('sheet-preview')).toHaveCount(0);
    await id('account').selectOption('R');
    await expect(page.getByTestId('sheet-delivery')).toHaveAttribute('data-role','R');
    await expect(id('view')).toHaveCount(0);
    await expect(page.locator('.sheet-frame')).toHaveCount(0);
  });
}

test('FINAL-AT08/12 · R3 date, role and withdrawn observation invalidate the output',async({page})=>{
  const id=(name:string)=>page.getByTestId(name);
  await page.goto('/?model=enterprise');
  await id('pb-lang-en').click();
  await id('pb-start-r3').click();
  await id('r3-asof').selectOption('4');
  await id('r3-role').selectOption('O');
  await id('sheet-preview').click();
  const before=await id('sheet-contents').innerText();
  await id('sheet-confirm').click();
  await id('sheet-generate').click();
  await expect(id('sheet-download')).toBeVisible();
  await id('r3-role').selectOption('W');
  await expect(id('sheet-download')).toHaveCount(0);
  await id('r3-revoke').check();
  await id('r3-role').selectOption('O');
  await id('sheet-preview').click();
  expect(await id('sheet-contents').innerText()).not.toBe(before);
  await id('r3-asof').selectOption('3');
  await expect(id('sheet-contents')).toHaveCount(0);
  await expect(id('sheet-delivery')).toHaveAttribute('data-state','draft');
});

test('FINAL-AT07/10/12 · an unapproved workplace proposal is reviewable only during its grant',async({page},info)=>{
  const id=(key:string)=>page.getByTestId('pb-'+key);
  const press=async(...keys:string[])=>{ for(const key of keys) await id(key).click(); };
  await page.goto('/?model=enterprise');
  await press('lang-en','start-hand','open-UC-013','consult-skip','sample');
  await id('edit-current').fill('W_PRIVATE_EXAMPLE_DO_NOT_EXPORT');
  await press('confirm','choice-request','grant');
  await id('account').selectOption('O');
  await press('sample','confirm','offer-sample','freeze','finish');
  await saveSheet(page,info,'pre-agreement');
  await expect(page.getByTestId('sheet-contents')).not.toContainText('W_PRIVATE_EXAMPLE_DO_NOT_EXPORT');
  const frame=page.locator('img.sheet-frame');
  const publicUrls=await frame.evaluate(el=>[el.getAttribute('src')!,el.getAttribute('data-pdf-url')!]);
  await id('account').selectOption('W');
  await id('view').selectOption('share');
  await press('withdraw');
  await id('account').selectOption('O');
  await expect(id('empty')).toBeVisible();
  await press('finish');
  await expect(page.getByTestId('sheet-delivery')).toHaveCount(0);
  const revoked=await page.evaluate(urls=>Promise.all(urls.map(async url=>{
    try { return !(await fetch(url)).ok; } catch { return true; }
  })), publicUrls);
  expect(revoked).toEqual([true,true]);
});

for (const choice of ['hold','private','stop','decline']) {
  test('FINAL-AT13 · actual early route '+choice+' produces only a worker sheet',async({page},info)=>{
    const id=(key:string)=>page.getByTestId('pb-'+key);
    await page.goto('/?model=enterprise');
    await id('lang-en').click();
    await id('start-hand').click();
    await id('open-UC-013').click();
    await id('consult-skip').click();
    await id('view').selectOption('choice');
    await page.locator('main textarea').fill('SYNTHETIC_PRIVATE_CLOSURE_NOTE');
    await id('choice-'+choice).click();
    if(choice!=='stop') await id('finish').click();
    await saveSheet(page,info,choice);
    await expect(page.getByTestId('sheet-contents')).not.toContainText('SYNTHETIC_PRIVATE_CLOSURE_NOTE');
    await id('account').selectOption('O');
    await expect(id('empty')).toBeVisible();
    await id('finish').click();
    await expect(page.getByTestId('sheet-download')).toHaveCount(0);
  });
}

for (const [lang, width] of [['ja',320],['en',390]] as const) {
  test('FINAL-AT06/14 · '+lang+' · handoff controls at 200% zoom',async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto('/?model=enterprise');
    await page.evaluate(()=>{document.documentElement.style.zoom='2';});
    await page.getByTestId('pb-lang-'+lang).press('Enter');
    await page.getByTestId('pb-start-hand').press('Enter');
    await page.getByTestId('pb-account').selectOption('R');
    await page.getByTestId('sheet-preview').press('Enter');
    await expect(page.getByTestId('sheet-confirm')).toHaveAccessibleName(lang==='ja'?'この立場で掲載内容を確認する':'Confirm the contents for this role');
    await page.getByTestId('sheet-confirm').press('Space');
    await expect(page.getByTestId('sheet-generate')).toBeEnabled();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  });
}
