// Exercise the delivered file with no server or network. The verifier never modifies the package.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

const [html, evidence] = process.argv.slice(2);
if (!html || !evidence) throw new Error('Usage: node scripts/verify-enterprise-offline.mjs <package.html> <evidence-directory>');
const manifest = JSON.parse(await fs.readFile(html + '.manifest.json', 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
assert.equal(sha(await fs.readFile(html)), manifest.file.sha256, 'package hash mismatch');
await fs.mkdir(evidence, {recursive:true});
const url = pathToFileURL(path.resolve(html)).href;
const browser = await chromium.launch(process.env.HACI_CHROME ? {executablePath:process.env.HACI_CHROME} :
  process.env.HACI_CHROME_CHANNEL ? {channel:process.env.HACI_CHROME_CHANNEL} : {});
const sessions = [];
try {
  for (const lang of ['ja','en']) {
    const context = await browser.newContext({offline:true, acceptDownloads:true,
      viewport:{width:lang === 'ja' ? 1280 : 390, height:844}});
    const page = await context.newPage();
    const errors = [], externalRequests = [], externalFiles = [], transfers = [];
    const downloadNames = [];
    page.on('download', download => downloadNames.push(download.suggestedFilename()));
    page.on('pageerror', error => errors.push(error.message.slice(0, 1000)));
    page.on('request', request => {
      if (/^https?:/.test(request.url())) externalRequests.push(request.url());
      if (request.url().startsWith('file:') && request.url() !== url) externalFiles.push(request.url());
    });
    await page.goto(url);
    const id = name => page.getByTestId(name);
    await id('pb-lang-' + lang).click();
    await id('pb-journey').locator('summary').click();
    await expect(id('pb-journey').locator('li')).toHaveCount(10);
    const alternate = page.getByRole('link', {name: lang === 'ja' ? '従来のHACI Circleを開く' : 'Open the original HACI Circle'});
    await expect(alternate).toHaveAttribute('href',manifest.fullWeb);
    await id('pb-start-hand').click();
    await id('pb-open-UC-013').click();
    await id('pb-consult-try').click();
    await expect(id('pb-consult-dialogue').locator('ol li')).toHaveCount(6);
    await id('pb-consult-desired').selectOption('focus');
    await id('pb-consult-constraints').selectOption('hours');
    await id('pb-consult-point').selectOption('slot');
    await id('pb-consult-confirm').click();
    await expect(id('pb-screen')).toHaveAttribute('data-page','context');

    // Load the same file anew to demonstrate the separate guided session.
    await page.goto(url);
    await id('pb-lang-' + lang).click();
    await id('pb-start-demo').click();
    await expect(id('pb-consult-dialogue')).toBeVisible();
    const jump = id('pb-jump');
    await jump.selectOption({index:(await jump.locator('option').count()) - 1});
    await expect(id('pb-completion')).toBeVisible();

    for (const role of ['W','O','R']) {
      await id('sheet-demo-role').selectOption(role);
      await expect(id('sheet-delivery')).toHaveAttribute('data-state','draft');
      await id('sheet-preview').click();
      await expect(id('sheet-contents')).toBeVisible();
      await expect(id('sheet-generate')).toBeDisabled();
      await id('sheet-confirm').click();
      await id('sheet-generate').click();
      await id('sheet-download').waitFor({timeout:30000});
      await id('sheet-view-pdf').click();
      const preview = page.locator('img.sheet-frame');
      await expect(preview).toHaveAttribute('src',/^blob:/);
      const previewedPdfSha = await preview.evaluate(async image => {
        await image.decode();
        if (image.naturalWidth <= 0) throw new Error('preview image could not be decoded');
        const visual = await fetch(image.src);
        if (!visual.headers.get('content-type')?.startsWith('image/svg+xml')) throw new Error('expected an SVG preview');
        if (!image.dataset.pdfUrl?.startsWith('blob:')) throw new Error('missing local PDF');
        const original = await fetch(image.dataset.pdfUrl);
        const digest = await crypto.subtle.digest('SHA-256', await original.arrayBuffer());
        return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
      });
      const pending = page.waitForEvent('download');
      await id('sheet-download').click();
      const download = await pending;
      const file = path.basename(download.suggestedFilename());
      const dest = path.join(evidence, file);
      await download.saveAs(dest);
      const bytes = await fs.readFile(dest);
      assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
      assert.equal(sha(bytes), previewedPdfSha, 'preview PDF reference must match the named download');
      const pdf = await PDFDocument.load(bytes);
      assert.equal(pdf.getPageCount(),1);
      assert.deepEqual(pdf.getPage(0).getSize(),{width:960,height:540});
      await expect(id('sheet-delivery')).toHaveAttribute('data-state','download_requested');
      await expect(id('sheet-delivery').locator('details').filter({hasText:'SHA-256'})).toContainText(sha(bytes));
      transfers.push({ role, file, bytes:bytes.length, sha256:sha(bytes), pages:1, width:960, height:540 });
    }
    // The generator loads the full Japanese font lazily for glyphs outside its document subset.
    const font = await page.evaluate(async () => {
      const registry = JSON.parse(document.querySelector('script[type="importmap"]').textContent).imports;
      const module = Object.keys(registry).find(name => name.startsWith('haci-offline/BIZUDPGothic-Regular-'));
      const asset = (await import(module)).default;
      return { module, ttf:asset.startsWith('data:font/ttf;base64,AAEAAA'), encodedLength:asset.length };
    });
    assert.ok(font.ttf && font.encodedLength > 0);
    assert.deepEqual(downloadNames, transfers.map(transfer => transfer.file), 'downloads must come from explicit requests');
    assert.deepEqual(errors, []);
    assert.deepEqual(externalFiles, []);
    assert.deepEqual(externalRequests, []);
    sessions.push({lang, viewport:page.viewportSize(), offline:true, entryProtocol:'file:', journeySteps:10,
      consultation:{ path:'manual → UC-013 → try → review → context', dialogueTurns:6 },
      legacyLink:manifest.fullWeb, transfers, downloadNames, font, errors, externalFiles, externalRequests});
    await context.close();
  }
  const receipt = {verifiedAt:new Date().toISOString(), browser:browser.version(), file:manifest.file, source:manifest.source, sessions};
  await fs.writeFile(path.join(evidence,'offline-verification.json'),JSON.stringify(receipt,null,2) + '\n');
  console.log(JSON.stringify({sha256:manifest.file.sha256, languages:sessions.map(s=>s.lang), transfers:sessions.flatMap(s=>s.transfers).length, evidence}));
} finally { await browser.close(); }
