// Run at the repository root after committing: node scripts/capture-enterprise.mjs [commit]
// As in capture-phase-a.mjs, both apps come from git archives in isolated directories.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

const output = resolve(process.env.HACI_CAPTURE_OUTPUT || 'docs/circle-model/reports/pb-evidence');
const baseline = '37787e98db191d2f94606d16388853b1ffbf45e7';
const target = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', (process.argv[2] || 'HEAD') + '^{commit}'],
  { encoding: 'utf8' }).trim();
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const viewports = [[1280, 960], [390, 844], [320, 768]];
const stages = [
  'board', 'worker', 'org', 'circle', 'agenda', 'diff', 'agreement', 'plan', 'rate', 'reframe',
  'cycle2', 'cycle3', 'cycle4', 'cycle5', 'cycle6', 'timeline', 'assets', 'hr', 'report', 'export', 'future',
];
const cycleStages = ['rate', 'cycle2', 'cycle3', 'cycle4', 'cycle5', 'cycle6'];
const manifest = {
  capturedAt: new Date().toISOString(), node: process.version, platform: process.platform, browser: '',
  scriptSha256: sha(await readFile(new URL(import.meta.url))), builds: {},
  design: 'Full pages at DPR 1, default theme, reduced motion, localized browser contexts. Each journey starts in a fresh session.',
  comparison: [
    'Matched Phase A regression: before and after use /?model=circle, hands-on UC-013, why-01, W1, R1 and R2, proposal consent only.',
    'Workload and staffing unknown, current response 1. Both example replies accepted. G1, both purpose confirmations and plan approvals. No plan sharing.',
    'Phase B is a separate UC-013 guided simulation, not a paired outcome. HR uses an independent synthetic cohort. No export or dispatch.',
    'B trace shows paused, user-stepped stages. The six cycle labels refer to the guide sequence. Timed autoplay and human usability are separate checks.',
    'At 320 CSS px the A journey captures circles and the B journey captures the pre-meeting circle and first review. Larger profiles capture all stages.',
  ],
  measurements: 'Cumulative successful clicks, checks, selects and fills per journey. Navigation, scrolling, screenshots and assertions are excluded. Heights are CSS pixels.',
  images: [], journeys: [],
};

async function serve(root, label, commit) {
  await mkdir(root);
  const archive = join(root, 'app.tar');
  execFileSync('git', ['archive', '--output', archive, commit, '--', 'src', 'public', 'index.html',
    'docs/circle-model/reference/prototype-v07/case_circle_catalog.json', 'docs/circle-model/enterprise-v2',
    'vite.config.ts', 'tsconfig.json', 'package.json', 'package-lock.json']);
  execFileSync('tar', ['-xf', archive, '-C', root]);
  const lock = sha(await readFile(join(root, 'package-lock.json')));
  assert.equal(lock, sha(await readFile('package-lock.json')), 'Use the dependency lock shared by both revisions.');
  await symlink(resolve('node_modules'), join(root, 'node_modules'), 'dir');
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--logLevel', 'error'], { cwd: root });
  const assets = join(root, 'dist/assets');
  const bundles = {};
  for (const file of (await readdir(assets)).sort()) {
    if (/\.(js|css)$/.test(file)) bundles[file] = sha(await readFile(join(assets, file)));
  }
  manifest.builds[label] = { commit, lock, bundles };
  return preview({ root, logLevel: 'error', preview: { host: '127.0.0.1', port: 0, open: false } });
}

async function captureJourney(browser, images, origin, profile, lang, [width, height]) {
  const enterprise = profile === 'enterprise';
  const route = enterprise ? '/?model=enterprise' : '/?model=circle';
  const run = { profile, build: profile === 'before' ? 'before' : 'after', lang, viewport: [width, height],
    route, actions: 0, steps: [], cycles: [] };
  const page = await browser.newPage({ viewport: { width, height }, locale: lang, timezoneId: 'Asia/Tokyo',
    reducedMotion: 'reduce', deviceScaleFactor: 1, hasTouch: width < 768 });
  const id = key => page.getByTestId(key);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('download', () => errors.push('Unexpected download during simulation'));
  page.setDefaultTimeout(10000);
  async function act(locator, method = 'click', value) {
    await locator[method](value);
    run.actions++;
  }
  async function capture(stage) {
    const file = [profile, lang, width, stage].join('-') + '.png';
    const geometry = await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo({ top: 0, behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const doc = document.documentElement;
      return { scrollWidth: doc.scrollWidth, documentHeight: doc.scrollHeight,
        headings: Array.from(document.querySelectorAll('h1,h2,h3')).filter(el => el.getClientRects().length)
          .map(el => el.innerText.trim()).filter(Boolean).slice(0, 8) };
    });
    assert.equal(geometry.scrollWidth, width, file + ' has horizontal overflow');
    const bytes = await page.screenshot({ path: join(images, file), fullPage: true, animations: 'disabled' });
    manifest.images.push({ file, sha256: sha(bytes), bytes: bytes.length, viewport: run.viewport,
      pngSize: [bytes.readUInt32BE(16), bytes.readUInt32BE(20)], actions: run.actions, ...geometry });
    run.steps.push({ stage, file, actions: run.actions, documentHeight: geometry.documentHeight });
    const number = cycleStages.indexOf(stage) + 1;
    if (enterprise && number) run.cycles.push({ cycle: number, scheduledDay: 14 * number, stage, file, actions: run.actions });
  }

  try {
    await page.goto(origin + route);
    if (enterprise) {
      await act(id('pb-lang-' + lang));
      await expect(id('pb-start-demo')).toBeVisible();
      if (width !== 320) await capture('entry');
      await act(id('pb-start-demo'));
      await act(id('pb-pause'));
      const demo = id('pb-demo');
      await expect(demo).toHaveAttribute('data-status', 'paused');
      for (const stage of stages) {
        if (stage !== 'board') await act(id('pb-next'));
        await expect(demo).toHaveAttribute('data-stage', stage);
        if (width !== 320 || stage === 'circle' || stage === 'rate') await capture(stage);
        if (width === 320 && stage === 'rate') break;
      }
      assert.equal(run.cycles.length, width === 320 ? 1 : 6);
    } else {
      await phaseA({ page, id, act, capture, run, lang, width });
    }
    assert.deepEqual(errors, []);
    manifest.journeys.push(run);
    console.log(profile, lang, width, run.actions, 'actions,', run.steps.length, 'screens');
  } catch (error) {
    console.error('Capture failed', profile, lang, width, 'after', run.actions, 'actions at', run.steps.at(-1)?.stage);
    throw error;
  } finally {
    await page.close();
  }
}

async function phaseA({ page, id, act, capture, run, lang, width }) {
  const t = (ja, en) => lang === 'ja' ? ja : en;
  const next = () => act(id('circle-next'));
  const choose = (group, value) => act(id(group).locator(`button[data-value="${value}"]`));
  const select = (key, value) => act(id(key), 'selectOption', value);
  await act(id('language-selection').getByRole('button', { name: t('日本語', 'English'), exact: true }));
  await expect(id('why-start-case')).toBeVisible();
  if (width !== 320) await capture('entry');
  await act(id('why-start-case'));
  await act(id('enter-hands-on'));
  await act(page.locator('[data-goal-id="why-01"]'));
  await next();
  const picker = id('case-select');
  if (!await picker.isVisible()) await act(picker.locator('xpath=ancestor::details[1]/summary'));
  await select('case-select', 'UC-013');
  await next();
  await act(page.locator('[value="UC-013-W1"]'), 'check');
  await next();
  for (const request of ['R1', 'R2']) await act(page.locator(`[value="UC-013-${request}"]`), 'check');
  await next();
  await act(id('proposal-share-consent'));
  await expect(id('proposal-share-consent')).toHaveAttribute('data-shared', 'true');
  await next();
  for (const [name, value] of [['org-workload', ''], ['org-staffing', ''], ['org-current', '1']]) {
    await choose(name, value);
    await next();
  }
  const replies = [
    {
      commitment: t('1月5日14時から勤務内30分を確保。問い合わせ当番を外し、引継ぎ先の田中の容量確認済み。',
        'Reserve 30 paid minutes from 14:00 on Jan 5. Remove enquiry duty; cover capacity confirmed with Tanaka.'),
      owner: t('所属上司・佐藤（架空）', 'Line manager Sato (fictional)'),
    },
    {
      commitment: t('1月5日までに本人が選ぶ教材一単元と、勤務内の質問先・鈴木を用意する。',
        'Provide the selected unit and Suzuki as the on-duty question contact by Jan 5.'),
      owner: t('教育担当・鈴木（架空）', 'Training lead Suzuki (fictional)'),
    },
  ];
  for (const [index, reply] of replies.entries()) {
    const panel = page.locator(`[data-request-id="UC-013-R${index + 1}"]`);
    await expect(panel).toBeVisible();
    await choose('org-request-status', 'yes');
    await next();
    const fields = { ...reply, startDate: '2027-01-05', reviewDate: '2027-01-31',
      workerRequest: t('学びたい一単元を選んでください。', 'Please choose one unit to study.') };
    for (let i = 0; i < 12 && await panel.isVisible() && await id('circle-step').getAttribute('data-step') === 'org-reply'; i++) {
      const key = await panel.getAttribute('data-org-question');
      if (key !== 'freeReply') {
        assert.ok(Object.hasOwn(fields, key), 'Unexpected field ' + key);
        await act(panel.locator(`input[data-condition="${key}"],textarea[data-condition="${key}"]`), 'fill', fields[key]);
      }
      await next();
    }
  }
  await choose('final-choice', 'proceed');
  await choose('final-goal-option', 'UC-013-G1');
  await next();
  for (const key of ['purpose-worker', 'purpose-organization', 'approve-worker', 'approve-organization']) await act(id(key));
  await expect(id('circle-approval-status')).toHaveAttribute('data-status', 'approved');
  await expect(id('plan-share-preview')).toHaveAttribute('data-fields', '');
  run.planRevision = await id('circle-revision').getAttribute('data-revision');
  assert.ok(run.planRevision);
  manifest.phaseARevision ??= run.planRevision;
  assert.equal(run.planRevision, manifest.phaseARevision, 'Phase A comparison needs the same approved revision');
  await capture('circle');
  if (width < 768) {
    await act(id('circle-half-organization'));
    await expect(id('circle-detail-05-organization')).toBeVisible();
    await capture('organization');
  }
}

const temporary = await mkdtemp(join(tmpdir(), 'haci-enterprise-'));
const images = join(temporary, 'images');
let browser;
try {
  await mkdir(images);
  browser = await chromium.launch({ executablePath: process.env.HACI_CHROME });
  manifest.browser = browser.version();
  for (const [label, commit] of [['before', baseline], ['after', target]]) {
    const app = await serve(join(temporary, label), label, commit);
    try {
      const origin = 'http://127.0.0.1:' + app.httpServer.address().port;
      for (const profile of label === 'before' ? ['before'] : ['after', 'enterprise']) {
        for (const lang of ['ja', 'en']) for (const viewport of viewports) {
          await captureJourney(browser, images, origin, profile, lang, viewport);
        }
      }
    } finally {
      await app.close();
    }
  }
  await writeFile(join(images, 'comparison-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  await cp(images, output, { recursive: true });
  console.log('Captured', manifest.images.length, 'screens in', output);
} finally {
  await browser?.close();
  await rm(temporary, { recursive: true, force: true });
}
