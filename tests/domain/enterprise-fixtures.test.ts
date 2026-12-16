import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { circleCases } from '../../src/circle/catalog';
import concept from '../../docs/circle-model/enterprise-v2/fixtures/UC-013-enterprise.synthetic.json';
import weeks from '../../docs/circle-model/enterprise-v2/fixtures/UC-013-phase-b-12weeks.synthetic.json';
import dialogue from '../../docs/circle-model/enterprise-v2/fixtures/phase-b-dialogue-pairs.synthetic.json';
import portable from '../../docs/circle-model/enterprise-v2/fixtures/portable-followup.synthetic.json';

const base = 'docs/circle-model/enterprise-v2';
const read = (path: string) => readFileSync(join(base, path), 'utf8');
const audit = 'research/r2-audit';
const r1 = 'research/runs/HACI-PB-DR-R1-20261217';
const catalog = new Map(circleCases.map(item => [item.id, item]));
const evidence = read('PHASE_B_EVIDENCE.md');
const sourceIds = [...evidence.matchAll(/^\| ([EH]\d{2}) \|/gm)].map(match => match[1]);

function unique(ids: string[]) {
  for (const id of ids) expect(id).toMatch(/\S/);
  expect(new Set(ids).size).toBe(ids.length);
}

function bilingual(text: { ja: string; en: string }) {
  expect(text.ja).toMatch(/[ぁ-んァ-ヶ一-龠]/);
  expect(text.en).toMatch(/[a-z]/i);
}

describe('PB-AT14 · published example fixtures and source boundaries', () => {
  it('pins the actual local inputs separately from any reported research ZIP checksum', () => {
    const files = read(audit + '/inputs.sha256').trim().split('\n');
    expect(files).toHaveLength(8);
    for (const entry of files) {
      const [digest, path] = entry.split('  ');
      expect(createHash('sha256').update(readFileSync(join(base, path))).digest('hex'), path).toBe(digest);
    }
  });

  it('PB-AT01 links the six fixed template IDs to the 36-case catalog and only the recovered R1 table', () => {
    expect(catalog.size).toBe(36);
    const pairs = (path: string) => [...read(path).matchAll(/^\| (PAIR-\d{3}) \| (UC-\d{3}) \|/gm)]
      .map(([, pair, template]) => [pair, template]);
    const requested = pairs('PHASE_B_R2_IMPLEMENTATION_ORDER.md');
    expect(requested).toHaveLength(6);
    unique(requested.map(row => row[0]));
    unique(requested.map(row => row[1]));
    expect(pairs(r1 + '/REPORT_RECOVERED.md')).toEqual(requested);
    for (const [, id] of requested) expect(catalog.has(id)).toBe(true);
  });

  it('checks all 27 bilingual synthetic turns and their actual source keys, separately from R1/R2 turns', () => {
    expect(dialogue).toMatchObject({ synthetic: true, schema_version: 'haci.phaseb.dialogue.v0.1' });
    const turns = dialogue.pairs.flatMap(pair => pair.turns);
    expect(turns).toHaveLength(27);
    unique(turns.map(turn => turn.turn_id));
    unique(dialogue.pairs.map(pair => pair.pair_id));
    expect(dialogue.pairs.map(pair => pair.template_id).sort()).toEqual(['UC-003', 'UC-006', 'UC-013', 'UC-025']);
    for (const pair of dialogue.pairs) {
      expect(catalog.has(pair.template_id)).toBe(true);
      bilingual(pair.context);
      unique(pair.source_ids);
      expect(pair.source_ids.length).toBeGreaterThan(0);
      for (const id of pair.source_ids) expect(sourceIds).toContain(id);
      for (const stage of ['before', 'after']) {
        const segment = pair.turns.filter(turn => turn.before_after === stage);
        expect(segment.length).toBeGreaterThan(0);
        for (const [index, turn] of segment.entries()) {
          expect(turn).toMatchObject({
            turn_id: [pair.pair_id, stage, index + 1].join('-'), order: index + 1,
            synthetic: true, evidence_directness: 'design_example_not_transcript', source_ids: pair.source_ids,
          });
          expect(['worker', 'manager', 'coordinator', 'occupational_health']).toContain(turn.speaker_role);
          expect(turn.issue_or_repair_code).toMatch(/\S/);
          bilingual(turn.utterance);
        }
      }
    }
  });

  it('validates the original concept case against catalog choices, commitments, indicators and assets', () => {
    expect(concept).toMatchObject({ synthetic: true, schema_version: 'haci.case.concept.v2.0' });
    expect(concept.clinical_episode.classification).toBe('D0');
    expect(concept.case_context.classification).toBe('D1');
    expect(concept.sharing.worker_observations).toEqual([]);
    const template = catalog.get(concept.template_id)!;
    const commitments = concept.plan.commitments;
    const goal = template.goalOptions.find(option => option.id === concept.plan.template_goal_id)!;
    expect(goal.requiresRequestIds).toEqual(commitments.map(c => c.request_template_id));
    for (const c of commitments) expect(template.requests.some(r => r.id === c.request_template_id)).toBe(true);
    const purposes = concept.purposes.map(p => p.id);
    for (const p of concept.purposes) for (const link of p.links ?? []) expect(purposes).toContain(link);
    for (const m of concept.milestones) {
      expect(purposes).toContain(m.purpose_id);
      for (const id of m.depends_on ?? []) expect(commitments.some(c => c.id === id)).toBe(true);
    }
    unique([...concept.purposes, ...commitments, ...concept.milestones, ...concept.indicators, ...concept.observations, ...concept.assets].map(item => item.id));
    for (const o of concept.observations) {
      const indicator = concept.indicators.find(i => i.id === o.indicator_id && i.version === o.indicator_version)!;
      expect(indicator.allowed).toContain(o.value);
      expect(concept.purposes.find(p => p.id === o.purpose_id)?.side).toBe(indicator.subject_side);
      expect(o.plan_revision).toBe(concept.plan.revision);
      expect(o.classification).toBe(o.reporter === 'worker' ? 'D1' : 'D3');
    }
    for (const asset of concept.assets) for (const id of asset.source_observation_ids) {
      expect(concept.observations.find(o => o.id === id)?.purpose_id).toBe(asset.purpose_id);
    }
  });

  it('PB-AT05/06 preserves the two-goal source per cycle, perspectives, dates, revisions and missingness', () => {
    expect(weeks).toMatchObject({ synthetic: true, schema_version: 'haci.phaseb.case.v0.1', duration_days: 84 });
    expect(weeks.template_id).toBe(concept.template_id);
    expect(weeks.case_id).not.toBe(concept.case_id);
    Object.values(weeks.context).forEach(bilingual);
    weeks.purposes.forEach(bilingual);
    expect(weeks.post_meeting.prior_snapshot_id).toBe(weeks.pre_meeting.snapshot_id);
    expect(weeks.post_meeting.plan_revision).toBe(weeks.cycles[0].plan_revision);
    expect(weeks.post_meeting.purpose_ids).toEqual(weeks.purposes.map(p => p.id));
    const date = (day: number) => new Date(Date.parse(weeks.day_zero) + day * 86_400_000).toISOString().slice(0, 10);
    expect(weeks.cycles.map(c => c.review_day)).toEqual([14, 28, 42, 56, 70, 84]);
    expect(weeks.delivery_checkpoint).toMatchObject({ day: 30, date: date(30), verified_status: 'fictional_report_only' });
    expect(weeks.optional_outcomes.map(o => [o.day, o.date, o.classification, o.wellbeing, o.status])).toEqual([
      [42, date(42), 'D1', null, 'declined'], [84, date(84), 'D1', null, 'unobserved'],
    ]);
    unique([...weeks.purposes, ...weeks.commitments, ...weeks.assets, ...weeks.grants,
      ...weeks.cycles.flatMap(c => [...c.goals, ...c.observations])].map(item => item.id));
    unique(weeks.cycles.map(c => c.cycle_id));
    for (const [index, cycle] of weeks.cycles.entries()) {
      expect(cycle.period.start).toBe(date(cycle.review_day - 14));
      expect(cycle.period.end).toBe(date(cycle.review_day));
      expect(cycle.review_date).toBe(cycle.period.end);
      expect(cycle.purpose_ids).toEqual(weeks.post_meeting.purpose_ids);
      expect(cycle.reframe.next_plan_revision).toBe(weeks.cycles[index + 1]?.plan_revision ?? null);
      expect(cycle.goals.map(g => g.side).sort()).toEqual(['organization', 'worker']);
      expect(cycle.observations).toHaveLength(4);
      for (const goal of cycle.goals) {
        expect(goal.target).toBe(index < 3 ? 4 : 3);
        expect(weeks.purposes.find(p => p.id === goal.purpose_id)?.side).toBe(goal.side);
        expect(goal.depends_on).toEqual(weeks.commitments.map(c => c.id));
        const observations = cycle.observations.filter(o => o.goal_id === goal.id);
        expect(observations.map(o => o.perspective).sort()).toEqual(['other', 'self']);
        for (const o of observations) {
          const worker = (goal.side === 'worker') === (o.perspective === 'self');
          expect(o).toMatchObject({
            purpose_id: goal.purpose_id, reference_period: cycle.period, observed_at: cycle.review_date,
            context_revision: cycle.context_revision, plan_revision: cycle.plan_revision, unit: goal.unit,
            target: goal.target, reporter: worker ? 'worker' : 'manager', classification: worker ? 'D1' : 'D3',
          });
          if (o.state === 'unobserved') expect(o.actual).toBeNull();
          else {
            expect(o.state).toBe('reported');
            expect(Number.isInteger(o.actual)).toBe(true);
            expect(o.actual).toBeGreaterThanOrEqual(0);
          }
        }
      }
    }
    expect(weeks.cycles[2].reframe.decision).toBe('reduce');
    const difference = weeks.cycles[3].observations.filter(o => o.purpose_id === 'P-O-1');
    expect(difference.map(o => [o.reporter, o.actual])).toEqual([['manager', 3], ['worker', 2]]);
    expect(weeks.cycles[5].observations.find(o => o.id === 'OBS-6-W-other')?.state).toBe('unobserved');
  });

  it('PB-AT07/08 limits the source grant to the six worker views on department slots and checks asset lineage', () => {
    const observations = weeks.cycles.flatMap(c => c.observations);
    const [grant] = weeks.grants;
    expect(weeks.grants).toHaveLength(1);
    expect(grant.resources).toEqual(observations.filter(o => o.reporter === 'worker' && o.perspective === 'other').map(o => o.id));
    expect(grant.field_allowlist).toEqual(['goal_id', 'actual', 'unit', 'reference_period', 'state']);
    for (const cycle of weeks.cycles) {
      const { shared_summary: shared, worker, organization, audit_only_reconciliation: auditNote } = cycle.reflection;
      expect(shared.grant_ref).toBe(grant.id);
      expect(shared.source_observation_ids).toEqual(cycle.observations.filter(o => o.purpose_id === 'P-O-1').map(o => o.id));
      expect([worker.classification, organization.classification, shared.classification]).toEqual(['D1', 'D3', 'D2']);
      expect(shared.text).not.toContain(auditNote);
      expect(shared.text).not.toContain(worker.achieved);
      expect(shared.text).not.toContain(worker.not_achieved);
    }
    for (const asset of weeks.assets) {
      for (const id of asset.source_refs) expect(observations.some(o => o.id === id)).toBe(true);
      if (asset.kind === 'department_procedure') expect(asset).toMatchObject({ state: 'tested', reuse_event_refs: [] });
    }
    expect(weeks.future_ai).toMatchObject({ state: 'concept_only', observed_population_data: false, show_frequency: false });
  });

  it('PB-AT10 checks that the historical portable example is an independent fictional projection', () => {
    expect(portable).toMatchObject({
      schema_version: 'haci.personal-followup.v0.1', synthetic: true, consent_state: 'fictional_example_only',
      purpose: 'personal_learning_reflection', recipient_class: 'personal_ai_optional', organization_conditions_included: false,
    });
    unique([portable.export_alias, ...portable.milestones.map(m => m.alias), ...portable.selected_observations.map(o => o.alias)]);
    expect(portable.selected_observations.every(o => o.source === 'fictional_worker_report')).toBe(true);
    expect(JSON.stringify(portable)).not.toMatch(/DEMO-|UC-\d{3}|"(?:case_id|record_ref|actor_ref|health_data|clinical_episode|access_token|grant_id|organization)"\s*:/);
  });
});

describe('PB-AT14 · traceability of the available contracts', () => {
  it('links the public source index to all B subrequirements, R2 additions, data types, screens and gates', () => {
    const spec = read('PHASE_B_INTEGRATED_REQUIREMENTS.md');
    const addition = read('PHASE_B_R2_INTEGRATION.md');
    const contracts = [read('PHASE_B_DATA_AND_METRICS.md'), read('DATA_CONTRACT.md')].join('\n');
    // A definition is a list item. Later prose can refer back to it, but may
    // never introduce an unknown identifier or duplicate a definition.
    const definitions = [...addition.matchAll(/^- (R2-N\d{2})\b/gm)].map(m => m[1]);
    expect(definitions.slice().sort()).toEqual(['R2-N11', 'R2-N14', 'R2-N17']);
    for (const [reference] of addition.matchAll(/R2-N\d+/g)) expect(definitions).toContain(reference);
    const requirements = [...spec.matchAll(/^B\d{2}-\d{2}/gm)].map(m => m[0]).concat(definitions);
    const entities = [...contracts.matchAll(/^\| ([A-Z][a-zA-Z]+) \|/gm)].map(m => m[1]);
    const gates = [read('PHASE_B_CODEX_PROMPT.md'), read('ENTERPRISE_CASE_REQUIREMENTS.md'), read('MILESTONE_REFRAMING_SPEC.md')].join('\n');
    const accepted = new Set(gates.match(/PB-AT\d{2}|EC-B\d{2}|MB\d{2}/g));
    const screens = new Set(spec.match(/\bE\d{2}\b/g));
    const pmids = [...read(r1 + '/SOURCE_LINKS.md').matchAll(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\//g)].map(m => 'PMID' + m[1]);
    const sources = new Set([...pmids, ...sourceIds, 'CATALOG']);
    const [header, ...lines] = read(audit + '/traceability.csv').trim().split('\n');
    expect(header).toBe('evidence,basis,claim,requirement,data_contract,ui,acceptance,limit');
    // The checked-in table uses pipe-separated ID sets and comma-free Japanese prose.
    const rows = lines.map(line => line.split(','));
    expect(rows.map(row => row[3]).sort()).toEqual(requirements.sort());
    expect(requirements).toHaveLength(34);
    expect(screens.size).toBe(13);
    expect(accepted.size).toBe(32);
    for (const row of rows) {
      expect(row).toHaveLength(8);
      const [keys, basis, claim, , data, ui, acceptance, limit] = row;
      expect(['直接的研究根拠', '間接的研究根拠', '設計推論', '設計仮説', '未確認']).toContain(basis);
      for (const key of keys.split('|')) expect(sources.has(key), key).toBe(true);
      for (const entity of data.split('|')) expect(entities).toContain(entity);
      expect(claim.trim()).not.toBe('');
      expect(limit.trim()).not.toBe('');
      for (const ids of [ui, acceptance]) unique(ids.split('|'));
    }
    expect(new Set(rows.flatMap(row => row[5].split('|')))).toEqual(screens);
    expect(new Set(rows.flatMap(row => row[6].split('|')))).toEqual(accepted);
    for (const key of sourceIds) expect(rows.some(row => row[0].split('|').includes(key)), key).toBe(true);
  });

  it('distinguishes the 15 visible R1 rows from the reported 18 and preserves the three original gaps', () => {
    const rows = [...read(r1 + '/REPORT_RECOVERED.md').matchAll(/^\| R(\d{2}) \|/gm)].map(m => Number(m[1]));
    unique(rows.map(String));
    expect(rows).toHaveLength(15);
    const manifest = JSON.parse(read(r1 + '/RECOVERY_MANIFEST.json'));
    expect(manifest.zip_hash_verified).toBe(false);
    expect(manifest.reported_counts).toMatchObject({ Requirements: 18, DialogueTurns: 77 });
    const expected = Array.from({ length: manifest.reported_counts.Requirements }, (_, i) => i + 1);
    expect(expected.filter(n => !rows.includes(n))).toEqual([11, 14, 17]);
  });
});
