// From the repository root: node scripts/capture-enterprise-ux.mjs [implementation-commit]
// --probe-baseline http://127.0.0.1:4178 tests the old selectors only and publishes nothing.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

const output = resolve(process.env.HACI_CAPTURE_OUTPUT || 'docs/circle-model/reports/ux-v21-evidence');
const baseline = 'd901c0965f4c453d4367a25ab3433ebb1c89a3e2';
const probe = process.argv[2] === '--probe-baseline';
if (probe) assert.match(process.argv[3] ?? '', /^http:\/\/127\.0\.0\.1:\d+$/);
const target = probe ? null : execFileSync('git', ['rev-parse', '--verify', '--end-of-options',
  (process.argv[2] || 'HEAD') + '^{commit}'], { encoding: 'utf8' }).trim();
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const viewports = [[1280, 960], [390, 844], [320, 768]];
const languages = ['ja', 'en'];
const route = '/?model=enterprise';
const stages = [
  'board', 'worker', 'org', 'circle', 'agenda', 'diff', 'agreement', 'plan', 'rate', 'reframe',
  'cycle2', 'cycle3', 'cycle4', 'cycle5', 'cycle6', 'timeline', 'assets', 'hr', 'report', 'export', 'future',
];
const paired = ['entry', 'board', 'context', 'circle', 'rate', 'timeline', 'hr'];
const reproduction = ['numeric-input', 'numeric-report'];
const tours = Array.from({ length: 11 }, (_, i) => 'tour-' + String(i + 1).padStart(2, '0'));
const extra = ['pick-review', 'd42', 'report', ...tours];
const manifest = {
  capturedAt: new Date().toISOString(), node: process.version, platform: process.platform, browser: '',
  scriptSha256: sha(await readFile(new URL(import.meta.url))), builds: {}, route,
  conditions: [
    'Fresh browser context per journey, localized, Asia/Tokyo, default theme, reduced motion and DPR 1.',
    'Phone sizes emulate touch and a mobile viewport. Tutorial captures show the viewport. Other PNGs show the full page from the top.',
    'Paired entry and manual board lead to the empty UC-013 worker input. Guided UC-013 is paused and stepped through all 21 stages.',
    'The D42 detail and the history use fictional worker records. HR uses a separate synthetic population.',
    'Baseline only: reproduce numeric-only required fields and inspect raw role and purpose keys. This is a separate diagnostic.',
    'Actions are logged in order. No human comprehension, physical device or timed playback result follows from these captures.',
  ],
  gates: {
    journey: 'Expected screen or scene, prescribed interactions, no page exceptions or downloads.',
    manual: 'Reproduce baseline numeric-only confirmation and raw keys. Verify new rejection of a bare number and both selected labels.',
    timeline: 'Select D42 from the worker chart and confirm its action history and the corresponding table row.',
    geometry: 'No page-level horizontal overflow. Check PNG dimensions against CSS width and capture height at DPR 1.',
    integrity: 'Every expected image occurs once, its file hash matches after writing and each pair shares language, stage and viewport.',
  },
  images: [], journeys: [], pairs: [],
};

// Keep the git archive, shared lock and isolated Vite build pattern from capture-enterprise.mjs.
// No staged changes, local research directories or existing dist assets enter either build.
async function serve(root, label, commit) {
  await mkdir(root);
  const archive = join(root, 'app.tar');
  execFileSync('git', ['archive', '--output', archive, commit, '--', 'src', 'public', 'index.html',
    'docs/circle-model/reference/prototype-v07/case_circle_catalog.json', 'docs/circle-model/enterprise-v2',
    'vite.config.ts', 'tsconfig.json', 'package.json', 'package-lock.json']);
  execFileSync('tar', ['-xf', archive, '-C', root]);
  const lock = sha(await readFile(join(root, 'package-lock.json')));
  assert.equal(lock, sha(await readFile('package-lock.json')), 'Both archives require the installed dependency lock.');
  await symlink(resolve('node_modules'), join(root, 'node_modules'), 'dir');
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--logLevel', 'error'], { cwd: root });
  const dist = join(root, 'dist');
  const files = {};
  for (const file of (await readdir(dist, { recursive: true, withFileTypes: true }))
    .filter(item => item.isFile()).map(item => join(item.parentPath, item.name).slice(dist.length + 1)).sort()) {
    files[file] = sha(await readFile(join(dist, file)));
  }
  manifest.builds[label] = { commit, lock, files, sha256: sha(JSON.stringify(files)) };
  return preview({ root, logLevel: 'error', preview: { host: '127.0.0.1', port: 0, open: false } });
}

async function journey(browser, folder, origin, build, lang, [width, height], flow) {
  const after = build === 'after';
  const run = { key: [build, lang, width, flow].join('-'), build, lang, viewport: [width, height], flow, actions: [], steps: [] };
  const page = await browser.newPage({ viewport: { width, height }, locale: lang, timezoneId: 'Asia/Tokyo',
    reducedMotion: 'reduce', deviceScaleFactor: 1, hasTouch: width < 768, isMobile: width < 768 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('download', () => errors.push('Unexpected download'));
  page.setDefaultTimeout(10000);
  const id = name => page.getByTestId(name);
  async function press(...names) {
    for (const name of names) {
      await id(name).click();
      run.actions.push({ click: name });
    }
  }
  async function capture(stage) {
    const file = [build, lang, width, stage].join('-') + '.png';
    const fullPage = flow !== 'tour';
    const geometry = await page.evaluate(async reset => {
      await document.fonts.ready;
      if (reset) window.scrollTo({ top: 0, behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const doc = document.documentElement;
      return { scrollWidth: doc.scrollWidth, documentHeight: doc.scrollHeight, scrollY: window.scrollY,
        screen: document.querySelector('[data-testid="pb-screen"]')?.dataset.page,
        demoStage: document.querySelector('[data-testid="pb-demo"]')?.dataset.stage,
        scene: document.querySelector('[data-testid="pb-tour"]')?.dataset.scene,
        headings: Array.from(document.querySelectorAll('h1,h2,h3')).filter(el => el.getClientRects().length)
          .map(el => el.innerText.trim()).filter(Boolean).slice(0, 8) };
    }, fullPage);
    assert.equal(geometry.scrollWidth, width, file + ' horizontal overflow');
    if (flow === 'tour') {
      assert.equal(geometry.scrollY, 0, file + ' viewport moved');
      assert.equal(geometry.documentHeight, height, file + ' scene requires vertical scrolling');
    }
    const bytes = await page.screenshot({ path: join(folder, file), fullPage, animations: 'disabled' });
    const pngSize = [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
    assert.deepEqual(pngSize, [width, fullPage ? geometry.documentHeight : height], file + ' size');
    const source = manifest.builds[build];
    manifest.images.push({ file, stage, build, commit: source?.commit, buildSha256: source?.sha256, lang, viewport: run.viewport,
      journey: run.key, actions: run.actions.length, sha256: sha(bytes), bytes: bytes.length, pngSize, fullPage, ...geometry });
    run.steps.push({ stage, file, actions: run.actions.length });
  }

  try {
    await page.goto(origin + route);
    await press('pb-lang-' + lang);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    if (flow === 'manual') {
      await expect(id('pb-start-demo')).toBeVisible();
      await expect(id('pb-start-hand')).toBeVisible();
      await capture('entry');
      await press('pb-start-hand');
      await expect(id('pb-open-UC-013')).toBeVisible();
      await capture('board');
      await press('pb-open-UC-013');
      await expect(id(after ? 'pb-pick-current-routine' : 'pb-original')).toBeVisible();
      await capture('context');
      if (!after) {
        await id('pb-original').fill('1');
        run.actions.push({ fill: 'pb-original', value: '1' });
        const button = lang === 'ja' ? '入力から整理案を作る' : 'Prepare draft from text';
        await page.getByRole('button', { name: button, exact: true }).click();
        run.actions.push({ clickByName: button });
        await expect(id('pb-edit-current')).toHaveValue('1');
        await expect(id('pb-confirm')).toBeDisabled();
        for (const [name, value] of [['pb-edit-issue', '2'], ['pb-edit-desired', '3']]) {
          await id(name).fill(value);
          run.actions.push({ fill: name, value });
        }
        await press('pb-confirm');
        await expect(page.locator('.pb-notice').first().locator('p')).toHaveText(['1', '2']);
        await capture('numeric-input');
        await press('pb-choice-request', 'pb-grant');
        await id('pb-view').selectOption('report');
        run.actions.push({ select: 'pb-view', value: 'report' });
        await expect(id('pb-history')).toContainText('O · meeting · request');
        await capture('numeric-report');
      } else {
        await id('pb-original').fill('1');
        run.actions.push({ fill: 'pb-original', value: '1' });
        await expect(id('pb-original')).toHaveAttribute('aria-invalid', 'true');
        await expect(id('pb-prepare')).toBeDisabled();
        await id('pb-original').clear();
        run.actions.push({ fill: 'pb-original', value: '' });
        const labels = await Promise.all(['routine', 'interrupted'].map(key => id('pb-pick-current-' + key).innerText()));
        await press('pb-pick-current-routine', 'pb-pick-current-interrupted', 'pb-pick-issue-time', 'pb-pick-next',
          'pb-pick-desired-focus', 'pb-pick-constraints-hours', 'pb-pick-next',
          'pb-pick-available-material', 'pb-pick-point-slot', 'pb-pick-next');
        await expect(id('pb-pick-review')).toBeVisible();
        for (const label of labels) await expect(id('pb-picked-current')).toContainText(label.trim());
        await capture('pick-review');
        await press('pb-confirm');
        await expect(id('pb-choice-request')).toBeVisible();
      }
    } else if (flow === 'tour') {
      await press('pb-tour-start');
      for (const [i, stage] of tours.entries()) {
        if (i) await press('pb-tour-next');
        await expect(id('pb-tour')).toHaveAttribute('data-scene', String(i + 1));
        await expect(id('pb-tour')).toHaveAttribute('data-status', i === tours.length - 1 ? 'completed' : 'paused');
        await expect(id('pb-tour')).toBeInViewport();
        await capture(stage);
      }
      await press('pb-tour-exit');
      await expect(id('pb-tour')).toBeHidden();
    } else {
      await press('pb-start-demo', 'pb-pause');
      await expect(id('pb-demo')).toHaveAttribute('data-status', 'paused');
      for (const [i, stage] of stages.entries()) {
        if (i) await press('pb-next');
        await expect(id('pb-demo')).toHaveAttribute('data-stage', stage);
        if (stage === 'circle') await expect(id('circle-detail-03-worker')).toBeVisible();
        if (stage === 'rate') await expect(id('pb-cycles')).toContainText('75%');
        if (stage === 'timeline') await expect(id('pb-timeline')).toBeVisible();
        if (stage === 'hr') await expect(id('pb-hr')).toBeVisible();
        if (['circle', 'rate', 'timeline', 'hr'].includes(stage)) await capture(stage);
        if (after && stage === 'timeline') {
          await expect(id('pb-trend')).toBeVisible();
          await press('pb-trend-period-3');
          await expect(id('pb-trend-detail')).toHaveAttribute('data-cycle', '3');
          await expect(id('pb-trend-detail')).toContainText('D42');
          await expect(id('pb-trend-score')).toBeVisible();
          await expect(id('pb-period-3')).toHaveAttribute('aria-pressed', 'true');
          await capture('d42');
        }
        if (after && stage === 'report') {
          await expect(id('pb-history')).toBeVisible();
          await capture('report');
        }
      }
      await expect(id('pb-demo')).toHaveAttribute('data-status', 'completed');
    }
    assert.deepEqual(errors, []);
    manifest.journeys.push({ ...run, result: 'PASS' });
    console.log(run.key, run.actions.length, 'actions,', run.steps.length, 'screens');
  } catch (error) {
    console.error('Capture failed:', run.key, 'after', run.actions.length, 'actions at', run.steps.at(-1)?.stage);
    throw error;
  } finally {
    await page.close();
  }
}

async function verify(folder) {
  const index = new Map(manifest.images.map(image => [image.file, image]));
  assert.equal(index.size, manifest.images.length, 'Duplicate evidence path');
  const docs = [
    '# Phase B v2.1　操作画面の比較', '',
    '[画像ごとのハッシュ、寸法、操作、検査結果](comparison-manifest.json) · [改修前の調査](../ux-v21-audit.md)', '',
    '改修前 ' + baseline + ' から改修後 ' + target + ' への比較。各版を別々の Git アーカイブからビルドした。',
    'PC とタッチ対応のモバイル相当で、言語、画面幅、テーマ、操作をそろえた。詳細デモは一時停止後に各場面を送った。',
    'チュートリアルは表示領域、ほかはページ全体を撮影した。役割切り替え、理解度、実機、時間経過による再生の検証は別に扱う。',
    'UC-013 は架空の勤務内学習事例。人事画面は独立した架空の集計。', '',
    '全11場面で縦スクロール不要と表示位置を検査した。撮影時に、画面の到達、横はみ出し、ページ例外、意図しないダウンロード、寸法、保存後の SHA-256 を検査した。',
    '操作数は各経路の最初から画像の時点までのクリック、入力、選択の累計。旧版の数字だけの入力は不具合再現用の別操作。', '',
  ];
  const verifyFile = async (build, stage, lang, viewport) => {
    const file = [build, lang, viewport[0], stage].join('-') + '.png';
    const image = index.get(file);
    assert.ok(image, 'Missing image ' + file);
    assert.deepEqual(image.viewport, viewport);
    assert.equal(sha(await readFile(join(folder, file))), image.sha256, file + ' hash');
    index.delete(file);
    return file;
  };
  for (const lang of languages) for (const viewport of viewports) {
    docs.push('## ' + lang.toUpperCase() + '　' + viewport.join('×'), '',
      '| 場面 | 改修前 | 改修後 |', '|---|---|---|');
    for (const stage of paired) {
      const before = await verifyFile('before', stage, lang, viewport);
      if (probe) continue;
      const after = await verifyFile('after', stage, lang, viewport);
      manifest.pairs.push({ stage, lang, viewport, before, after });
      docs.push('| ' + stage + ' | [前](' + before + ') | [後](' + after + ') |');
    }
    docs.push('', '### 旧版の番号表示の再現', '');
    for (const stage of reproduction) {
      const file = await verifyFile('before', stage, lang, viewport);
      docs.push('- [' + stage + '](' + file + ')');
    }
    if (!probe) {
      docs.push('', '### 新版の操作', '');
      for (const stage of extra) {
        const file = await verifyFile('after', stage, lang, viewport);
        docs.push('- [' + stage + '](' + file + ')');
      }
      docs.push('');
    }
  }
  assert.equal(index.size, 0, 'Unexpected images');
  if (probe) return;
  manifest.result = { status: 'PASS', journeys: manifest.journeys.length, images: manifest.images.length, pairs: manifest.pairs.length };
  await writeFile(join(folder, 'README.md'), docs.join('\n'));
  await writeFile(join(folder, 'comparison-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
}

const temporary = await mkdtemp(join(tmpdir(), 'haci-ux-v21-'));
const folder = join(temporary, 'images');
let browser;
try {
  await mkdir(folder);
  browser = await chromium.launch({ executablePath: process.env.HACI_CHROME });
  manifest.browser = browser.version();
  for (const [build, commit] of [['before', baseline], ['after', target]]) {
    if (!commit) continue;
    const app = probe ? null : await serve(join(temporary, build), build, commit);
    try {
      const origin = probe ? process.argv[3] : 'http://127.0.0.1:' + app.httpServer.address().port;
      for (const lang of languages) for (const viewport of viewports) {
        for (const flow of build === 'before' ? ['manual', 'demo'] : ['manual', 'demo', 'tour']) {
          await journey(browser, folder, origin, build, lang, viewport, flow);
        }
      }
    } finally {
      await app?.close();
    }
  }
  await verify(folder);
  if (!probe) await cp(folder, output, { recursive: true });
  console.log('Verified', manifest.images.length, 'images.', probe ? 'Probe only. No files published.' : output);
} finally {
  await browser?.close();
  await rm(temporary, { recursive: true, force: true });
}
