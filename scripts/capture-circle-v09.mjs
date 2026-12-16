import { createHash } from 'node:crypto';
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join, resolve, extname } from 'node:path';
import { chromium } from '@playwright/test';

const archive = 'docs/circle-model/reference/prototype-v07';
const output = 'docs/circle-model/reports/v09-evidence';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const source = JSON.parse(await readFile(join(archive, 'SOURCE.json'), 'utf8'));
const report = { comparison: 'Circle v0.7 archive and Alter v0.9', referenceSource: source.source_commit,
  case: 'UC-008', pairedLanguage: 'ja', workerColor: 'teal', organizationColor: 'neutral',
  reducedMotion: 'reduce', deviceScaleFactor: 1, recordedAt: new Date().toISOString(), images: [] };

for (const file of source.files) {
  const body = await readFile(file.path);
  if (body.length !== file.bytes || sha256(body) !== file.sha256) {
    throw new Error(`Reference hash mismatch: ${file.path}`);
  }
}

async function serve(directory) {
  const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.png': 'image/png' };
  const root = resolve(directory);
  const server = createServer(async (request, response) => {
    try {
      const uri = new URL(request.url, 'http://localhost');
      const path = resolve(root, '.' + (uri.pathname === '/' ? '/index.html' : uri.pathname));
      if (!path.startsWith(root + '/')) throw new Error('Invalid asset path');
      const content = await readFile(path);
      response.writeHead(200, { 'Content-Type': mime[extname(path)] ?? 'application/octet-stream' });
      response.end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}

async function shot(page, version, viewport, index, state, { language = 'ja', fullPage = true } = {}) {
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(0, 0);
  if (fullPage) await page.evaluate(() => window.scrollTo(0, 0));
  const file = `${version}-${viewport.width}-${index}.png`;
  const body = await page.screenshot({ path: join(output, file), fullPage, animations: 'disabled' });
  report.images.push({ file, version, viewport, language, state, sha256: sha256(body), bytes: body.length });
}

const arc = (page, action, value) => page.locator(`main [data-action="${action}"]${value ? `[data-value="${value}"]` : ''}`);
async function captureReference(page, url, viewport) {
  await page.goto(url);
  await arc(page, 'tone', 'teal').click();
  await shot(page, 'v07', viewport, '01-intro', 'Teal selected, before starting the worker questions');
  await arc(page, 'start').click();
  await arc(page, 'why', 'why-02').click();
  await shot(page, 'v07', viewport, '02-worker', 'Worker aim why-02 selected');
  await arc(page, 'tohow').click();
  await arc(page, 'case', 'UC-008').click();
  await arc(page, 'towhat').click();
  await page.locator('[data-what="UC-008-W1"]').check();
  await arc(page, 'torequests').click();
  await page.locator('[data-request="UC-008-R2"]').check();
  await arc(page, 'tocircle').click();
  await shot(page, 'v07', viewport, '03-proposal', 'UC-008 W1 and R2, before sending the request');
  await arc(page, 'toorg').click();
  await arc(page, 'orgwhy', 'pending').click();
  await arc(page, 'orgnext').click();
  await shot(page, 'v07', viewport, '04-organization', 'R2 at the organization intent question');
  await arc(page, 'response', 'unknown').click();
  await arc(page, 'replynext').click();
  await arc(page, 'goal', 'hold').click();
  await shot(page, 'v07', viewport, '05-circle', 'R2 unconfirmed and worker holds');
}

async function captureAlter(page, url, viewport) {
  const id = name => page.getByTestId(name);
  const clickNext = () => id('circle-next').click();
  await page.goto(url + '?model=circle');
  await id('language-selection').getByRole('button', { name: '日本語', exact: true }).click();
  await id('why-start-case').click();
  await page.getByRole('button', { name: 'ティール', exact: true }).click();
  await shot(page, 'v09', viewport, '01-intro', 'Teal selected, before starting the worker questions');
  await id('enter-hands-on').click();
  await id('worker-goal').and(page.locator('[data-goal-id="why-02"]')).click();
  await shot(page, 'v09', viewport, '02-worker', 'Worker aim why-02 selected');
  await clickNext();
  const pick = id('case-select');
  if (!await pick.isVisible()) await pick.locator('xpath=ancestor::details[1]').locator(':scope > summary').click();
  await pick.selectOption('UC-008');
  await clickNext();
  await id('worker-action').and(page.locator('[value="UC-008-W1"]')).check();
  await clickNext();
  await id('worker-request').and(page.locator('[value="UC-008-R2"]')).check();
  await clickNext();
  await shot(page, 'v09', viewport, '03-proposal', 'UC-008 W1 and R2, before request-sharing consent');
  await id('proposal-share-consent').click();
  await clickNext();
  if (viewport.width === 1280) await shot(page, 'v09', viewport, '06-context', 'Organization workload, no value chosen');
  for (const scale of ['org-workload', 'org-staffing', 'org-current']) {
    await id(scale).locator('button[data-value=""]').click();
    await clickNext();
  }
  await shot(page, 'v09', viewport, '04-organization', 'R2 at the organization intent question');
  await id('org-request-status').locator('button[data-value="unknown"]').click();
  while (await page.locator('[data-step="org-reply"]').isVisible()) await clickNext();
  await id('final-choice').locator('button[data-value="hold"]').click();
  await clickNext();
  await shot(page, 'v09', viewport, '05-circle', 'R2 unconfirmed and worker holds');
  await clickNext();
  if (viewport.width === 1280) await shot(page, 'v09', viewport, '07-follow-up', 'First voluntary follow-up screen after the worker holds');
}

async function captureGuide(page, url, viewport) {
  await page.clock.install({ time: new Date('2027-01-01T00:00:00Z') });
  await page.goto(url + '?model=circle');
  await page.getByTestId('language-selection').getByRole('button', { name: 'English', exact: true }).click();
  await page.getByTestId('why-start-case').click();
  const start = page.getByTestId('enter-guided');
  await start.waitFor();
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000));
  await start.click();
  const guide = page.getByTestId('circle-guide');
  let outlined = false;
  for (let tick = 0; tick < 250; tick++) {
    await page.clock.runFor(500);
    const state = await guide.evaluate(element => ({ stage: element.dataset.stage, phase: element.dataset.phase, status: element.dataset.status }));
    if (state.status === 'error') throw new Error(`Autoplay failed on ${state.stage}`);
    if (!outlined && state.stage === 'org-reply' && state.phase === 'prompt') {
      await shot(page, 'v09', viewport, '08-guide', 'English autoplay prompt at R2 organization intent', { language: 'en', fullPage: false });
      outlined = true;
    }
    if (state.status === 'completed') {
      if (!outlined || state.stage !== 'follow-up') throw new Error('Autoplay evidence is incomplete');
      await shot(page, 'v09', viewport, '09-guide-follow-up', 'English autoplay finished at fictional follow-up', { language: 'en' });
      return;
    }
  }
  throw new Error('Autoplay did not finish in its expected window');
}

await mkdir(output, { recursive: true });
const reference = await serve(join(archive, 'dist'));
let alter;
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.HACI_CHROME });
  report.browser = browser.version();
  const referenceOnly = process.argv.includes('--reference-only');
  if (!referenceOnly) {
    const paths = (await readdir('dist/assets')).filter(path => /^CircleApp-.+\.(js|css)$/.test(path)).sort();
    if (!paths.some(path => path.endsWith('.js'))) throw new Error('Build Circle v0.9 before capturing');
    report.alterBuild = Object.fromEntries(await Promise.all(paths.map(async path => [path, sha256(await readFile(join('dist/assets', path)))])));
    alter = await serve('dist');
  }
  for (const viewport of [{ width: 1280, height: 960 }, { width: 390, height: 844 }]) {
    for (const [capture, site] of [[captureReference, reference], [captureAlter, alter]]) {
      if (!site) continue;
      const page = await browser.newPage({ viewport, locale: 'ja-JP', reducedMotion: 'reduce', deviceScaleFactor: 1 });
      try { await capture(page, site.url, viewport); }
      finally { await page.close(); }
    }
  }
  if (!referenceOnly) {
    const viewport = { width: 390, height: 844 };
    const page = await browser.newPage({ viewport, locale: 'en-US', reducedMotion: 'reduce', deviceScaleFactor: 1 });
    try { await captureGuide(page, alter.url, viewport); }
    finally { await page.close(); }
    await writeFile(join(output, 'comparison-manifest.json'), JSON.stringify(report, null, 2) + '\n');
  }
  console.log(`Captured ${report.images.length} frames with Chromium ${report.browser}`);
} finally {
  await browser?.close();
  await Promise.all([reference, alter].filter(Boolean).map(site => new Promise(resolve => site.server.close(resolve))));
}
