import { describe, expect, it } from 'vitest';
import { candidateCounts, gallery, galleryParticipants, reviewVerdicts, sourceRelations, sourceScopes } from '../../src/demo/gallery';

describe('v0.5 fictional case gallery', () => {
  it('keeps every registered case ID and the six research contexts', () => {
    expect(gallery.cases.map(candidate => candidate.caseId)).toEqual(
      Array.from({ length: 36 }, (_, index) => `UC-${String(index + 1).padStart(3, '0')}`)
    );
    expect(new Set(gallery.categories.map(category => category.id)).size).toBe(6);
    for (const category of gallery.categories) {
      expect(gallery.cases.filter(candidate => candidate.category === category.id)).toHaveLength(6);
    }
  });

  it('reports distinct publication, source-review and plotting counts', () => {
    expect(candidateCounts).toEqual({
      candidates: 36, readable: 36, reviewed: 36, complete: 0, plotReady: 0, held: 36,
      sources: 31, sourceLinks: 44, searches: 74,
    });
    const verdicts = gallery.cases.map(candidate => candidate.research.verdict);
    expect(Object.fromEntries(Object.keys(reviewVerdicts).map(verdict => [
      verdict, verdicts.filter(value => value === verdict).length,
    ]))).toEqual({
      evidence_gap: 13, design_requirement: 7, indirect_support: 11, mixed_or_null: 5,
    });
  });

  it('contains complete bilingual plans, scope and dialogue for each explanation', () => {
    for (const locale of ['ja', 'en'] as const) {
      const allLines: string[] = [];
      for (const candidate of gallery.cases) {
        const fields = [
          candidate.title, candidate.context, candidate.workerPriority, candidate.departmentPriority,
          candidate.intervention, candidate.resources, candidate.artifact, candidate.holdOrDecline,
          candidate.actions.worker, candidate.actions.supervisor, candidate.actions.department,
          candidate.followupCheck, candidate.research.scope, candidate.research.unanswered, candidate.plot.nextCheck,
        ];
        expect(fields.every(value => value[locale].trim().length > 0)).toBe(true);
        expect(candidate.dialogue).toHaveLength(2);
        expect(candidate.dialogue[0].speaker).toBe('worker');
        for (const turn of candidate.dialogue) {
          expect(galleryParticipants[turn.speaker][locale]).toBeTruthy();
          expect(turn.text[locale].trim()).toBeTruthy();
          expect(/\p{Script=Hiragana}|\p{Script=Han}/u.test(turn.text[locale])).toBe(locale === 'ja');
          allLines.push(turn.text[locale]);
        }
      }
      expect(new Set(allLines).size).toBe(72);
    }
  });

  it('keeps all three axes unknown without making any claims from a research link', () => {
    for (const candidate of gallery.cases) {
      expect(candidate.plot).toMatchObject({
        status: 'held', frameCompatibility: 'unmapped', plotReady: false, x: null, y: null, z: null,
      });
      expect(candidate.research.fullCaseClaimGateClosed).toBe(false);
      expect(candidate).not.toHaveProperty('sessionApprovals');
      expect(candidate).not.toHaveProperty('sessionSharingConsents');
      expect(candidate).not.toHaveProperty('observedRealWorldOutcomes');
      expect(candidate).not.toHaveProperty('nodes');
      expect(candidate).not.toHaveProperty('itemAssessments');
    }
  });

  it('retains public primary-source destinations, section locations and access scopes', () => {
    const checkPublicUrl = (url: string) => {
      const { protocol, hostname } = new URL(url);
      expect(protocol).toBe('https:');
      expect(hostname).not.toMatch(/chatgpt|drive\.google|localhost/);
    };
    for (const source of Object.values(gallery.sources)) {
      checkPublicUrl(source.url);
      if (source.correctionUrl) checkPublicUrl(source.correctionUrl);
    }
    for (const candidate of gallery.cases) {
      expect(candidate.research.links.length).toBeGreaterThan(0);
      for (const link of candidate.research.links) {
        expect(gallery.sources[link.sourceId]).toBeDefined();
        expect(sourceRelations[link.relation]).toBeDefined();
        expect(sourceScopes[link.scope]).toBeDefined();
        expect(link.locator).toBeTruthy();
        if (link.checkedUrl) checkPublicUrl(link.checkedUrl);
      }
    }
    expect(JSON.stringify(gallery)).not.toMatch(/turn\d+\w+|chatgpt\.com\/library|libfile_|drive\.google\.com/i);
    expect(gallery.cases.find(candidate => candidate.caseId === 'UC-009')?.research.links[0].scope).toBe('abstract');
    expect(gallery.cases.find(candidate => candidate.caseId === 'UC-029')?.research.links.every(link => link.scope === 'mirror')).toBe(true);
  });

  it('keeps the original sample slot and protects nonparticipation and nonsharing', () => {
    const prototype = gallery.cases.find(candidate => candidate.caseId === 'UC-001');
    const privateReflection = gallery.cases.find(candidate => candidate.caseId === 'UC-003');
    const decline = gallery.cases.find(candidate => candidate.caseId === 'UC-006');
    const paused = gallery.cases.find(candidate => candidate.caseId === 'UC-036');
    expect(prototype?.resources).toMatchObject({ ja: expect.stringContaining('30分'), en: expect.stringContaining('30-minute') });
    expect(privateReflection?.artifact.en).toContain('remain private');
    expect(decline?.artifact.en).toContain('No development artifact');
    expect(paused?.followupCheck.en).toContain('new resources, approvals and consent');
  });
});
