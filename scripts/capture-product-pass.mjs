import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const output = 'docs/circle-model/reports/v10-evidence';
await mkdir(output, { recursive: true });
const manifest = { case: 'UC-013', before: '7b5155d (v0.9 UI)', after: execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(), tone: 'teal', language: 'ja', reducedMotion: 'reduce', images: [] };
async function serve(root) {
  root = resolve(root);
  const server = createServer(async (req,res) => {
    try {
      const path = resolve(root, '.' + (new URL(req.url,'http://localhost').pathname === '/' ? '/index.html' : new URL(req.url,'http://localhost').pathname));
      if (!path.startsWith(root+'/')) throw Error();
      const body = await readFile(path);
      res.writeHead(200, {'Content-Type': {'.js':'application/javascript','.css':'text/css','.html':'text/html'}[extname(path)] || 'application/octet-stream'}).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  return {server,url:`http://127.0.0.1:${server.address().port}`};
}
const before = await serve(process.env.HACI_BEFORE_DIST || '/tmp/haci-v09-product-baseline');
const after = await serve('dist');
const browser = await chromium.launch({ executablePath:process.env.HACI_CHROME });
async function capture(page, version, width, name) {
  await page.evaluate(()=>document.fonts.ready);
  const filename = `${version}-${width}-${name}.png`;
  const bytes = await page.screenshot({path:`${output}/${filename}`,fullPage:true,animations:'disabled'});
  manifest.images.push({file:filename,width,state:name,sha256:createHash('sha256').update(bytes).digest('hex')});
  if (name === 'circle' || name === 'follow-up') {
    const diagram = page.getByTestId('circle-diagram');
    const closed = diagram.locator('xpath=ancestor::details[not(@open)][1]');
    if (!await diagram.isVisible()) await closed.locator(':scope > summary').click();
    const file = `${version}-${width}-${name}-artifact.png`;
    const data = await diagram.screenshot({path:`${output}/${file}`,animations:'disabled'});
    manifest.images.push({file,width,state:name+' (artifact; old collapsed circle opened for this crop only)',sha256:createHash('sha256').update(data).digest('hex')});
  }
}
try {
  for (const width of [1280,390]) for (const [version, site] of [['v09',before],['v10',after]]) {
    const page = await browser.newPage({viewport:{width,height:960},reducedMotion:'reduce'});
    const id=n=>page.getByTestId(n), next=()=>id('circle-next').click();
    await page.goto(site.url+'/?model=circle');
    await id('language-selection').getByRole('button',{name:'日本語',exact:true}).click();
    await capture(page,version,width,'entry');
    await id('why-start-case').click(); await id('enter-hands-on').click();
    await page.locator('[data-goal-id="why-01"]').click(); await next();
    await page.getByText('ケース番号から探す',{exact:true}).click(); await id('case-select').selectOption('UC-013'); await next();
    await page.locator('[value="UC-013-W1"]').check(); await next();
    await page.locator('[value="UC-013-R1"]').check(); await page.locator('[value="UC-013-R2"]').check(); await next();
    await capture(page,version,width,'proposal');
    await id('proposal-share-consent').click(); await next();
    for (const name of ['org-workload','org-staffing','org-current']) { await id(name).locator('button').first().click(); await next(); }
    for (const request of ['R1','R2']) {
      await id('org-request-status').locator('[data-value="yes"]').click(); await next();
      const fields={commitment:request==='R1'?'勤務内30分を確保。問い合わせ当番を外し、田中の引継ぎ容量を確認した。':'教材一単元と勤務内の質問先を用意する。',owner:request==='R1'?'所属上司・佐藤（架空）':'教育担当・鈴木（架空）',startDate:'2027-01-05',reviewDate:'2027-01-31',workerRequest:'学びたい一単元を選んでください。'};
      while(await page.locator(`[data-step="org-reply"] [data-request-id="UC-013-${request}"]`).isVisible()) {
        const key=await id('circle-step').getAttribute('data-org-question');
        if(fields[key]) await page.locator(`input[data-condition="${key}"],textarea[data-condition="${key}"]`).fill(fields[key]);
        await next();
      }
    }
    await capture(page,version,width,'organization-reply');
    await id('final-choice').locator('[data-value="proceed"]').click(); await id('final-goal-option').locator('[data-value="UC-013-G1"]').click(); await next();
    await id('purpose-worker').click(); await id('purpose-organization').click(); await id('approve-worker').click(); await id('approve-organization').click();
    await capture(page,version,width,'circle'); await next();
    await id('circle-follow-up-view').selectOption('both');
    for(const phase of ['baseline','followup']) {
      await id('follow-up-phase').selectOption(phase);
      await id('follow-up-delivery-org').selectOption(phase==='baseline'?'unknown':'delivered');
      await id('follow-up-delivery-worker').selectOption(phase==='baseline'?'unknown':'partial');
      await id('follow-up-next').click(); await id('follow-up-wellbeing').selectOption(phase==='baseline'?'unknown':'unchanged');
      await id('follow-up-learning-activity').selectOption(phase==='baseline'?'not_started':'tried');
      await id('follow-up-next').click(); await id('follow-up-next-choice').selectOption(phase==='baseline'?'':'change'); await id('follow-up-record').click();
    }
    await capture(page,version,width,'follow-up'); await page.close();
  }
  await writeFile(`${output}/comparison-manifest.json`,JSON.stringify(manifest,null,2)+'\n');
  console.log(`Captured ${manifest.images.length} paired screens`);
} finally { await browser.close(); await Promise.all([before,after].map(s=>new Promise(r=>s.server.close(r)))); }
