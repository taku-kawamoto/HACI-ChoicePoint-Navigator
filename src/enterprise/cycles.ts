// Synthetic, session-local follow-up. The supplied pilot has two goals per cycle.
// Cover and job redistribution are development templates with empty reporting slots.
import pilot from '../../docs/circle-model/enterprise-v2/fixtures/UC-013-phase-b-12weeks.synthetic.json';
import { validDate } from '../domain/foothold';
import { translation, type Copy } from '../circle/text';

export type Side = 'W' | 'O';
type Lang = 'ja' | 'en';
export type GoalKey = 'trial' | 'slot' | 'cover' | 'task';
export type Unit = 'count' | 'minutes' | 'ordinal';
export type Delivery = 'planned' | 'offered' | 'delivered';
export const deliveries: Record<Delivery, Copy> = {
  planned: ["提供を予定", "Planned"], offered: ["提供可能と回答", "Offered"], delivered: ["提供した記録あり", "Recorded as provided"],
};
export const owners: Record<Spec['owner'], Copy> = {
  worker: ['本人', 'Worker'], manager: ['所属上司', 'Line manager'], training: ['教育担当', 'Training lead'],
  coordinator: ['調整担当', 'Coordinator'],
};
export type Decision = 'maintain' | 'reduce' | 'change' | 'alternative' | 'hold' | 'close';
export type Status = 'reported' | 'partial' | 'not_provided' | 'unobserved' | 'no_opportunity'
  | 'not_applicable' | 'not_needed' | 'declined' | 'not_due';
type Track = 'none' | 'learning' | 'wellbeing' | 'both';
export type Wellbeing = 'unobserved' | 'declined' | 'unchanged' | 'better' | 'worse';
interface EventStamp { actor: Side; recordedAt: string; }
export interface Input {
  state: Status;
  actual: number | null;
  observedAt: string;
  achieved: string;
  obstacle: string;
  evidence: string;
}
export interface Observation extends Input, EventStamp {
  id: string;
  goalId: string;
  perspective: 'self' | 'other';
  revision: number;
  replaces?: string;
  classification: 'D1' | 'D3';
}
interface Grant extends EventStamp {
  caseId: string;
  id: string;
  revision: number;
  recipient: Side;
  purpose: 'condition_review';
  allow: boolean;
}
export interface Spec {
  key: GoalKey;
  target: number;
  unit: Unit;
  owner: 'worker' | 'manager' | 'training' | 'coordinator';
  definition: string;
}
export interface Goal extends Spec {
  id: string;
  purposeId: string;
  side: Side;
  dependencies: string[];
  source: 'pilot' | 'development' | 'manual';
  observations: Record<Side, Observation[]>;
  supply: Array<EventStamp & { stage: Delivery; }>;
}
export const adjustments = {
  same: ['現在の支援条件を引き継ぐ', 'Carry forward the current arrangements'],
  cover: ['開始前に代替担当と余力を確認', 'Confirm cover and capacity before starting'],
  scope: ['担当する仕事と延期する仕事を分ける', 'Separate duties to keep from work to defer'],
  contact: ['別の調整担当・専門職と条件を再確認', 'Revisit the terms with another coordinator or specialist'],
} satisfies Record<string, Copy>;
type Adjustment = keyof typeof adjustments;
interface Proposal extends EventStamp {
  decision: Decision;
  reason: string;
  changes: string;
  basedOn: string[];
  adjustment?: Adjustment;
  nextRevision?: number;
}
export interface Cycle {
  number: number;
  revision: number;
  contextRevision: number;
  purposeIds: string[];
  start: string;
  end: string;
  goals: Goal[];
  approvals: Array<EventStamp & { revision: number; }>;
  decisions: Proposal[];
  adjustment?: Adjustment;
  fixture?: number;
}
export interface Checkpoint {
  scheduled: string;
  performed: string;
  by: '' | 'manager' | 'coordinator' | 'training';
  result: 'pending' | 'reported' | 'partial' | 'confirmed' | 'unavailable' | 'deferred' | 'not_held';
  delay: string;
  unresolved: string;
  minutes: number | null;
  transferred: string;
}
export interface Timeline {
  caseId: string;
  template: string;
  planRevision: number;
  privateOnly: boolean;
  cycles: Cycle[];
  history: Cycle[];
  grants: Grant[];
  checkpoints: Array<Checkpoint & EventStamp>;
  followup: Array<EventStamp & { track: Track; }>;
  wellbeing: Array<EventStamp & { day: 42 | 84; state: Wellbeing; }>;
}

const stamp = (actor: Side): EventStamp => ({ actor, recordedAt: new Date().toISOString() });
const other = (actor: Side): Side => actor === 'W' ? 'O' : 'W';
const sides: Side[] = ['W', 'O'];
const kinds: GoalKey[] = ['trial', 'slot', 'cover', 'task'];
const day = 86400000;
export const plusDays = (date: string, n: number) => new Date(Date.parse(date) + day * n).toISOString().slice(0, 10);
export function dayLabel(day: number): string {
  return `Day${day}`;
}

export function periodLabel(day: number, lang: 'ja' | 'en') {
  if (day > 0 && day % 7 === 0) return lang === 'ja' ? `${day / 7}週目（${dayLabel(day)}）` : `Week ${day / 7} (${dayLabel(day)})`;
  return lang === 'ja' ? `${day}日目（${dayLabel(day)}）` : dayLabel(day);
}

export const dayNumber = (date: string) => (Date.parse(date) - Date.parse(pilot.day_zero)) / day;
export const reentry = (template: string) => ['UC-025', 'UC-028', 'UC-029'].includes(template);

export const statusLabel: Record<Status, Copy> = {
  reported: ["実施数の報告", "Reported activity"], partial: ["一部を提供した記録", "Partially provided"],
  not_provided: ["提供されなかった記録", "Recorded as not provided"], unobserved: ["実施状況は未確認です", "Not observed"],
  no_opportunity: ["実施する機会がなかった", "No opportunity to act"], not_applicable: ["今回の対象外", "Not applicable"],
  not_needed: ["今回は必要なし", "Not needed"], declined: ["今回は見送り", "Declined for now"], not_due: ["振り返り時期の前", "Not yet due"],
};
export const levels: Copy[] = [
  ['未着手', 'Not started'], ['試行', 'Tried'], ['一部実施', 'Partly implemented'], ['合意した状態を確認', 'Agreed condition seen'],
];
export const decisions: Record<Decision, Copy> = {
  maintain: ["今の条件で続ける", "Continue with the current arrangements"], reduce: ["目標や負担を見直す", "Reduce the target or workload"], change: ["条件を変更して相談する", "Discuss revised arrangements"],
  alternative: ["別の方法を相談する", "Explore an alternative arrangement"], hold: ["今回は保留する", "Put the plan on hold"], close: ["この振り返りを終了する", "Close this review"],
};

const exampleLabels: Record<GoalKey, Copy> = {
  trial: ['勤務内に教材を試す', 'Try the materials during paid hours'],
  slot: ['中断のない30分の学習枠', 'Protect a 30-minute study slot'],
  cover: ['問い合わせ代替担当を確保', 'Arrange enquiry cover'],
  task: ['通常業務を延期・再配分', 'Defer or redistribute regular work'],
};

export function goalLabel(template: string, key: GoalKey, lang: Lang) {
  const t = translation(lang);
  if (template === 'UC-013') return t(...exampleLabels[key]);
  if (key === 'trial') return reentry(template)
    ? t('認められた範囲で限定業務を試す', 'Try the agreed limited duties')
    : t('自分で選んだ方法を試す', 'Try the chosen action');
  return reentry(template) ? t('限定した業務範囲を守る', 'Keep the agreed duty limits')
    : t('合意した業務条件を整える', 'Provide the agreed working conditions');
}

function makeCycle(template: string, n: number, revision: number, personal: boolean): Cycle {
  const learning = template === 'UC-013';
  const keys = kinds.slice(0, personal ? 1 : learning ? 4 : 2);
  return {
    number: n, revision, contextRevision: 1,
    start: plusDays(pilot.day_zero, 14 * (n - 1)), end: plusDays(pilot.day_zero, 14 * n),
    purposeIds: personal ? ['P-W-1'] : pilot.purposes.map(p => p.id),
    approvals: [], decisions: [],
    goals: keys.map((key, index) => ({
      key, id: `D${n * 14}-${key}`, purposeId: index ? 'P-O-1' : 'P-W-1',
      side: index ? 'O' : 'W', owner: index ? 'manager' : 'worker',
      unit: 'count', target: learning ? pilot.cycles[0].goals[0].target : 1, definition: '',
      dependencies: index || personal ? [] : keys.slice(1).map(k => `D${n * 14}-${k}`),
      source: learning && index < 2 ? 'pilot' : 'development',
      observations: { W: [], O: [] }, supply: [],
    })),
  };
}

export function createTimeline(template: string, caseId: string, planRevision: number, privateOnly = false): Timeline {
  return {
    template, caseId, planRevision, privateOnly, grants: [], checkpoints: [], wellbeing: [], followup: [], history: [],
    cycles: Array.from({ length: 6 }, (_, i) => makeCycle(template, i + 1, i + Math.max(planRevision, 1), privateOnly)),
  };
}

export function track(t: Timeline) { return t.followup.at(-1)?.track ?? 'none'; }
export function selectTrack(t: Timeline, role: Side, choice: Track): Timeline {
  if (role !== 'W' || !(['none', 'learning', 'wellbeing', 'both'] as Track[]).includes(choice)) return t;
  return { ...t, followup: [...t.followup, { ...stamp(role), track: choice }] };
}

export function approved(t: Timeline, c: Cycle) {
  return (t.privateOnly ? ['W'] as Side[] : sides).every(role => c.approvals.some(a => a.actor === role && a.revision === c.revision));
}
export function isOpen(t: Timeline, c: Cycle) {
  return t.cycles[c.number - 1] === c && t.cycles.slice(0, c.number - 1).every(previous => {
    const proposal = previous.decisions.at(-1);
    return proposal && !['hold', 'close'].includes(proposal.decision) && approved(t, previous);
  });
}
export function participating(t: Timeline) { return ['learning', 'both'].includes(track(t)); }
export function editable(t: Timeline, c: Cycle) {
  return participating(t) && isOpen(t, c) && !c.decisions.length &&
    !c.goals.some(g => g.supply.length || sides.some(actor => g.observations[actor].length));
}
export function canObserve(t: Timeline, c: Cycle) {
  return participating(t) && isOpen(t, c) && approved(t, c) && c.decisions.length === 0;
}
export function supplyPending(c: Cycle) {
  return c.goals.some(g => g.side === 'O' && g.supply.at(-1)?.stage !== 'delivered');
}
function validTarget(value: number, unit: Unit) {
  return unit === 'ordinal' ? value === levels.length - 1 :
    (unit === 'count' || unit === 'minutes') && Number.isSafeInteger(value) && value > 0;
}
function saveCycle(t: Timeline, c: Cycle): Timeline {
  return { ...t, cycles: t.cycles.map(x => x.number === c.number ? c : x) };
}

export function revise(t: Timeline, n: number, role: Side, revision: number, end: string, spec?: Spec): Timeline {
  const c = t.cycles[n - 1];
  if (!c || !editable(t, c) || c.revision !== revision || !validDate(end) || end <= c.start || end > '2099-12-31' || !sides.includes(role) || (t.privateOnly && role !== 'W')) return t;
  if (spec && (!validTarget(spec.target, spec.unit) ||
    !c.goals.some(g => g.key === spec.key && g.side === role) ||
    !(role === 'W' ? spec.owner === 'worker' : ['manager', 'training', 'coordinator'].includes(spec.owner)))) return t;
  const goals = c.goals.map(g => spec?.key === g.key ?
    { ...g, target: spec.target, unit: spec.unit, owner: spec.owner, definition: spec.definition.trim(), source: 'manual' as const } : g);
  const delta = (Date.parse(end) - Date.parse(c.end)) / day;
  const cycles = t.cycles.map(x => x.number < n ? x : x.number === n
    ? { ...c, goals, end, revision: c.revision + 1, approvals: [] }
    : { ...x, start: plusDays(x.start, delta), end: plusDays(x.end, delta), revision: x.revision + 1 });
  return { ...t, history: [...t.history, c], cycles };
}
export function approveCycle(t: Timeline, n: number, role: Side, revision: number): Timeline {
  const c = t.cycles[n - 1];
  if (!c || !editable(t, c) || c.revision !== revision || !sides.includes(role) || (t.privateOnly && role !== 'W') ||
    c.approvals.some(a => a.actor === role) || c.goals.some(g => !validTarget(g.target, g.unit))) return t;
  return saveCycle(t, { ...c, approvals: [...c.approvals, { ...stamp(role), revision }] });
}
export function supply(t: Timeline, n: number, role: Side, key: GoalKey, stage: Delivery): Timeline {
  const c = t.cycles[n - 1], goal = c?.goals.find(g => g.key === key);
  if (!c || !goal || role !== 'O' || goal.side !== 'O' || t.privateOnly || !canObserve(t, c) ||
    !['planned', 'offered', 'delivered'].includes(stage)) return t;
  return saveCycle(t, { ...c, goals: c.goals.map(g => g === goal ? { ...g, supply: [...g.supply, { ...stamp(role), stage }] } : g) });
}

export function percentage(actual: number | null, target: number, unit: Unit) {
  return unit === 'ordinal' || actual === null || !validTarget(target, unit) || !Number.isSafeInteger(actual) || actual < 0
    ? null : Math.round(actual / target * 1000) / 10;
}
export function validInput(g: Goal, input: Input) {
  if (!validTarget(g.target, g.unit) || !validDate(input.observedAt) || !Object.hasOwn(statusLabel, input.state) ||
    (g.side === 'W' && ['not_provided', 'partial'].includes(input.state))) return false;
  if (input.state === 'not_provided') return input.actual === null || input.actual === 0;
  if (input.state === 'partial' && input.actual === null) return true;
  if (input.state !== 'reported' && input.state !== 'partial') return input.actual === null;
  const a = input.actual;
  return a !== null && Number.isSafeInteger(a) && a >= 0 && (g.unit !== 'ordinal' || a < levels.length);
}
// Only the acting account's own slot can be written. Corrections never mutate
// old observations or inherit grants, even when the numeric value is identical.
export function observe(t: Timeline, n: number, role: Side, key: GoalKey, revision: number, input: Input): Timeline {
  const c = t.cycles[n - 1], g = c?.goals.find(goal => goal.key === key);
  if (!c || !g || !participating(t) || !sides.includes(role) || (t.privateOnly && role !== 'W') ||
    revision !== c.revision || !validInput(g, input) || !approved(t, c) || !isOpen(t, c) ||
    (!canObserve(t, c) && !g.observations[role].length)) return t;
  const previous = g.observations[role].at(-1);
  const observation: Observation = {
    id: `${g.id}-${role}-${g.observations[role].length + 1}`, goalId: g.id,
    ...stamp(role), perspective: role === g.side ? 'self' : 'other', revision: c.revision, replaces: previous?.id,
    state: input.state, actual: input.actual, observedAt: input.observedAt, achieved: input.achieved, obstacle: input.obstacle,
    evidence: input.evidence, classification: role === 'W' ? 'D1' : 'D3',
  };
  return saveCycle(t, {
    ...c, goals: c.goals.map(x => x !== g ? x :
      { ...g, observations: { ...g.observations, [role]: [...g.observations[role], observation] } })
  });
}

function permission(t: Timeline, record: Observation, recipient: Side) {
  return t.grants.slice().reverse().find(g => g.caseId === t.caseId && g.id === record.id && g.revision === record.revision &&
    g.actor === record.actor && g.recipient === recipient && g.purpose === 'condition_review')?.allow === true;
}
export function shareObservation(t: Timeline, n: number, role: Side, key: GoalKey, id: string, allow: boolean): Timeline {
  if (!sides.includes(role) || t.privateOnly || (allow && !participating(t))) return t;
  const c = t.cycles[n - 1];
  const record = c?.goals.find(g => g.key === key)?.observations[role].at(-1);
  if (!record || record.id !== id || record.actor !== role || record.revision !== c.revision ||
    !approved(t, c) || !isOpen(t, c)) return t;
  return {
    ...t, grants: [...t.grants, {
      ...stamp(role), caseId: t.caseId, revision: c.revision, id,
      recipient: other(role), purpose: 'condition_review', allow
    }]
  };
}

export interface Visible {
  actor: Side;
  state: Status;
  actual: number | null;
  unit: Unit;
  target: number;
  key: GoalKey;
  definition: string;
  start: string;
  end: string;
  caseId: string;
  revision: number;
  contextRevision: number;
}
export function projectObservation(t: Timeline, n: number, key: GoalKey, actor: Side, viewer: Side): Visible | null {
  if (!sides.includes(actor) || !sides.includes(viewer) || (t.privateOnly && (viewer !== 'W' || actor !== 'W'))) return null;
  const c = t.cycles[n - 1], g = c?.goals.find(x => x.key === key), record = g?.observations[actor].at(-1);
  if (!c || !g || !record || !approved(t, c) || !isOpen(t, c) || record.actor !== actor || record.revision !== c.revision ||
    record.goalId !== g.id || (actor !== viewer && !permission(t, record, viewer))) return null;
  // No record id, reflection, author metadata, evidence, or prior versions in the projection.
  return {
    actor, state: record.state, actual: record.actual, unit: g.unit, target: g.target, key, definition: g.definition,
    start: c.start, end: c.end, caseId: t.caseId, revision: c.revision, contextRevision: c.contextRevision
  };
}

export function compareVisible(a: Visible | null, b: Visible | null, mode: 'pair' | 'sequence') {
  if (!a || !b) return { kind: 'unavailable' } as const;
  if (a.caseId !== b.caseId || a.key !== b.key || a.target !== b.target || a.unit !== b.unit || a.definition !== b.definition ||
    a.revision !== b.revision || a.contextRevision !== b.contextRevision ||
    (mode === 'pair' ? a.actor === b.actor || a.start !== b.start || a.end !== b.end :
      a.actor !== b.actor || a.end > b.start || dayNumber(a.end) - dayNumber(a.start) !== dayNumber(b.end) - dayNumber(b.start)))
    return { kind: 'changed' } as const;
  if (a.state !== 'reported' || b.state !== 'reported' || a.actual === null || b.actual === null || a.unit === 'ordinal') return { kind: 'parallel' } as const;
  return { kind: 'comparable', difference: b.actual - a.actual } as const;
}

export function propose(t: Timeline, n: number, role: Side, decision: Decision, reason: string, changes: string, adjustment: Adjustment = 'same'): Timeline {
  const c = t.cycles[n - 1];
  if (role !== 'W' || !c || !isOpen(t, c) || !Object.hasOwn(decisions, decision) || !Object.hasOwn(adjustments, adjustment) || !reason.trim() ||
    (c.decisions.length && c.decisions.at(-1)?.decision !== 'hold')) return t;
  const advance = decision !== 'hold' && decision !== 'close';
  if (advance && (n >= 6 || !participating(t) || !approved(t, c))) return t;
  const next = t.cycles[n];
  // Shared terms are an explicit preset. The private rationale and draft
  // notes never become a workplace goal, even after both plan approvals.
  const terms = t.privateOnly || !advance ? undefined : adjustment === 'same' ? c.adjustment ?? 'same' : adjustment;
  const proposal: Proposal = {
    adjustment: terms, ...stamp(role), decision, reason: reason.trim(), changes: changes.trim(),
    basedOn: c.goals.flatMap(g => g.observations.W.slice(-1).map(r => r.id)), nextRevision: advance ? next.revision : undefined
  };
  const updated = saveCycle(t, { ...c, decisions: [...c.decisions, proposal] });
  if (!advance) return updated;
  const goals = next.goals.map((g, i) => {
    const old = c.goals[i];
    return {
      ...g, unit: old.unit, definition: old.definition, owner: old.owner, source: old.source,
      target: decision === 'reduce' && old.unit !== 'ordinal' ? Math.max(1, old.target - 1) : old.target
    };
  });
  return saveCycle(updated, { ...next, goals, adjustment: terms, contextRevision: c.contextRevision + (decision === 'maintain' && adjustment === 'same' ? 0 : 1), approvals: [] });
}

export function onTimeD30(entry: Checkpoint): boolean {
  return Boolean(entry.performed && validDate(entry.performed) && entry.by &&
    dayNumber(entry.performed) >= 0 && dayNumber(entry.performed) <= 30 &&
    ['confirmed', 'partial'].includes(entry.result));
}

export function recordD30(t: Timeline, role: Side, entry: Checkpoint): Timeline {
  if (role !== 'O' || t.privateOnly || !validDate(entry.scheduled) ||
    !['pending', 'reported', 'partial', 'confirmed', 'unavailable', 'deferred', 'not_held'].includes(entry.result) ||
    !['', 'manager', 'coordinator', 'training'].includes(entry.by) ||
    (entry.minutes !== null && (!Number.isSafeInteger(entry.minutes) || entry.minutes < 0)) ||
    (entry.performed && !validDate(entry.performed)) ||
    (!entry.performed && !['pending','deferred','not_held'].includes(entry.result)) ||
    (['deferred','not_held'].includes(entry.result) && (!entry.delay.trim() || !!entry.performed)) ||
    (entry.performed && (!entry.by || entry.result === 'pending'))) return t;
  return { ...t, checkpoints: [...t.checkpoints, { ...entry, ...stamp(role) }] };
}

export function recordWellbeing(t: Timeline, role: Side, day: 42 | 84, state: Wellbeing): Timeline {
  if (role !== 'W' || !['both', 'wellbeing'].includes(track(t)) || ![42, 84].includes(day) ||
    !['unobserved', 'declined', 'unchanged', 'better', 'worse'].includes(state)) return t;
  return { ...t, wellbeing: [...t.wellbeing, { ...stamp(role), day, state }] };
}

const sharedNotes = [
  'Recheck backup coverage and agree how to treat interruptions.',
  'A substitute was named. Both sides reported four available slots.',
  'Both sides reported two available slots during the busy period. Review the next proposal.',
  'The department reported three usable slots and the worker reported two. Recheck the definition and interruptions.',
  'Both sides reported three available slots. Review the coverage procedure.',
  'Both sides reported three available slots. Reuse on another case remains unconfirmed.',
];
const proposalNotes = [
  'Name backup staff and define an interruption. Keep the target.',
  'Keep the conditions and review cover during peak hours.',
  'Reduce the next target to three at the worker’s request. Confirm which tasks can move.',
  'Clarify interruptions and renegotiate how to keep three slots.',
  'Document the process and look for a future opportunity to try it again.',
  'The worker finished. The procedure was tested. Reuse elsewhere has not been verified.',
];

export function summary(t: Timeline, c: Cycle, lang: Lang): string {
  // The pilot D2 summary has its own confirmation. An old summary is not
  // replayed if its source observation is withdrawn or later corrected.
  if (!isOpen(t, c) || c.fixture === undefined || t.privateOnly || t.template !== 'UC-013' || !approved(t, c)) return '';
  const source = pilot.cycles[c.fixture].reflection.shared_summary;
  const goal = c.goals.find(g => g.key === 'slot');
  const w = goal?.observations.W.at(-1), o = goal?.observations.O.at(-1);
  if (!w || !o || !source.source_observation_ids.includes(w.id) || !source.source_observation_ids.includes(o.id) ||
    !permission(t, w, 'O') || source.status !== 'separately_confirmed_in_fictional_demo') return '';
  return lang === 'ja' ? source.text : sharedNotes[c.fixture];
}

export function demoTimeline(template: string, caseId: string, planRevision: number, through: number): Timeline {
  let t = selectTrack(createTimeline(template, caseId, planRevision), 'W', 'both');
  if (template !== 'UC-013') return t;
  for (const [i, draft] of t.cycles.entries()) {
    const source = pilot.cycles[i];
    const c = t.cycles[i];
    if (i > 0 && i >= through) break;
    const goals = c.goals.map(g => {
      const origin = source.goals.find(goal => goal.side === (g.side === 'W' ? 'worker' : 'organization'));
      if (!origin) throw new Error('Unknown pilot goal');
      const goal = { ...g, target: origin.target };
      if (!['trial', 'slot'].includes(g.key)) return goal;
      goal.id = origin.id;
      if (i >= through) return goal;
      for (const row of source.observations.filter(r => r.goal_id === origin.id)) {
        const actor: Side = row.reporter === 'worker' ? 'W' : 'O';
        const reflection = source.reflection[actor === 'W' ? 'worker' : 'organization'];
        const own = row.perspective === 'self';
        const recordedAt = row.observed_at + 'T12:00:00+09:00';
        const record: Observation = {
          actor, recordedAt, observedAt: row.observed_at, goalId: goal.id, id: row.id,
          revision: c.revision, perspective: own ? 'self' : 'other', classification: actor === 'W' ? 'D1' : 'D3',
          state: row.state as Status, actual: row.actual, achieved: own ? reflection.achieved : '',
          obstacle: own ? reflection.not_achieved : '', evidence: '',
        };
        goal.observations[actor] = [record];
        if (pilot.grants.some(grant => grant.resources.includes(row.id) && grant.purpose === 'condition_review'
          && grant.grantor === 'demo_worker' && grant.recipient === 'demo_manager' && grant.status === 'fictional_grant')) {
          t.grants.push({ actor, recordedAt, caseId, revision: c.revision, id: row.id, recipient: 'O', purpose: 'condition_review', allow: true });
        }
      }
      return goal;
    });
    goals[0].dependencies = goals.slice(1).map(g => g.id);
    t.cycles[i] = {
      ...draft, goals, fixture: i, contextRevision: source.context_revision,
      start: source.period.start, end: source.period.end, approvals: sides.map(actor => ({
        actor, recordedAt: source.period.start + 'T09:00:00+09:00', revision: c.revision,
      }))
    };
    if (i < through) {
      const map: Record<string, Decision> = { maintain_change_conditions: 'change', maintain: 'maintain', reduce: 'reduce', change_conditions: 'change', close: 'close' };
      const action = map[source.reframe.decision];
      t.cycles[i].decisions = [{
        actor: 'W', recordedAt: source.review_date + 'T17:00:00+09:00', decision: action,
        reason: source.reframe.proposed_next, changes: '', basedOn: source.observations.filter(r => r.reporter === 'worker').map(r => r.id),
        nextRevision: t.cycles[i + 1]?.revision
      }];
    }
  }
  if (through >= 3) {
    // D30 has a due date and a fictional report. No verification, date of
    // performance, workload or authority is inferred from the report.
    t.checkpoints.push({
      scheduled: pilot.delivery_checkpoint.date, performed: '', by: '', result: 'reported',
      delay: '', unresolved: '', minutes: null, transferred: '', actor: 'O', recordedAt: pilot.delivery_checkpoint.date + 'T12:00:00+09:00'
    });
  }
  for (const row of pilot.optional_outcomes.filter(x => x.day <= through * 14)) {
    t.wellbeing.push({ day: row.day as 42 | 84, state: row.status as Wellbeing, actor: 'W', recordedAt: row.date + 'T12:00:00+09:00' });
  }
  return t;
}

export function proposalNote(c: Cycle, lang: Lang) {
  const d = c.decisions.at(-1);
  return c.fixture !== undefined && lang === 'en' ? proposalNotes[c.fixture] : d?.reason ?? '';
}

// Only the original pilot self-reports have a translated reflection. Preserve
// every manual entry, including corrections, in the author's own words.
export function observationNotes(c: Cycle, entry: Observation, lang: Lang): string[] {
  const source = lang === 'en' && c.fixture !== undefined && !entry.replaces
    ? pilot.cycles[c.fixture].observations.find(row => row.id === entry.id && row.perspective === 'self') : undefined;
  if (!source || source.actual === null) return [entry.achieved, entry.obstacle, entry.evidence].filter(Boolean);
  const missed = source.target - source.actual;
  return entry.actor === 'W' ? [
    `I tried the materials ${source.actual} times.`,
    missed ? `I missed ${missed} planned ${missed === 1 ? 'attempt' : 'attempts'}.` : 'I reported meeting the target.',
  ] : [
    `We reported providing ${source.actual} usable slots.`,
    missed ? `We could not provide ${missed} ${missed === 1 ? 'slot' : 'slots'}.` : 'We reported providing all planned slots.',
  ];
}

export function describe(v: Pick<Visible, 'actual' | 'state' | 'unit' | 'target'> | null, lang: Lang): string {
  const t = translation(lang);
  if (!v) return '—';
  if (v.actual === null) return t(...statusLabel[v.state]);
  const condition = v.state === 'reported' ? '' : t(...statusLabel[v.state]) + ' · ';
  if (v.unit === 'ordinal') return condition + t(...levels[v.actual]);
  const unit = v.unit === 'minutes' ? t('分', ' min') : t('回', ' times');
  const rate = percentage(v.actual, v.target, v.unit);
  return condition + `${v.actual}/${v.target}${unit}${rate === null ? '' : ' · ' + rate + '%'}`;
}

export function timelineReport(t: Timeline, role: Side, lang: Lang): Array<{ cycle: number; revision: number; text: string; }> {
  if (!sides.includes(role) || (t.privateOnly && role !== 'W')) return [];
  const tr = translation(lang);
  return t.cycles.filter(c => isOpen(t, c) && approved(t, c)).map(c => {
    const values = c.goals.map(g => {
      const shown = sides.flatMap(actor => {
        const value = projectObservation(t, c.number, g.key, actor, role);
        return value ? [(actor === 'W' ? tr('本人', 'Worker') : tr('職場', 'Workplace')) + ' ' + describe(value, lang)] : [];
      });
      const phase = g.supply.at(-1)?.stage;
      if (phase) shown.push(phase === 'planned' ? tr('予定', 'Planned') : phase === 'offered' ? tr("提供可能と回答", "Offered") : tr('提供の記録', 'Delivery recorded'));
      return goalLabel(t.template, g.key, lang) + ' · ' + (shown.join(' / ') || '—');
    });
    if (c.adjustment) values.push(tr(...adjustments[c.adjustment]));
    const choice = c.decisions.at(-1)?.decision;
    if (choice && role === 'W') values.push(tr(...decisions[choice]));
    const note = summary(t, c, lang);
    if (note) values.push(note);
    return { cycle: c.number, revision: c.revision, text: [c.start + ' – ' + c.end, ...values].join(' | ') };
  });
}

// The export layer obtains numbers only, after its separate preview/consent step.
export function portableCounts(t: Timeline): number[] {
  if (t.template !== 'UC-013') return [];
  return t.cycles.flatMap(c => {
    const v = projectObservation(t, c.number, 'trial', 'W', 'W');
    return v?.state === 'reported' && v.actual !== null && !v.definition && v.unit === 'count' &&
      Number.isSafeInteger(v.actual) && v.actual >= 0 ? [v.actual] : [];
  });
}
