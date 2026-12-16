import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { tourSteps } from '../../src/demo/tourScript';
import { modeName, selectLanguage, startRepresentativeCase } from './entry';

test('AT-07 bilingual recording manifest covers all 36 matched PNG files', async ({ request }) => {
  const manifestResponse = await request.get('/comparisons/manifest.json');
  expect(manifestResponse.ok()).toBeTruthy();
  const manifest = await manifestResponse.json();
  const app = await request.get('/');
  expect(app.ok()).toBeTruthy();
  const html = await app.text();
  const entryPath = html.match(/<script\b[^>]*\bsrc="([^"]+\.js)"/u)?.[1];
  expect(entryPath).toBeDefined();
  const script = await request.get(entryPath!);
  expect(script.ok()).toBeTruthy();
  expect(script.headers()['content-type']).toMatch(/javascript/u);
  // The preserved v0.5 recordings belong to 623156b, before the Circle entry.
  // The current shell and script are checked for availability above.
  expect(manifest.shellSha256).toBe('acab4f63f47dddb57bf38ebbcc23f1d8f2864e47e668df33953891ddef883844');
  const expectedSource = 'built-entry-sha256:e122322da7095b6fc14791a883317f3fc82205a2709f637d490e98c0cdb8e197';
  expect(manifest.application).toBe('HACI Choice Point Navigator v0.5');
  expect(manifest.source).toBe(expectedSource);
  expect(manifest.entries).toHaveLength(tourSteps.length * 2);
  const groups = new Set<string>();

  for (const entry of manifest.entries) {
    const step = tourSteps.find(step => step.id === entry.id);
    expect(step).toBeDefined();
    expect(entry.step).toBe(step?.section);
    expect(entry.source).toBe(expectedSource);
    expect(entry.caseId).toBe('development-demo-01');
    expect(entry.mode).toBe('hands-on');
    expect(entry.captureTarget).toBe(step?.captureTarget);
    expect(entry.actionId).toBe(step?.operation.target);
    expect(Date.parse(entry.after.capturedAt)).toBeGreaterThanOrEqual(Date.parse(entry.before.capturedAt));
    expect(entry.viewport.width).toBeGreaterThanOrEqual(620);
    expect(entry.operation).not.toBe('');
    expect(entry.expectation).not.toBe('');
    groups.add(`${entry.locale}/${entry.id}`);
    expect(entry.before.width).toBe(entry.after.width);
    expect(entry.before.sha256).not.toBe(entry.after.sha256);

    for (const phase of ['before', 'after'] as const) {
      const asset = entry[phase];
      expect(new Date(asset.capturedAt).toISOString()).toBe(asset.capturedAt);
      expect(asset.alt).not.toBe('');
      expect(asset.path).toBe(`comparisons/${entry.locale}/${entry.id}-${phase}.png`);
      const response = await request.get('/' + asset.path);
      expect(response.ok()).toBeTruthy();
      expect(response.headers()['content-type']).toMatch(/^image\/png\b/u);
      const bytes = await response.body();
      expect(bytes.readUInt32BE(16)).toBe(asset.width);
      expect(bytes.readUInt32BE(20)).toBe(asset.height);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(asset.sha256);
    }
  }
  expect([...groups].sort()).toEqual(['ja', 'en'].flatMap(lang => tourSteps.map(step => `${lang}/${step.id}`)).sort());
});

test('AT-08 guide images and other assets retain the Pages subpath', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const subpath = '/HACI-ChoicePoint-Navigator/';
  const visited: string[] = [];
  const outside: string[] = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (!['http:', 'https:'].includes(url.protocol)) return;
    if (url.origin === origin && url.pathname.startsWith(subpath)) visited.push(url.pathname);
    else outside.push(url.href);
  });

  await page.route(`${origin}${subpath}**`, async route => {
    const url = new URL(route.request().url());
    url.pathname = '/' + url.pathname.slice(subpath.length);
    await route.fulfill({ response: await route.fetch({ url: url.href }) });
  });
  await page.goto(origin + subpath);
  await selectLanguage(page, 'en');
  await startRepresentativeCase(page);
  await page.getByTestId('mode-selection').getByRole('button', { name: modeName.en.guided }).click();
  await page.getByTestId('tutorial-autoplay').click();
  await expect(page.getByTestId('guide-comparison').getByRole('img')).toHaveCount(2);
  expect(visited.filter(path => path.endsWith('.png')).length).toBeGreaterThanOrEqual(2);
  expect(outside).toEqual([]);
});
