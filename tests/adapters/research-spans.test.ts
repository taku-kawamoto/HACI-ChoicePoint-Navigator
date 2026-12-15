import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { analyzeResponse, confirmResponse, createMockProfile, type MockSpan } from '../../src/services/evidence';

interface GoldSpan {
  span_id: string;
  text: string;
  source_hash: string;
  spanHash: string;
  source_version: string;
  annotation_version: string;
  span_locator: { start: number; end: number };
  offset_unit: string;
  expected_candidate_item_id: string | null;
  expected_score: number | null;
  expected_confirmed_score_before_review: null;
  verification_subject: 'self-contribution' | 'worker-confirmation' | 'opportunity-access' | 'organizational-resource-confirmation';
}

const root = process.env.HACI_RESEARCH_ROOT;
const hash = (value: string) => createHash('sha256').update(value, 'utf8').digest('hex');

describe.skipIf(!root)('T17 private original research corpus', () => {
  const direct = resolve(root ?? '.', '07_demo_fixtures');
  const directory = existsSync(direct) ? direct : resolve(root ?? '.', 'docs/research/07_demo_fixtures');
  const rows: GoldSpan[] = root ? JSON.parse(readFileSync(resolve(directory, 'annotated_spans.json'), 'utf8')) : [];
  const catalog: (MockSpan & { spanId: string })[] = root ? JSON.parse(readFileSync(resolve(directory, 'mock_span_catalog.json'), 'utf8')) : [];
  const profile = catalog.length ? createMockProfile(catalog) : new Map();

  it('runs the actual adapter on every corrected original span, including exact hash and quotation', () => {
    expect(rows.map(row => row.span_id)).toEqual(Array.from({ length: 34 }, (_, index) => `SPAN-${String(index + 1).padStart(2, '0')}`));
    expect(catalog.map(entry => entry.spanId)).toEqual(rows.map(row => row.span_id));
    for (const row of rows) {
      const id = row.span_id;
      const sourceHash = hash(row.text);
      const { start, end } = row.span_locator;
      const quote = Array.from(row.text).slice(start, end).join('');
      expect(row.offset_unit, id).toBe('unicode-code-point-half-open');
      expect(sourceHash, id).toBe(row.source_hash);
      expect(hash(quote), id).toBe(row.spanHash);
      const analysis = analyzeResponse(row.text, row.source_version, profile);
      expect(analysis, id).toMatchObject({
        sourceHash, start, end, quote, sourceVersion: row.source_version, annotationVersion: row.annotation_version,
        itemId: row.expected_candidate_item_id, candidateStage: row.expected_score,
        confirmedStage: row.expected_confirmed_score_before_review,
      });
      if (row.expected_score === null) continue;
      const reviewer = row.verification_subject === 'organizational-resource-confirmation' ? 'authorized-org' : 'person';
      const confirmation = {
        sourceHash, sourceVersion: row.source_version, annotationVersion: row.annotation_version,
        itemId: row.expected_candidate_item_id, stage: row.expected_score,
      };
      expect(confirmResponse(analysis, { ...confirmation, reviewer }), id).toBe(row.expected_score);
      if (row.verification_subject === 'worker-confirmation' || row.verification_subject === 'self-contribution') {
        expect(confirmResponse(analysis, { ...confirmation, reviewer: 'authorized-org' }), id).toBeNull();
      } else if (row.verification_subject === 'organizational-resource-confirmation') {
        expect(confirmResponse(analysis, { ...confirmation, reviewer: 'person' }), id).toBeNull();
      }
    }
    expect(analyzeResponse(rows[5].text, rows[5].source_version, profile).candidateStage).toBe(3);
    expect(analyzeResponse(rows[8].text, rows[8].source_version, profile)).toMatchObject({ candidateStage: 2, claim: 'unconfirmed_resource' });
    expect(analyzeResponse(rows[29].text, rows[29].source_version, profile).candidateStage).toBeNull();
    expect(analyzeResponse(rows[31].text, rows[31].source_version, profile)).toMatchObject({ candidateStage: null, itemId: null, claim: 'restricted' });
    expect(analyzeResponse(rows[32].text, rows[32].source_version, profile)).toMatchObject({ candidateStage: null, claim: 'edited' });
  });

  it('leaves unknown, one-character edits and unsupported versions pending, and handles supplementary Unicode', () => {
    const row = rows[0];
    const edited = row.text.replace(/。$/u, '！');
    expect(Array.from(edited)).toHaveLength(Array.from(row.text).length);
    for (const [text, version] of [[edited, row.source_version], ['未登録の架空文。', row.source_version], [row.text, 'unsupported']]) {
      expect(analyzeResponse(text, version, profile)).toMatchObject({
        itemId: null, candidateStage: null, confirmedStage: null, claim: 'unclassified',
      });
    }
    const analyzed = analyzeResponse(row.text, row.source_version, profile);
    expect(confirmResponse(analyzed, {
      sourceHash: hash(edited), sourceVersion: row.source_version, annotationVersion: row.annotation_version,
      stage: row.expected_score, itemId: row.expected_candidate_item_id, reviewer: 'person',
    })).toBeNull();
    expect(confirmResponse(analyzed, {
      sourceHash: hash(row.text), sourceVersion: 'unsupported', annotationVersion: row.annotation_version,
      stage: row.expected_score, itemId: row.expected_candidate_item_id, reviewer: 'person',
    })).toBeNull();

    const emojiText = '📘 根拠あり';
    const emojiProfile = createMockProfile([{
      sourceHash: hash(emojiText), sourceVersion: 'test-1', annotationVersion: 'test-1', start: 2, end: 6,
      itemId: 'X-META-01', candidateStage: 1, claim: 'observed',
    }]);
    expect(analyzeResponse(emojiText, 'test-1', emojiProfile)).toMatchObject({
      start: 2, end: 6, quote: '根拠あり', candidateStage: 1, confirmedStage: null,
    });
  });
});
