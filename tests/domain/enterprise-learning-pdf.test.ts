import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { decodePDFRawStream, PDFDocument, PDFRawStream } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { demoAssets, learningFor, learningPhrases, recordLearning, reviewLearning, selectLearningPhrase } from '../../src/enterprise/assets';
import { choose, current, demoCase, newCase } from '../../src/enterprise/case';
import { professionalNote } from '../../src/enterprise/consultation';
import { demoTimeline, observe, shareObservation } from '../../src/enterprise/cycles';
import { projectLearningSheet, type LearningSheetDTO } from '../../src/enterprise/learningSheet';
import { learningPdfFilename, renderLearningArtifact, renderLearningPdf } from '../../src/enterprise/learningPdf';
import clinical from '../../docs/circle-model/enterprise-v2/fixtures/UC-013-enterprise.synthetic.json';

const now = '2026-12-17T08:00:00Z';
const sentinel = 'PRIVATE_EXCLUDED_SENTINEL';
const d0Canary = 'D0_CONSULT_ONLY_CANARY_731';
const d1Canary = 'D1_WORKER_SOURCE_CANARY_419';
const evidenceDir = resolve('.private/v24/pdf-evidence');

// Read the actual subset font's Unicode map and the text painted by this renderer.
// The independent release inspection also extracts and rasterizes the saved files.
async function readSheet(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPages()).toHaveLength(1);
  expect(doc.getPages()[0].getSize()).toEqual({width:960, height:540});
  expect([...bytes.slice(0,5)]).toEqual([...Buffer.from('%PDF-')]);
  const streams = doc.context.enumerateIndirectObjects().flatMap(([,obj]) =>
    obj instanceof PDFRawStream ? [Buffer.from(decodePDFRawStream(obj).decode()).toString('latin1')] : []);
  const cmap = streams.find(stream => stream.includes('beginbfchar'))?.split('beginbfchar')[1].split('endbfchar')[0];
  expect(cmap).toBeTruthy();
  const chars = new Map(Array.from(cmap!.matchAll(/<([0-9A-F]+)>\s*<([0-9A-F]+)>/gi), ([,id,utf16]) =>
    [id.toUpperCase(), Buffer.from(utf16, 'hex').swap16().toString('utf16le')]));
  return streams.filter(stream=>stream.includes(' Tj')).flatMap(stream =>
    Array.from(stream.matchAll(/<([\dA-F]+)> Tj/gi), ([,hex]) =>
      hex.match(/.{4}/g)!.map(id => chars.get(id.toUpperCase()) ?? '�').join(''))).join('\n');
}

async function verify(sheet: LearningSheetDTO, branch = '') {
  const {bytes,previewSvg} = await renderLearningArtifact(sheet);
  const extracted = await readSheet(bytes);
  const previewText = Array.from(previewSvg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g), ([,value]) =>
    value.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&apos;/g,"'").replace(/&quot;/g,'"').replace(/&amp;/g,'&')).join('\n');
  expect(previewText).toBe(extracted);
  expect(previewSvg).toContain('@font-face');
  expect(previewSvg).not.toContain('<script');
  expect(extracted).toContain(sheet.title);
  expect(extracted).not.toMatch(/�|PRIVATE_EXCLUDED_SENTINEL/);
  for (const secret of [sentinel,d0Canary,d1Canary]) {
    expect(previewSvg).not.toContain(secret);
    expect(extracted.replace(/\s/g,'')).not.toContain(secret);
    const utf16 = Buffer.from(secret,'utf16le');
    for (const needle of [Buffer.from(secret),utf16,Buffer.from(utf16).swap16()]) {
      expect(Buffer.from(bytes).includes(needle)).toBe(false);
    }
  }
  const file = (branch ? branch + '-' : '') + learningPdfFilename(sheet);
  expect(file).not.toMatch(/UC-|desk-|case-|consultation-/i);
  if (process.env.HACI_PDF_EVIDENCE === '1') {
    mkdirSync(evidenceDir, {recursive:true});
    writeFileSync(join(evidenceDir, file),bytes);
    writeFileSync(join(evidenceDir, file+'.json'),JSON.stringify({
      file, sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,
      pageCount:1,widthPt:960,heightPt:540,projection:sheet,
    },null,2)+'\n');
    writeFileSync(join(evidenceDir,file+'.txt'),extracted+'\n');
  }
  return extracted;
}

describe('FINAL-AT05/06/07/08/10/13 · read back selectable, independently composed PDF files', () => {
  it('escapes printed XML characters in the preview and preserves the byte-only API', async () => {
    const s=demoCase('en','approved');
    const {sheet}=projectLearningSheet({s,role:'W',lang:'en',now})!;
    const word='Read <record> & confirm';
    const {previewSvg}=await renderLearningArtifact({...sheet,nextUse:word});
    expect(previewSvg).toContain('Read &lt;record&gt; &amp; confirm');
    expect(previewSvg).not.toContain('<record>');
    expect((await readSheet(await renderLearningPdf({...sheet,nextUse:word})))).toContain(word);
  });
  it('TPO-AT14 · the diagram follows the projected purpose, method and actions; an unsigned shared aim stays proposed', async () => {
    const s = demoCase('en','approved');
    s.signoffs = [];
    const draft = projectLearningSheet({role:'W',lang:'en',s,now})!.sheet;
    const {previewSvg} = await renderLearningArtifact(draft);
    expect(draft.golden.map(row=>row.circlePart)).toEqual(['employee','workplace','shared-proposed','how','what']);
    expect(previewSvg).toContain('proposed');
    expect(previewSvg).not.toMatch(/S · Confirmed|Shared aim: confirmed/);
    const circles = [...previewSvg.matchAll(/<circle [^>]+ r="(\d+)"/g)].map(m=>Number(m[1]));
    expect(circles).toEqual([43,29,15]);
    const privateSheet = projectLearningSheet({role:'W',lang:'en',s:newCase('UC-013','en'),now})!.sheet;
    const ownPreview = (await renderLearningArtifact(privateSheet)).previewSvg;
    expect(privateSheet.golden.map(row=>row.circlePart)).not.toContain('workplace');
    expect(ownPreview).not.toContain('O · Workplace');
    expect(ownPreview).not.toContain('Shared aim');
    const hr = projectLearningSheet({role:'R',lang:'en',now})!.sheet;
    expect((await renderLearningArtifact(hr)).previewSvg).not.toContain('<circle ');
  });
  for (const lang of ['ja','en'] as const) {
    it('TPO-AT14 · '+lang+' · explicit missing, non-provision and zero reports remain legible in both columns', async () => {
      const s = demoCase(lang, 'approved');
      let timeline = demoTimeline('UC-013', s.id, current(s)!.revision, 6);
      const states = ['not_provided','no_opportunity','unobserved','partial','reported','not_due'] as const;
      for (const [i, cycle] of timeline.cycles.entries()) {
        const state = states[i];
        const actual = state === 'partial' || state === 'reported' ? 0 : null;
        const input = {state, actual, observedAt:cycle.end, achieved:'', obstacle:'', evidence:''};
        timeline = observe(timeline, i+1, 'O', 'slot', cycle.revision, input);
        const next = observe(timeline, i+1, 'W', 'slot', cycle.revision, input);
        expect(next).not.toBe(timeline);
        const amended = next.cycles[i].goals.find(g => g.key === 'slot')!.observations.W.at(-1)!;
        timeline = shareObservation(next, i+1, 'W', 'slot', amended.id, true);
      }
      const {sheet} = projectLearningSheet({role:'O',lang,s,timeline,now})!;
      expect(sheet.points.every(row => row.peer !== null)).toBe(true);
      const text = await verify(sheet, 'manual-state');
      const expected = lang === 'ja' ? ['未提供','機会なし','未確認','0 一部提供','0 報告','振り返り時期の前']
        : ['Not provided','No opportunity','Not observed','0 partial','0 reported','Not yet due'];
      for (const state of expected) expect(text.split(state).length - 1).toBeGreaterThanOrEqual(2);
    });
  }
  for (const lang of ['ja','en'] as const) {
    for (const role of ['W','O','R'] as const) {
      it(lang + ' ' + role + ' · retains role, period, terms, Unicode and visible reports on one sheet', async () => {
        const s = demoCase(lang,'approved');
        for (const ctx of s.contexts) { ctx.original=sentinel; ctx.note=sentinel; }
        s.choices.forEach(choice=>{choice.reason=sentinel;});
        const timeline = demoTimeline(s.template,s.id,current(s)!.revision,6);
        const assets=demoAssets(s.id);
        if (role!=='R') for (const privateEntry of assets.learning.filter(l=>l.owner!==role)) privateEntry.text=[sentinel,sentinel];
        const sheet=projectLearningSheet({role,lang,s,assets,timeline,now})!.sheet;
        const text=await verify(sheet);
        expect(text).toContain(sheet.period);
        expect(text).toContain('HACI Circle');
        expect(text).toContain('Powered by CAVAM');
        expect(text).toContain('v2.4');
        expect(learningPdfFilename(sheet)).toMatch(/^HACI-Circle-.*-learning-v2\.4-(ja|en)\.pdf$/);
        if (role==='R') {
          expect(text).not.toMatch(/Golden Circle|desk-|UC-013/);
          expect(text).toContain('78/120');
        } else {
          expect(text).toMatch(/WHY/);
          expect(text).toMatch(/HOW/);
          expect(text).toMatch(/WHAT/);
          expect(text).toContain(sheet.points[3].period);
          expect(text).toContain(lang==='ja'?'学習':'learn');
        }
      });
    }
    for(const kind of ['hold','private','stop'] as const) {
      it(lang + ' ' + kind + ' · can keep a private sheet without granting workplace access', async () => {
        const s=choose(newCase('UC-013',lang),'W',kind,sentinel);
        expect(projectLearningSheet({role:'O',lang,s,now})).toBeNull();
        const sheet=projectLearningSheet({role:'W',lang,s,now})!.sheet;
        expect(sheet.points).toHaveLength(0);
        const text=await verify(sheet,kind);
        expect(text).toContain(sheet.closure);
        expect(text).not.toMatch(/D(?:ay)?84/);
      });
    }
  }
  it('uses a record reference when a long or unsupported passage cannot be printed faithfully', async () => {
    const s=demoCase('ja','approved');
    const {sheet}=projectLearningSheet({s,role:'W',lang:'ja',now})!;
    const long='日英の長い文章と確認事項 '.repeat(450);
    const output=await verify({...sheet,learning:[{label:'確認',text:long},{label:'記録',text:'未登録の絵文字 🪼'}]},'long');
    expect(output).toContain('詳細は権限内の記録を確認');
    expect(output).not.toContain('🪼');
  });
  it('prints an owner-selected uncommon kanji from an approved phrase and safely refers long text to its record', async () => {
    const s=demoCase('ja','approved');
    const a=reviewLearning(recordLearning(demoAssets(s.id),'W',d1Canary),'W');
    const reviewed=learningFor(a,'W').at(-1)!;
    const assets=selectLearningPhrase(a,'W',reviewed.version,'conditions');
    const original=learningPhrases.W.conditions;
    try {
      for (const [name,phrase] of [['rare','梱包手順を確認した'],['long-source','梱包の作業手順と担当を確認した。'.repeat(70)]]) {
        learningPhrases.W.conditions=[phrase,original[1]];
        const sheet=projectLearningSheet({s,role:'W',lang:'ja',assets,now})!.sheet;
        expect(sheet.learning.some(line=>line.text.includes(phrase))).toBe(true);
        const rendered=await verify(sheet,name);
        expect(rendered).toContain(name==='rare'?phrase:'詳細は権限内の記録を確認');
        if (name==='long-source') expect(rendered).not.toContain(phrase.slice(0,8));
      }
    } finally { learningPhrases.W.conditions=original; }
  },15000);
  it('excludes a real consultation-only D0 source and a reviewed D1 source across all three PDF outputs', async () => {
    const s=demoCase('ja','approved');
    const source=clinical.clinical_episode;
    const original=source.private_context;
    try {
      source.private_context=d0Canary;
      expect(professionalNote(s,'H','consult')).toBe(d0Canary);
      const assets=reviewLearning(recordLearning(demoAssets(s.id),'W',d1Canary),'W');
      expect(learningFor(assets,'W').at(-1)?.text[0]).toBe(d1Canary);
      for (const role of ['W','O','R'] as const) {
        const sheet=projectLearningSheet({s,role,lang:'ja',assets,now})!.sheet;
        const rendered=await verify(sheet,'source-boundary');
        if(role==='W') expect(rendered).toContain('権限内の記録で参照');
      }
    } finally { source.private_context=original; }
  });
});
