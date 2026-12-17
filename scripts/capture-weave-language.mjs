// Compare actual builds using independent browser sessions. Only loopback serves the supplied directory.
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { chromium } from '@playwright/test';

const [site, output, revision] = process.argv.slice(2);
if (!site || !output || !revision) throw Error('Usage: node scripts/capture-weave-language.mjs <built directory> <output directory> <source commit | development>');
const root = path.resolve(site);
const digest = buffer => createHash('sha256').update(buffer).digest('hex');
const source = await readFile(path.join(root, 'source.json'), 'utf8').then(JSON.parse).catch(() => null);
if (revision !== 'development' && source?.commit !== revision) throw Error('Wrong CI build');
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const server = createServer(async (req, res) => {
  try {
    const uri = new URL(req.url, 'http://localhost').pathname;
    const file = path.resolve(root, '.' + (uri === '/' ? '/index.html' : decodeURIComponent(uri)));
    if (!file.startsWith(root + path.sep)) throw Error('Path');
    res.setHeader('content-type',mime[path.extname(file)] || 'application/octet-stream');
    res.end(await readFile(file));
  } catch {res.statusCode=404;res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url = 'http://127.0.0.1:' + server.address().port + '/?model=enterprise';
const browser = await chromium.launch({executablePath:process.env.HACI_CHROME || undefined});
const capture = [], errors=[];
const time = new Date().toISOString();
await mkdir(output,{recursive:true});
const entries=[];
for(const language of ['ja','en']) for (const width of [320,390,1280]) for (const zoom of [1,2]) entries.push({language,width,zoom});

async function run({language,width,zoom}) {
 const context=await browser.newContext({viewport:{width,height:844}, reducedMotion:'reduce',locale:language});
 const page=await context.newPage();
 page.setDefaultTimeout(8000);
 page.on('pageerror',error=>errors.push({language,width,zoom,error:error.message}));
 const id=n=>page.getByTestId(n);
 const press=n=>id(n).press('Enter');
 async function inspect(screen, element, steps, retainImage=true) {
  const el=element.first(); await el.waitFor(); await el.scrollIntoViewIfNeeded();
  const data=await page.evaluate(()=>{
    const visible=e=>e.getClientRects().length && getComputedStyle(e).visibility!=='hidden';
    const controls=[...document.querySelectorAll('button,select,input:not([type=hidden]),textarea,a[href]')].filter(visible);
    const name=c=>c.getAttribute('aria-label') || (c.getAttribute('aria-labelledby')||'').split(' ').map(k=>document.getElementById(k)?.textContent||'').join('').trim() || [...(c.labels||[])].map(l=>l.textContent).join('').trim() || (['BUTTON','A'].includes(c.tagName)?c.textContent.trim():'') || c.title;
    return {page:document.querySelector('[data-page]')?.getAttribute('data-page') || null,
      documentTitle:document.title, scrollWidth:document.documentElement.scrollWidth, viewport:innerWidth,
      heading:document.querySelector('h1')?.innerText, namedControls:controls.filter(name).length,
      unnamedControls:controls.filter(c=>!name(c)).map(c=>c.getAttribute('data-testid')||c.tagName),
      unresolvedDescriptions:controls.filter(c=>c.getAttribute('aria-describedby')?.split(/\s+/).some(key=>!document.getElementById(key))).map(c=>c.getAttribute('data-testid')||c.tagName)};
  });
  const evidence={language,width,zoom,screen,steps,...data};
  // Retain comparison images at matched desktop/mobile sizes and the narrowest enlarged entry.
  if (retainImage && ((zoom===1 && [390,1280].includes(width)) || (width===320 && zoom===2 && ['entry','home','tour','completion'].includes(screen)))) {
   const name=[language,width,'x'+zoom,screen].join('-')+'.png';
   const buf=await page.screenshot({path:path.join(output,name),animations:'disabled'});
   Object.assign(evidence,{file:name,bytes:buf.length,sha256:digest(buf)});
  }
  capture.push(evidence);
 }
 async function open() {
  await page.goto(url);await id('pb-lang-'+language).waitFor();await page.evaluate(z=>document.documentElement.style.zoom=z, String(zoom));
 }
 await open();await inspect('entry',id('pb-lang-'+language),'Open Enterprise');
 await press('pb-lang-'+language);await inspect('home',id('pb-tour-start'),'Choose language');
 await press('pb-tour-start');await inspect('tour',id('pb-tour'),'Start tour');
 for(let i=1;i<11;i++){
  await id('pb-tour-menu').selectOption(String(i));
  await inspect('tour-'+(i+1),id('pb-tour'),'Open tutorial scene '+(i+1),false);
 }
 await press('pb-tour-demo');
 await inspect('demo',id('pb-jump'),'Detailed demo');
 for(let i=1;i<21;i++){
  await id('pb-jump').selectOption(String(i));
  await inspect('guided-'+(i+1),id('pb-screen'),'Open guided scene '+(i+1),false);
 }
 await id('pb-jump').selectOption('4');await inspect('agenda',id('pb-agenda'),'Select agenda scene');
 await id('pb-jump').selectOption('15');await inspect('timeline',id('pb-trend-tab-3'),'Select timeline scene');
 await id('pb-jump').selectOption('20');await inspect('completion',id('sheet-preview'),'Open final scene');
 await press('sheet-preview');await inspect('contents',id('sheet-contents'),'Preview employee record');
 await open();await press('pb-lang-'+language);await press('pb-start-hand');await inspect('board',id('pb-open-UC-013'),'Explore a case');
 await press('pb-open-UC-013');await inspect('consultation',id('pb-consult'),'Open C; approach consultation');
 await press('pb-consult-skip');await inspect('context',id('pb-screen'),'Skip optional consultation');
 await id('pb-account').selectOption('O');await inspect('empty',id('pb-empty'),'Open workplace role before permission');
 await id('pb-account').selectOption('R');await inspect('hr',id('sheet-preview'),'Open HR');
 await open();await press('pb-lang-'+language);await press('pb-start-r3');await inspect('r3',id('r3-projection'),'Open observation record');
 await context.close();
 console.log(language,width,zoom,'completed');
}
try {
 for (const entry of entries) await run(entry);
} finally {
 await browser.close();server.close();
 await writeFile(path.join(output,'comparison.json'), JSON.stringify({created:time,revision,source, browser:browser.version(),entryHtmlSha256:digest(await readFile(path.join(root,'index.html'))), capture,errors},null,2)+'\n');
}
console.log(capture.length+' screen checks; '+capture.filter(c=>c.file).length+' screenshots; '+errors.length+' page errors');
if(errors.length) process.exitCode=1;
