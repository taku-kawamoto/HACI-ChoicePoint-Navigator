import { translation, type Copy } from '../circle/text';
import { hashText } from '../services/evidence';
import type { Language } from '../services/questions';
import schema from '../../docs/circle-model/enterprise-v2/schemas/portable.schema.json';

type Owner = 'W' | 'O';
type Viewer = Owner | 'R';
type Stage = 'candidate' | 'confirmed' | 'tested' | 'reuse_verified';
export const stageText: Record<Stage, Copy> = {
  candidate: ['次回試したい方法', 'Approach to explore'], confirmed: ['確認済み', 'Reviewed'],
  tested: ['試した記録がある方法', 'Approach tried'], reuse_verified: ['別の事例でも活用した記録あり', 'Use in another case recorded'],
};
export const barrierText = {
  knowledge: ['支援方法の情報不足', 'Support knowledge gap'], authority: ['決裁権限', 'Approval authority'],
  resources: ['資源', 'Resources'], staffing: ['人員', 'Staffing'], workload: ['業務量', 'Workload'],
  requirements: ['依頼条件', 'Request conditions'], difference: ['認識差', 'Different accounts'],
  other: ['その他', 'Other'], unknown: ['不明', 'Unknown'],
} satisfies Record<string, Copy>;
export const responseText = {
  ask: ['決裁者や専門職へ確認', 'Consult the approver or specialist'],
  cover: ['引継ぎ先と余力を再確認', 'Recheck cover and capacity'],
  reduce: ['作業を減らす案を協議', 'Discuss reducing tasks'],
  unresolved: ['未解決のまま保留', 'Hold pending resolution'],
} satisfies Record<string, Copy>;
type Barrier = keyof typeof barrierText;
type Response = keyof typeof responseText;
type Learning = {
  owner: Owner; purposeId: 'P-W-1' | 'P-O-1'; classification: 'D1' | 'D3';
  sheetPhrase?: string;
  version: number; text: Copy; state: Exclude<Stage, 'reuse_verified'>; sources: string[]; recordedAt: string;
};
export type ReuseProof = { caseId: string; applied: boolean };
type Procedure = {
  version: number; state: Stage; purposeId: 'P-O-1'; classification: 'D3'; owner: 'O';
  sources: string[]; recordedAt: string; reuse?: ReuseProof;
};
export type AssetsState = {
  caseId: string;
  learning: Learning[];
  procedure: Procedure[];
  barriers: { reasons: Barrier[]; response: Response; owner: 'O'; recordedAt: string }[];
};

export function createAssets(caseId: string): AssetsState {
  return { caseId, learning: [], procedure: [], barriers: [] };
}

export function learningFor(state: AssetsState, role: Viewer) {
  return state.learning.filter(item => item.owner === role &&
    ((role === 'W' && item.classification === 'D1') || (role === 'O' && item.classification === 'D3')));
}

function addLearning(state: AssetsState, owner: Owner, text: Copy, stage: Learning['state'], sources: string[]): AssetsState {
  const item: Learning = { owner, purposeId: owner === 'W' ? 'P-W-1' : 'P-O-1', classification: owner === 'W' ? 'D1' : 'D3',
    version: learningFor(state, owner).length + 1, text, state: stage, sources, recordedAt: new Date().toISOString() };
  return { ...state, learning: [...state.learning, item] };
}

export function recordLearning(state: AssetsState, role: Viewer, text: string) {
  if ((role !== 'W' && role !== 'O') || !text.trim() || text.length > 240) return state;
  return addLearning(state, role, [text.trim(), text.trim()], 'candidate', ['author_entry']);
}

// Optional safe wording for a PDF. The private source text stays in the
// author's record; another role cannot approve or label it for export.
export const learningPhrases:Record<Owner, Record<string, Copy>> = {
  W: {
    conditions: ['自分に合う作業条件を整理した', 'Identified work conditions that suit me'],
    support: ['必要な支援を言葉にした', 'Put the support I need into words'],
    goal: ['無理のない目標に見直した', 'Revised a goal to a manageable scope'],
  },
  O: {
    cover: ['代替担当と余力を確かめた', 'Checked backup cover and capacity'],
    workload: ['減らす業務と引き受ける業務を整理した', 'Distinguished work to remove from work to take on'],
    authority: ['別途の決裁が必要な条件を整理した', 'Identified conditions that need separate authority'],
  },
};
export function selectLearningPhrase(a:AssetsState, role:Viewer, version:number, phrase:string):AssetsState {
  if(role!=='W'&&role!=='O') return a;
  const item=learningFor(a,role).at(-1);
  if(!item||item.version!==version||item.state==='candidate'||(phrase&&!Object.hasOwn(learningPhrases[role],phrase))) return a;
  if((item.sheetPhrase??'')===phrase) return a;
  return {...a,learning:[...a.learning,{...item,version:version+1,sheetPhrase:phrase,recordedAt:new Date().toISOString()}]};
}

export function reviewLearning(state: AssetsState, role: Viewer) {
  const last = learningFor(state, role).at(-1);
  if (!last || last.state !== 'candidate') return state;
  return addLearning(state, last.owner, last.text, 'confirmed', last.sources);
}

// Each change is an event. A draft is never used as evidence of transfer.
export function advanceProcedure(state: AssetsState, role: Viewer, next: Stage, reuse?: ReuseProof,
  sources: string[] = ['coordinator_entry']): AssetsState {
  const stages = ['candidate', 'confirmed', 'tested', 'reuse_verified'];
  const version = state.procedure.length + 1;
  if (role !== 'O' || !state.caseId.trim() || version > stages.length || stages[version - 1] !== next) return state;
  if (next === 'reuse_verified' && (reuse?.applied !== true || typeof reuse.caseId !== 'string' ||
    !reuse.caseId.trim() || state.caseId.trim() === reuse.caseId.trim())) return state;
  const item: Procedure = {
    owner: 'O', classification: 'D3', purposeId: 'P-O-1', version, state: next, recordedAt: new Date().toISOString(),
    sources, ...(next === 'reuse_verified' && reuse ? { reuse: { caseId: reuse.caseId.trim(), applied: true } } : {}),
  };
  return { ...state, procedure: [...state.procedure, item] };
}

export function addBarrier(state: AssetsState, role: Viewer, reasons: Barrier[], response: Response): AssetsState {
  if (role !== 'O' || !reasons.length || !reasons.every(reason => Object.hasOwn(barrierText, reason))
    || !Object.hasOwn(responseText, response)) return state;
  return { ...state, barriers: [...state.barriers, {
    owner: 'O', reasons: [...new Set(reasons)], response, recordedAt: new Date().toISOString(),
  }] };
}

// Localized projection of the three assets in UC-013-phase-b-12weeks.synthetic.json.
// The lead-in steps are a demonstration. Only the final tested state has pilot references.
// Empty reuse_event_refs stay empty unless the user explicitly records a demonstration.
export const pilotLearning = {
  W: {text: ['中断が少ない時間帯と教材の試行方法を確認', 'Identified a quieter time and a way to try the materials.'], sources: ['OBS-6-W-self']},
  O: {text: ['学習枠前に代替当番と容量を確認する', 'Check alternate cover and capacity before each learning slot.'], sources: ['OBS-5-O-self']},
} satisfies Record<Owner, {text: Copy; sources: string[]}>;

const pilotLearningSummary: Record<Owner, Copy> = {
  W: ['中断の少ない時間帯と、教材を試す方法を確認しました。', 'Identified a quieter time and a way to try the learning materials.'],
  O: ['学習枠の前に代替担当と対応余力を確認する方法を試しました。', 'Tried checking alternate cover and capacity before the learning slot.'],
};

export function pilotLearningWording(record: Learning): Copy | undefined {
  const fixture = pilotLearning[record.owner];
  const expectedStage = record.owner === 'W' ? 'confirmed' : 'tested';
  if (record.state !== expectedStage
    || !record.text.every((value, i) => value === fixture.text[i])
    || !record.sources.some(source => fixture.sources.includes(source))) return undefined;
  return pilotLearningSummary[record.owner];
}

export function demoAssets(caseId: string): AssetsState {
  const worker = addLearning(createAssets(caseId), 'W', pilotLearning.W.text, 'confirmed', pilotLearning.W.sources);
  let state = addLearning(worker, 'O', pilotLearning.O.text, 'tested', pilotLearning.O.sources);
  for (const step of ['candidate', 'confirmed', 'tested'] as const) {
    state = advanceProcedure(state, 'O', step, undefined, step === 'tested' ? ['OBS-5-O-self', 'OBS-6-O-self'] : ['simulated_step']);
  }
  return state;
}

export const procedureName: Copy = ['時間枠・中断・代替担当を確認する手順', 'Check time slots, interruptions and cover'];
export const procedureScope: Copy = ['通常業務の引継ぎが必要なとき、調整担当者が代替担当と余力を事前に確認する。',
  'When work needs handing over, the coordinator checks alternate cover and capacity in advance.'];

// D4 is an independent, fixed teaching dataset. No live slicing, case joins,
// department breakdowns or prevalence estimates. Never send a suppressed cell to the UI.
export type Metric = { kind: 'rate' | 'hours' | 'minutes'; denominator: number; numerator: number; missing: number; unsafeSlice?: boolean };
export function projectMetric(row: Metric) {
  const { denominator, numerator, missing, kind } = row;
  if (row.unsafeSlice || !['rate', 'hours', 'minutes'].includes(kind)
    || ![denominator, numerator, missing].every(n => Number.isSafeInteger(n) && n >= 0)
    || denominator < 10 || denominator - missing < 10 || (missing > 0 && missing < 10)) return null;
  if (kind === 'rate' && (numerator < 10 || denominator - missing - numerator < 10)) return null;
  return { denominator, numerator: kind === 'rate' ? numerator : null, missing,
    value: kind === 'rate' ? Math.round(1000 * numerator / denominator) / 10 : numerator };
}

const metrics: (Metric & { id: string; name: Copy; definition: Copy })[] = [
  { id: 'M-30', kind: 'rate', numerator: 78, denominator: 120, missing: 12,
    name: ['30日以内の履行確認', 'Delivery verified within 30 days'],
    definition: ['開始時に調整が必要だった全ケースのうち、30日以内に条件の提供を確認。未確認も分母に含む。',
      'All cases needing adjustment at the outset. Counts confirmed provision by day 30. Unknowns remain in the denominator.'] },
  { id: 'M-O-RESP', kind: 'hours', numerator: 21, denominator: 160, missing: 16,
    name: ['初回回答時間の中央値', 'Median first response'],
    definition: ['依頼の受領から最初の具体的な回答まで。自動応答を除き、未回答は打切りとして別掲。',
      'From receipt to the first substantive response. Auto-replies excluded. Unanswered requests are censored.'] },
  { id: 'M-O-SLOT', kind: 'rate', numerator: 150, denominator: 200, missing: 20,
    name: ['利用できた時間枠', 'Usable slots'],
    definition: ['合意した枠のうち、予定だけで終わらず利用可能だった枠。', 'Slots available for use out of all agreed slots.'] },
  { id: 'M-REPLAN', kind: 'rate', numerator: 40, denominator: 80, missing: 10,
    name: ['再調整の成立', 'Renewed agreement'],
    definition: ['再調整が必要だったケースのうち、双方で新条件を確認。保留と未確認を分ける。',
      'Cases with revised terms confirmed by both parties out of all cases needing adjustment. Holds are distinct from unknowns.'] },
  { id: 'M-ASSET', kind: 'rate', numerator: 18, denominator: 60, missing: 10,
    name: ['別ケースへの手順移転', 'Procedure transfer'],
    definition: ['事前に定義した適用機会のうち、別ケースでの利用を確認。候補や試行は除く。',
      'Verified use in another case per predefined opportunity. Candidates and trials excluded.'] },
  { id: 'M-BURDEN', kind: 'minutes', numerator: 45, denominator: 120, missing: 18,
    name: ['調整工数の中央値', 'Median coordination effort'],
    definition: ['調整ケースごとの記録分数。未記入は中央値から除く。', 'Recorded minutes per case. Missing records are excluded from the median.'] },
  { id: 'M-TRANSFER', kind: 'rate', numerator: 6, denominator: 8, missing: 1, unsafeSlice: true,
    name: ['他担当への業務移転', 'Work shifted to colleagues'],
    definition: ['負担が移った件数と確認対象。少数・補集合の推知を避けるため秘匿。', 'Cases reporting redistributed work. Small cells or inferable complements are withheld.'] },
];

export function availableMetrics(lang: Language) {
  const t = translation(lang);
  return metrics.map(row => ({
    id: row.id, definition: t(...row.definition), name: t(...row.name), synthetic: true,
    period: '2027-01-01 – 2027-03-31', sourceBatch: 'D4-DEMO-Q1', classification: 'D4', definitionVersion: 1,
    unit: row.kind === 'hours' ? t('時間', 'h') : row.kind === 'minutes' ? t('分', 'min') : '%',
    result: projectMetric(row),
  }));
}

export function assetReportRows(state: AssetsState, role: Viewer, lang: Language): { text: string; version?: number }[] {
  const t = translation(lang);
  if (role === 'R') return availableMetrics(lang).map(({ period, name, unit, result }) => ({
    text: [t('独立した架空集計', 'Separate synthetic batch'), period, name, !result ? t('秘匿', 'Withheld')
      : [result.value + unit, result.numerator !== null ? result.numerator + '/' + result.denominator : 'N=' + result.denominator,
        t('未確認', 'Missing') + ' ' + result.missing].join(' · ')].join(' · '),
  }));
  if (role !== 'W' && role !== 'O') return [];
  const own = learningFor(state, role).map(entry => ({
    text: [t('個人の学び', 'Private learning'), t(...stageText[entry.state])].join(' · '),
    version: entry.version,
  }));
  if (role === 'W') return own;
  return [
    ...own,
    ...state.procedure.map(record => ({
      text: [t(...procedureName), t(...stageText[record.state])].join(' · '), version: record.version,
    })),
    ...state.barriers.map(row => ({ text: row.reasons.map(reason => t(...barrierText[reason])).join(' / ') + ' → ' + t(...responseText[row.response]) })),
  ];
}
export function assetReport(state: AssetsState, role: Viewer, lang: Language): string[] {
  return assetReportRows(state, role, lang).map(row => row.text);
}

// D5 is deliberately narrower than D2. Reconstruct from fixed non-sensitive
// prompts and an allowlisted projection of W's numeric learning trial records.
// No context, approval, condition, score, text field or internal reference enters here.
export type Selection = {
  role: Viewer; template: string; lang: Language; destination: '' | 'device' | 'personal_ai';
  goal: boolean; action: boolean; counts: number[]; selected: number[];
};
type FileFields = { goal?: string; action?: string; trials?: number[] };
const rules = schema.properties;
const portableField = rules.fields.properties;
export function effectEvidence(lang: Language) {
  return rules.effect_evidence.enum[lang === 'ja' ? 0 : 1];
}
const expiryMs = 24 * 60 * 60 * 1000;
export const portableLabels = (lang: Language) => {
  const idx = lang === 'ja' ? 0 : 1;
  return { goal: portableField.goal.enum[idx], action: portableField.action.enum[idx],
    guidance: rules.guidance.enum[idx], limitations: rules.limitations.enum[idx] };
};
const countOK = (n: number) => Number.isSafeInteger(n) && n >= 0;
function randomAlias() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return 'export-' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

function createFile(s: Selection, now: number, alias: string) {
  if (s.role !== 'W' || s.template !== 'UC-013' || !['ja', 'en'].includes(s.lang) ||
    !rules.recipient_class.enum.includes(s.destination) || !s.destination || !Number.isFinite(now) || Math.abs(now) > 8.64e15 - expiryMs ||
    typeof s.goal !== 'boolean' || typeof s.action !== 'boolean' ||
    !Array.isArray(s.counts) || s.counts.length > 6 || !Array.isArray(s.selected) ||
    !s.counts.every(countOK) || !s.selected.every(i => countOK(i) && countOK(s.counts[i])) ||
    new Set(s.selected).size !== s.selected.length) return null;
  const text = portableLabels(s.lang);
  const fields: FileFields = {};
  if (s.goal) fields.goal = text.goal;
  if (s.action) fields.action = text.action;
  if (s.selected.length) fields.trials = [...s.selected].sort((a, b) => a - b).map(i => s.counts[i]);
  if (!Object.keys(fields).length) return null;
  return {
    schema_version: rules.schema_version.const, synthetic: true, export_mode: rules.export_mode.const,
    purpose: rules.purpose.const, export_alias: alias, generated_at: new Date(now).toISOString(),
    expires_at: new Date(now + expiryMs).toISOString(), recipient_class: s.destination,
    provenance: rules.provenance.const, effect_evidence: effectEvidence(s.lang), guidance: text.guidance, limitations: text.limitations, fields,
  };
}
type GeneratedFile = NonNullable<ReturnType<typeof createFile>>;
type PersonalFile = Omit<GeneratedFile, 'effect_evidence'> & { effect_evidence?: string };
const plain = (obj: unknown): obj is Record<string, unknown> =>
  !!obj && typeof obj === 'object' && Object.getPrototypeOf(obj) === Object.prototype;
function isoTime(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
}

export function validFile(value: unknown): value is PersonalFile {
  if (!plain(value) || !Object.keys(value).every(key => Object.hasOwn(rules, key)) ||
    !schema.required.every(key => Object.hasOwn(value, key)) ||
    value.schema_version !== rules.schema_version.const || value.synthetic !== true ||
    value.export_mode !== rules.export_mode.const || value.purpose !== rules.purpose.const ||
    value.provenance !== rules.provenance.const || typeof value.recipient_class !== 'string' ||
    !rules.recipient_class.enum.includes(value.recipient_class) ||
    typeof value.export_alias !== 'string' || !new RegExp(rules.export_alias.pattern).test(value.export_alias) ||
    !isoTime(value.generated_at) || !isoTime(value.expires_at) ||
    Date.parse(value.expires_at) - Date.parse(value.generated_at) !== expiryMs) return false;
  const fields = value.fields;
  if (!plain(fields) || Object.keys(fields).length === 0 ||
    !Object.keys(fields).every(key => Object.hasOwn(portableField, key))) return false;
  const lang = value.guidance === rules.guidance.enum[0] ? 'ja' : 'en';
  const text = portableLabels(lang);
  // Older v1 files omit the research notice. New files always include it.
  if ('effect_evidence' in value && value.effect_evidence !== effectEvidence(lang)) return false;
  if (value.guidance !== text.guidance || value.limitations !== text.limitations ||
    ('goal' in fields && fields.goal !== text.goal) || ('action' in fields && fields.action !== text.action)) return false;
  return !('trials' in fields) || (Array.isArray(fields.trials) && fields.trials.length >= 1 &&
    fields.trials.length <= portableField.trials.maxItems && Array.from(fields.trials).every(countOK));
}

// This fingerprint stays local. Distinct observations can have equal numeric
// values and produce identical JSON. A new selection still needs fresh consent.
function selectionScope(s: Selection) {
  return hashText(JSON.stringify([s.role, s.template, s.lang, s.destination, s.goal, s.action, s.counts, s.selected]));
}
export function previewFile(selection: Selection, now = Date.now()) {
  const data = createFile(selection, now, randomAlias());
  if (!validFile(data)) return null;
  const json = JSON.stringify(data, null, 2);
  return { data, json, hash: hashText(json), scope: selectionScope(selection) };
}

// Local confirmation is bound to exactly the bytes previewed. Recheck current
// fields and recipient on download and suppress any stale or withdrawn receipt.
export function issueFile(preview: ReturnType<typeof previewFile>, selection: Selection, consentHash: string | null, now = Date.now()) {
  if (!preview || !validFile(preview.data) || !consentHash || !Number.isFinite(now)) return null;
  const started = Date.parse(preview.data.generated_at);
  if (now < started || now >= Date.parse(preview.data.expires_at)) return null;
  const checked = createFile(selection, started, preview.data.export_alias);
  const json = JSON.stringify(checked, null, 2);
  return checked && preview.json === json && preview.hash === consentHash && hashText(json) === consentHash
    && selectionScope(selection) === preview.scope ? json : null;
}

// This v2.3 synthetic teaching release applies solely to the two existing fictional D4 examples. Case
// or personal procedure events cannot issue a D4 release. Owner permission and
// the independent organizational review must refer to the same template version.
export interface D4Release {
  templateVersion: number;
  ownerAuthorizedVersion: number | null;
  separatelyReviewedVersion: number | null;
  batch: 'D4-DEMO-Q1' | null;
}
export const teachingD4Release: Readonly<D4Release> = Object.freeze({
  templateVersion: 1,
  ownerAuthorizedVersion: 1,
  separatelyReviewedVersion: 1,
  batch: 'D4-DEMO-Q1',
});
export function organizationRelease(lang: Language, release: D4Release = teachingD4Release) {
  const allowedProcedure =
    release.templateVersion === 1 &&
    release.ownerAuthorizedVersion === 1 &&
    release.separatelyReviewedVersion === 1;
  const metrics = release.batch === 'D4-DEMO-Q1' ? availableMetrics(lang) : [];
  return {allowedProcedure,metrics};
}
