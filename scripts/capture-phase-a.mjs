// Run from the repository root: node scripts/capture-phase-a.mjs [v1.1 commit]
// Both builds come from Git, never from the checkout's dist or uncommitted files.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

const output = resolve(process.env.HACI_CAPTURE_OUTPUT || 'docs/circle-model/reports/v11-evidence');
const baseline = '2e91cf53a3c6f982d92c52b2bb523b0edda26c8c';
const target = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', (process.argv[2] || 'HEAD') + '^{commit}'], { encoding: 'utf8' }).trim();
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const manifest = {
  capturedAt: new Date().toISOString(), browser: '', node: process.version, builds: {},
  route: '/?model=circle', mode: 'hands-on', design: 'Default accent of each version, reduced motion, DPR 1',
  scenario: [
    'Language selected (before choosing a case), why-01, UC-013, W1, R1 and R2.',
    'Consent to proposal only. Workload and staffing unknown. Current action 1.',
    'Willing to accommodate. Both replies entered using the v1.0 sample wording in the active language.',
    'Proceed, G1. Both confirm purpose and approve the same revision. No plan or observation sharing.',
    'Both tracks, Jan 4 and Jan 31, 2027. Department reported delivered, worker partial, wellbeing unchanged, tried, adjust conditions.',
  ],
  measurements: 'Cumulative successful Playwright actions via the case picker, including inspection. One click, check, selectOption, fill or Escape counts as one. Scrolling and captures excluded. Not time on task or a human study.',
  framing: 'CSS pixels. Full page at entry and negotiation. Vertical crops for the circle, next action through follow-up entry, and the top of the review through its result. Details use a viewport after opening full replies (v1.0) or organization 05 (v1.1).',
  images: [],
};

async function serveCommit(root, version, commit) {
  await mkdir(root);
  const archive = join(root, 'app.tar');
  execFileSync('git', ['archive', '--output', archive, commit, '--', 'src', 'public', 'index.html',
    'docs/circle-model/reference/prototype-v07/case_circle_catalog.json',
    'vite.config.ts', 'tsconfig.json', 'package.json', 'package-lock.json']);
  execFileSync('tar', ['-xf', archive, '-C', root]);
  const lock = hash(await readFile(join(root, 'package-lock.json')));
  assert.equal(lock, hash(await readFile('package-lock.json')), 'Run with the same dependency lock as both builds');
  await symlink(resolve('node_modules'), join(root, 'node_modules'), 'dir');
  // Vite uses the working directory in chunk IDs. Build from each archive to match npm run build.
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--logLevel', 'error'], { cwd: root });
  const assets = join(root, 'dist/assets');
  const bundles = {};
  for (const file of (await readdir(assets)).sort()) {
    if (/\.(css|js)$/.test(file)) bundles[file] = hash(await readFile(join(assets, file)));
  }
  manifest.builds[version] = { commit, lock, bundles };
  return preview({ root, logLevel: 'error', preview: { host: '127.0.0.1', port: 0, open: false } });
}

async function walk(page, images, url, version, lang) {
  const { width, height } = page.viewportSize();
  const revised = version === 'v11';
  const id = key => page.getByTestId(key);
  const t = (ja, en) => lang === 'ja' ? ja : en;
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(8000);
  let actions = 0;
  async function act(locator, method = 'click', value) {
    await locator[method](value);
    actions++;
  }
  const next = () => act(id('circle-next'));
  const choose = (group, value) => act(id(group).locator(`button[data-value="${value}"]`));
  const select = (key, value) => act(id(key), 'selectOption', value);
  const bounds = locator => locator.evaluate(node => {
    const r = node.getBoundingClientRect();
    return { top: Math.floor(r.top + scrollY), bottom: Math.ceil(r.bottom + scrollY), height: Math.round(r.height) };
  });
  async function capture(scene, first, last) {
    await page.evaluate(() => document.fonts.ready);
    const file = `${version}-${lang}-${width}-${scene}.png`;
    const fullPage = scene !== 'detail';
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    if (revised) assert.equal(scrollWidth, width, file + ' has horizontal overflow');
    let clip;
    if (last) {
      const y = first ? Math.max(0, (await bounds(first)).top - 8) : 0;
      clip = { x: 0, y, width, height: (await bounds(last)).bottom + 8 - y };
    }
    const figure = id('circle-figure');
    const geometry = await figure.isVisible() ? { figure: await bounds(figure) } : {};
    if (scene === 'review') geometry.review = await bounds(id('circle-product-review'));
    const bytes = await page.screenshot({ path: join(images, file), fullPage, clip, animations: 'disabled' });
    manifest.images.push({ file, sha256: hash(bytes), viewport: [width, height], actions, scrollWidth,
      ...geometry, pngSize: [bytes.readUInt32BE(16), bytes.readUInt32BE(20)] });
  }

  await page.goto(url + manifest.route);
  await act(id('language-selection').getByRole('button', { name: t('日本語', 'English'), exact: true }));
  await capture('entry');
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
    if (!index) await capture('negotiation');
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
  const rev = await id('circle-revision').getAttribute('data-revision');
  const summary = id('circle-action-summary');
  await capture('circle', id('circle-diagram'), summary);
  if (revised && width < 768) {
    await act(id('circle-half-organization'));
    await expect(id('circle-detail-05-organization')).toBeVisible();
    await capture('organization', id('circle-diagram'), summary);
  }
  if (revised) {
    await act(id('circle-detail-05-organization'));
    const dialog = id('circle-detail');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(replies[0].commitment);
    await capture('detail');
    await act(page.keyboard, 'press', 'Escape');
    await expect(dialog).not.toBeVisible();
  } else {
    const open = page.getByText(t('回答の原文・条件を見る', 'Read full replies and conditions'), { exact: true });
    await act(open);
    await open.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await capture('detail');
    await act(open);
  }
  await expect(id('circle-revision')).toHaveAttribute('data-revision', rev);
  await expect(id('circle-approval-status')).toHaveAttribute('data-status', 'approved');
  if (revised) await expect(id('circle-enrollment')).toBeVisible();
  await capture('follow-entry', summary, revised ? id('circle-enrollment') : id('circle-next'));
  await next();

  await select('circle-follow-up-view', 'both');
  for (const phase of ['baseline', 'followup']) {
    const later = phase === 'followup';
    await select('follow-up-phase', phase);
    await select('follow-up-delivery-org', later ? 'delivered' : 'unknown');
    await select('follow-up-delivery-worker', later ? 'partial' : 'unknown');
    await act(id('follow-up-next'));
    await select('follow-up-wellbeing', later ? 'unchanged' : 'unknown');
    await select('follow-up-learning-activity', later ? 'tried' : 'not_started');
    await act(id('follow-up-next'));
    await select('follow-up-next-choice', later ? 'change' : '');
    await act(id('follow-up-record'));
  }
  await expect(id('follow-up-comparison')).toHaveAttribute('data-disagreement', 'true');
  await expect(id('circle-product-review')).toBeVisible();
  await expect(id('follow-up-share-preview')).toHaveAttribute('data-fields', '');
  await capture('review', null, id('circle-product-review'));
  assert.deepEqual(errors, []);
  console.log(version, lang, width, actions, 'scripted actions, plan revision', rev);
  return rev;
}

const temporary = await mkdtemp(join(tmpdir(), 'haci-phase-a-'));
const images = join(temporary, 'images');
let browser;
try {
  await mkdir(images);
  browser = await chromium.launch({ executablePath: process.env.HACI_CHROME });
  manifest.browser = browser.version();
  for (const [version, commit] of [['v10', baseline], ['v11', target]]) {
    const server = await serveCommit(join(temporary, version), version, commit);
    try {
      const url = 'http://127.0.0.1:' + server.httpServer.address().port;
      for (const lang of ['ja', 'en']) for (const [width, height] of [[1280, 960], [390, 844], [320, 768]]) {
        const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', locale: lang });
        const rev = await walk(page, images, url, version, lang);
        assert.ok(rev);
        manifest.planRevision ??= rev;
        assert.equal(rev, manifest.planRevision, 'Matched states must have the same plan revision');
        await page.close();
      }
    } finally { await server.close(); }
  }
  await writeFile(join(images, 'comparison-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  await cp(images, output, { recursive: true });
  console.log('Captured', manifest.images.length, 'screens in', output);
} finally {
  await browser?.close();
  await rm(temporary, { recursive: true, force: true });
}
