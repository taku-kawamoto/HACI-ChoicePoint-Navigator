import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixtures = 'docs/circle-model/enterprise-v2/fixtures/';
const value = true;
const list = [value];
const fields = (...names) => Object.fromEntries(names.map(name => [name, value]));
const localized = fields('ja', 'en');
const reflection = fields('achieved', 'not_achieved');
const observation = fields('state', 'value', 'recorded');
const r3Goal = { target: value, W: observation, O: observation, shareWindow: list, delivery: value };

const pilot = {
  day_zero: value,
  context: { worker: localized, organization: localized },
  purposes: [fields('id')],
  grants: [{ ...fields('purpose', 'grantor', 'recipient', 'status'), resources: list }],
  delivery_checkpoint: fields('date'),
  optional_outcomes: [fields('day', 'date', 'status')],
  cycles: [{
    ...fields('context_revision', 'review_date'),
    period: fields('start', 'end'),
    goals: [fields('id', 'side', 'target')],
    observations: [fields('id', 'goal_id', 'reporter', 'perspective', 'observed_at', 'state', 'actual', 'target')],
    reflection: {
      worker: reflection,
      organization: reflection,
      shared_summary: { ...fields('status', 'text'), source_observation_ids: list },
    },
    reframe: fields('decision', 'proposed_next'),
  }],
};
const schemas = new Map(Object.entries({
  'docs/circle-model/enterprise-v2/development/scenarios.json': {
    cases: [{
      ...fields('template', 'pair'), title: list, worker: list, org: list, resource: list,
      shared: list, before: list, after: list, remove: list,
    }],
  },
  [fixtures + 'phase-b-dialogue-pairs.synthetic.json']: {
    pairs: [{
      template_id: value, context: localized,
      turns: [{ ...fields('turn_id', 'before_after', 'speaker_role'), utterance: localized }],
    }],
  },
  [fixtures + 'UC-013-phase-b-12weeks.synthetic.json']: pilot,
  [fixtures + 'UC-013-enterprise.synthetic.json']: {
    template_id: value, clinical_episode: fields('date', 'private_context'),
  },
  [fixtures + 'r3/uc013.synthetic.json']: {
    periods: [{
      ...fields('number', 'day', 'start', 'end', 'revision', 'contextRevision', 'workerDecision'),
      goals: { trial: r3Goal, slot: r3Goal, cover: r3Goal, task: r3Goal },
    }],
    checkpoints: [fields('status', 'planned', 'held', 'minutes', 'recorded')],
  },
  'docs/circle-model/reference/prototype-v07/case_circle_catalog.json': {
    whyGroups: [fields('id', 'label', 'statement')],
    cases: [{
      ...fields('id', 'whyGroupId', 'personOnlyRoute'), current: fields('what', 'how', 'why'),
      how: fields('label', 'description', 'orgBenefit'),
      whatOptions: [fields('id', 'label')], requests: [fields('id', 'targetRole', 'targetObject', 'ask')],
      goalOptions: [fields('id', 'label')],
    }],
  },
  'src/demo/galleryData.json': {
    cases: [{
      caseId: value, title: localized, context: fields('en'), workerPriority: fields('en'),
      departmentPriority: fields('en'), intervention: fields('en'),
    }],
  },
}).map(([path, schema]) => [resolve(root, path), schema]));

function project(input, schema, path) {
  if (input === null) return null;
  if (schema === value && typeof input !== 'object') return input;
  if (Array.isArray(schema) && Array.isArray(input)) {
    return input.map((item, index) => project(item, schema[0], path + '[' + index + ']'));
  }
  if (typeof schema === 'object' && !Array.isArray(schema) && typeof input === 'object' && !Array.isArray(input)) {
    return Object.fromEntries(Object.entries(schema).map(([key, child]) => {
      if (!Object.hasOwn(input, key)) throw new Error('Missing demo field ' + path + '.' + key);
      return [key, project(input[key], child, path + '.' + key)];
    }));
  }
  throw new Error('Unexpected demo field structure at ' + path);
}

const catalog = resolve(root, 'src/circle/catalog.ts');
const galleryFile = resolve(root, 'src/demo/galleryData.json');
const galleryImport = '\0enterprise-public-catalog-gallery';

// The standalone Enterprise entry only needs the catalog's bilingual case wording.
// The full product's gallery computes research summary counts and retains its original source.
export function publicEnterpriseFixtures() {
  const privateMarkers = new Set([
    'audit_only_reconciliation', 'evidence_directness', 'issue_or_repair_code', 'sourceBaseline',
    'sourceReferences', 'firstPassReviewed', 'fullCaseClaimGateClosed',
  ]);
  return {
    name: 'public-enterprise-fixtures',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === '../demo/gallery' && importer === catalog) return galleryImport;
    },
    load(id) {
      if (id === galleryImport) return 'export { default as gallery } from ' + JSON.stringify(galleryFile) + ';';
    },
    transform(content, id) {
      const schema = schemas.get(id);
      if (!schema) return;
      const raw = JSON.parse(content);
      if (schema === pilot) {
        for (const cycle of raw.cycles) privateMarkers.add(cycle.reflection.audit_only_reconciliation);
        for (const grant of raw.grants) if (grant.note) privateMarkers.add(grant.note);
      }
      if (raw.note) privateMarkers.add(raw.note);
      return { code: JSON.stringify(project(raw, schema, id)), map: null };
    },
    generateBundle(_options, bundle) {
      for (const entry of Object.values(bundle)) {
        const content = entry.type === 'chunk' ? entry.code : Buffer.from(entry.source).toString('utf8');
        for (const marker of privateMarkers) {
          if (content.includes(marker)) this.error('Internal fixture annotation present in ' + entry.fileName);
        }
      }
    },
  };
}
