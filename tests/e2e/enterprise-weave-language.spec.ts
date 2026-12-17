import { expect, test } from '@playwright/test';

const names = {
 ja: {
  headline:'一人ひとりの希望を、職場の力に。', tour:'使い方を見る',
  first:'働き方について相談する', last:'学びを持ち帰る',
  optional:'相談、調整、共有、振り返りへの参加はそれぞれ任意です。',
  cases:['集中できる時間をつくりたい','仕事と生活の時間を大切にしたい','必要な研修に取り組む機会をつくりたい'],
 },
 en: {
  headline:'Better ways to work, together.',tour:'Take a guided tour',
  first:'Talk about your working conditions',last:'Take your learning forward',
  optional:'Consultation, workplace adjustments, sharing and follow-up are each optional.',
  cases:['Making time to focus','Making space for work and life','Making room for essential learning'],
 },
};

test('The enterprise tab has its product title before the application starts', async ({ page }) => {
  await page.route('**/*', route => route.request().resourceType() === 'script'
    ? route.abort()
    : route.continue());
  await page.goto('/?model=enterprise');
  await expect(page).toHaveTitle('HACI Circle · Powered by CAVAM');
  await expect(page.locator('#root')).toBeEmpty();

  await page.goto('/');
  await expect(page).toHaveTitle('HACI — Choice Point Navigator');
});

for (const lang of ['ja','en'] as const) {
 test('TPO-AT02/03/04/05/16 · product circle, optional journey and three fictional introductions · '+lang,async({page})=>{
  const copy=names[lang], id=(key:string)=>page.getByTestId('pb-'+key);
  await page.setViewportSize({width:lang==='ja'?320:1280,height:844});
  await page.goto('/?model=enterprise');
  await expect(page).toHaveTitle('HACI Circle · Powered by CAVAM');
  await expect(page.getByText('Powered by CAVAM', {exact:true})).toBeVisible();
  const disc=page.locator('.pb-disc');
  await expect(disc).toContainText('HACI');
  await expect(disc).toContainText('Circle');
  await expect(disc).not.toContainText('WHY');
  await expect(page.getByRole('heading',{level:1})).toHaveAccessibleName(/HACI Circle/);
  await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
  await id('lang-'+lang).press('Enter');
  await expect(page.getByRole('heading',{level:1})).toContainText(copy.headline);
  await expect(id('tour-start')).toHaveAccessibleName(copy.tour);
  await id('journey').locator('summary').press('Enter');
  const rows=id('journey').getByRole('listitem');
  await expect(rows).toHaveCount(10);
  await expect(rows.first()).toContainText(copy.first);
  await expect(rows.last()).toContainText(copy.last);
  await expect(page.getByText(copy.optional,{exact:true})).toBeVisible();
  await id('tour-start').press('Enter');
  const observed=new Set<string>();
  for(let i=0;i<11;i++) {
   if(i) await id('tour-menu').selectOption(String(i));
   const content=await id('tour').innerText();
   for(const title of copy.cases) if(content.includes(title)) observed.add(title);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
  }
  expect([...observed].sort()).toEqual([...copy.cases].sort());
 });
}
