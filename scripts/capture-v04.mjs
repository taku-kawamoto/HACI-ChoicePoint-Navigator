import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';
import { tourSteps } from '../src/demo/tourScript.ts';

const DEFAULT_URL = 'http://127.0.0.1:4189/';
const url = new URL(process.argv[2] ?? DEFAULT_URL);
const output = resolve('public/comparisons');
const desktop = { width: 1360, height: 1200 };
const narrow = { width: 620, height: 1000 };

const localized = (value, lang) => value && typeof value === 'object' ? value[lang] : value;
const target = (page, key) => page.locator(`[data-demo-target="${key}"]`);

async function verify(page, condition, lang) {
  const element = target(page, condition.target);
  const desired = localized(condition.value, lang);
  const state = expect(element);
  const assertion = condition.negate ? state.not : state;
  switch (condition.kind) {
    case 'exists': return assertion.toBeVisible();
    case 'missing': return assertion.toHaveCount(0);
    case 'text': return assertion.toContainText(String(desired));
    case 'value': return assertion.toHaveValue(String(desired));
    case 'checked': return assertion.toBeChecked({ checked: desired ?? true });
    case 'disabled': return desired === false ? assertion.toBeEnabled() : assertion.toBeDisabled();
    case 'attribute': return assertion.toHaveAttribute(condition.name, String(desired));
    default: throw new Error(`Unsupported capture condition: ${condition.kind}`);
  }
}

async function execute(page, operation, lang) {
  const element = target(page, operation.target);
  await expect(element).toBeVisible();
  switch (operation.kind) {
    case 'click': await element.click(); break;
    case 'select': await element.selectOption(operation.value); break;
    case 'check': await element.check(); break;
    default: throw new Error(`Unsupported capture operation: ${operation.kind}`);
  }
  for (const condition of operation.expect ?? []) await verify(page, condition, lang);
}

async function capture(page, scope) {
  const locator = target(page, scope);
  await expect(locator).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const buffer = await locator.screenshot({ type: 'png', animations: 'disabled', caret: 'hide', scale: 'css' });
  return { buffer, capturedAt: new Date().toISOString() };
}

function imageRecord({ buffer, capturedAt }, path, alt) {
  return {
    path, alt, capturedAt,
    width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20),
    sha256: createHash('sha256').update(buffer).digest('hex'),
  };
}

async function captureLocale(browser, lang, source) {
  const page = await browser.newPage({ viewport: desktop, reducedMotion: 'reduce' });
  try {
    await page.goto(url.href);
    const langLabel = lang === 'ja' ? '日本語' : 'English';
    const modeLabel = lang === 'ja' ? 'ハンズオンで操作する' : 'Try it yourself';
    await page.getByTestId('language-selection').getByRole('button', { name: langLabel, exact: true }).click();
    await expect(page.locator('[data-stage="why-how-what"]')).toBeVisible();
    await page.getByTestId('why-start-case').click();
    await expect(page.locator('[data-stage="case-intro"]')).toBeVisible();
    await page.getByTestId('mode-selection').getByRole('button', { name: modeLabel }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', lang);

    const captures = [];
    for (const step of tourSteps) {
      const viewport = ['same-revision', 'role-preview', 'observed-after'].includes(step.id) ? narrow : desktop;
      await page.setViewportSize(viewport);
      for (const operation of step.prepare) await execute(page, operation, lang);
      const before = await capture(page, step.captureTarget);
      await execute(page, step.operation, lang);
      for (const operation of step.after) await execute(page, operation, lang);
      for (const condition of step.expect) await verify(page, condition, lang);
      const after = await capture(page, step.captureTarget);
      if (before.buffer.equals(after.buffer)) throw new Error(`No visible change for ${lang}/${step.id}`);
      const beforePath = `comparisons/${lang}/${step.id}-before.png`;
      const afterPath = `comparisons/${lang}/${step.id}-after.png`;
      captures.push({
        entry: {
          id: step.id, step: step.section, locale: lang, source, caseId: 'development-demo-01',
          mode: 'hands-on', captureTarget: step.captureTarget, actionId: step.operation.target,
          operation: step.what[lang], expectation: step.result[lang], viewport,
          before: imageRecord(before, beforePath, step.beforeAlt[lang]),
          after: imageRecord(after, afterPath, step.afterAlt[lang]),
        },
        before: before.buffer, after: after.buffer,
      });
      console.log(`Captured ${lang}/${step.id}`);
    }
    return captures;
  } finally {
    await page.close();
  }
}

async function run() {
  const captureBuild = process.env.HACI_CAPTURE_BUILD;
  const server = process.argv[2] ? null : await preview({
    build: captureBuild ? { outDir: captureBuild } : undefined,
    preview: { host: url.hostname, port: Number(url.port), strictPort: true },
  });
  try {
    const response = await fetch(url.href);
    if (!response.ok) throw new Error(`Capture build unavailable at ${url.href}: ${response.status}`);
    const html = await response.text();
    const shellSha256 = createHash('sha256').update(html).digest('hex');
    const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/u)?.[1];
    if (!entryPath) throw new Error('Use a Vite production build for capture (npm run build).');
    const entryResponse = await fetch(new URL(entryPath, url));
    if (!entryResponse.ok) throw new Error('Capture build entry script unavailable.');
    const source = `built-entry-sha256:${createHash('sha256').update(Buffer.from(await entryResponse.arrayBuffer())).digest('hex')}`;
    const browser = await chromium.launch({
      executablePath: process.env.HACI_CHROME,
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    try {
      const captures = [];
      for (const lang of ['ja', 'en']) captures.push(...await captureLocale(browser, lang, source));
      for (const lang of ['ja', 'en']) await mkdir(resolve(output, lang), { recursive: true });
      for (const item of captures) {
        await writeFile(resolve('public', item.entry.before.path), item.before);
        await writeFile(resolve('public', item.entry.after.path), item.after);
      }
      await writeFile(resolve(output, 'manifest.json'), JSON.stringify({
        application: 'HACI Choice Point Navigator v0.5',
        browser: `Chromium ${browser.version()}`,
        method: 'Playwright operated the production build through the language, Golden Circle, case introduction and hands-on screens, then recorded PNG screenshots of the same rendered panel for each comparison.',
        source,
        shellSha256,
        entries: captures.map(capture => capture.entry),
      }, null, 2) + '\n');
    } finally {
      await browser.close();
    }
  } finally {
    await server?.close();
  }
}

await run();
