import { approveVersion, validDate, type ApprovalEvent } from '../domain/foothold';
import { hashText } from '../services/evidence';
import type { Language } from '../services/questions';
import { translation, type Copy } from '../circle/text';
import { canConfirmContext, hasWords, intent, type Picks } from './choices';
import { caseKey, independent, requestName, scenario, templates } from './scenarios';

export type Side = 'W' | 'O';
export type Account = Side | 'A' | 'H' | 'R' | 'X' | 'outside';
export type Recipient = 'O' | 'H' | 'A';
export type Use = 'meeting' | 'consult' | 'resource';
export type Field = 'request' | 'aim' | 'method';
export type Voice = 'text' | 'simulated_transcript' | 'selection';
export type Context = {
  side: Side;
  source: Voice;
  picks?: Picks;
  note?: string;
  catalogVersion?: string;
  selectedAt?: string;
  confirmedBy?: Side;
  original: string;
  current: string;
  issue: string;
  desired: string;
  constraints: string;
  available: string;
  point: string;
  revision: number;
  status: 'draft' | 'confirmed' | 'rejected';
};
export type Decision = 'request' | 'alternative' | 'private' | 'hold' | 'decline' | 'stop' | 'consult';
export type Offer = {
  id: string;
  intent: 'yes' | 'conditional' | 'no' | 'unknown';
  owner: string;
  due: string;
  action: string;
  reduce: string;
  resource: string;
  alternative: string;
  authority: 'pending' | 'delegated' | 'external';
  duration?: string;
};
export type Grant = {
  caseId: string;
  snapshotRevision: number;
  contextRevision: number;
  forRevision: number;
  recipient: Recipient;
  use: Use;
  fields: Field[];
  from: string;
  until: string;
  active: boolean;
  id: string;
};
export type AgendaKind = 'alignment' | 'difference' | 'unknown' | 'authority' | 'resource' | 'next';
export type Outcome = 'resolved' | 'different' | 'pending';
export type Meeting = {
  state: 'held' | 'deferred' | 'other' | 'not_held';
  date: string;
  time?: string;
  attendees: Side[];
  reason: string;
  results: Record<AgendaKind, Outcome>;
  next: string;
  change: string;
  by: Side;
};
type Choice = { kind: Decision; options: Decision[]; reason: string; at: string; rev: number; actor: 'W' };
export type Snapshot = {
  id: string;
  caseId: string;
  revision: number;
  stage: 'pre' | 'post';
  previous?: string;
  grantId: string;
  fields: Partial<Record<Field, string>>;
  organization: string;
  shared: string;
  offers: Offer[];
  purposeRefs: [string, string, string];
  meeting?: Meeting;
  actor: Side;
  hash: string;
};
export type Case = {
  id: string;
  template: string;
  lang: Language;
  day: string;
  contexts: Context[];
  choices: Choice[];
  grants: Grant[];
  snapshots: Snapshot[];
  approvals: ApprovalEvent[];
  signoffs: { role: Side; revision: number }[];
  authority: number[];
  events: { type: string; actor: Account; at: string; revision: number }[];
  feedback: { stage: 'pre' | 'post'; expression: string; refusal: string }[];
  accessPaused: boolean;
};
export const joint = (d?: Decision) => d === 'request' || d === 'alternative';
export const lastChoice = (s: Case) => s.choices.at(-1);
export function newCase(template: string, lang: Language): Case {
  if (!templates.includes(template)) throw new Error('Unassigned case');
  return {
    id: caseKey(template),
    template,
    lang,
    day: '2027-01-04',
    contexts: [],
    choices: [],
    grants: [],
    snapshots: [],
    approvals: [],
    signoffs: [],
    authority: [],
    events: [],
    feedback: [],
    accessPaused: false,
  };
}
export function audit(s: Case, actor: Account, type: string): Case {
  return { ...s, events: [...s.events, { actor, type, revision: s.snapshots.length, at: new Date().toISOString() }] };
}
export const context = (s: Case, side: Side) => s.contexts.filter((c) => c.side === side).at(-1);
export function suggest(s: Case, side: Side, source: Voice, original: string): Context {
  const p = scenario(s.template, s.lang);
  const sample = side === 'W' ? p.workerSample : p.orgSample;
  const authored = original === sample;
  return {
    side,
    source,
    original,
    current: original,
    issue: authored ? (side === 'W' ? p.before : p.orgSample) : '',
    desired: authored ? (side === 'W' ? p.worker : p.org) : '',
    constraints: authored ? p.remove : '',
    available: authored ? p.resource : '',
    point: authored ? p.shared : '',
    revision: (context(s, side)?.revision ?? 0) + 1,
    status: 'draft',
  };
}
export function saveContext(s: Case, role: Account, c: Context): Case {
  if (
    !['W', 'O'].includes(role) ||
    role !== c.side ||
    !c.original.trim() ||
    c.revision !== (context(s, c.side)?.revision ?? 0) + 1
  )
    return s;
  if (c.status === 'confirmed' && !canConfirmContext(s, c)) return s;
  const stored = structuredClone(c);
  if (stored.status === 'confirmed' && stored.source === 'selection') stored.confirmedBy = c.side;
  return audit({ ...s, contexts: [...s.contexts, stored] }, role, 'context.' + c.status);
}
export const options: Decision[] = ['request', 'alternative', 'private', 'hold', 'decline', 'consult', 'stop'];
export function choose(s: Case, role: Account, kind: Decision, reason: string): Case {
  if (
    role !== 'W' ||
    !options.includes(kind) ||
    !hasWords(reason) ||
    (joint(kind) && (independent(s.template) || context(s, 'W')?.status !== 'confirmed'))
  )
    return s;
  const event: Choice = {
    actor: 'W',
    kind,
    reason,
    options: options.filter((o) => !independent(s.template) || !joint(o)),
    at: new Date().toISOString(),
    rev: s.choices.length + 1,
  };
  return audit({ ...s, choices: [...s.choices, event] }, role, 'choice');
}
export const permittedUse = { O: 'meeting', H: 'consult', A: 'resource' } as const;
const fieldLimits: Record<Recipient, Field[]> = {
  O: ['aim', 'method', 'request'],
  H: ['request', 'aim'],
  A: ['request'],
};
export type Scope = Pick<Grant, 'recipient' | 'use' | 'fields' | 'from' | 'until'>;
export function grant(s: Case, role: Account, scope: Scope, active = true): Case {
  const choice = lastChoice(s);
  if (role !== 'W' || !choice || !Object.hasOwn(permittedUse, scope.recipient)) return s;
  if (
    active &&
    (!joint(choice.kind) ||
      context(s, 'W')?.status !== 'confirmed' ||
      scope.use !== permittedUse[scope.recipient] ||
      !validDate(scope.from) ||
      !validDate(scope.until) ||
      scope.from > scope.until ||
      !scope.fields.length ||
      (scope.recipient !== 'H' && !scope.fields.includes('request')) ||
      (scope.recipient === 'A' && !externalTerms(s).length) ||
      !scope.fields.every((f) => fieldLimits[scope.recipient].includes(f)))
  )
    return s;
  const row: Grant = {
    ...scope,
    fields: active ? [...new Set(scope.fields)] : [],
    id: 'g' + (s.grants.length + 1),
    snapshotRevision: s.snapshots.length,
    forRevision: choice.rev,
    contextRevision: context(s, 'W')?.revision ?? 0,
    caseId: s.id,
    active,
  };
  return audit({ ...s, grants: [...s.grants, row] }, 'W', active ? 'grant' : 'withdraw');
}
export function access(s: Case, role: Recipient, use: Use, day = s.day) {
  const row = s.grants.filter((g) => g.recipient === role).at(-1);
  if (
    !row?.active ||
    row.caseId !== s.id ||
    row.use !== use ||
    use !== permittedUse[role] ||
    (role === 'A' && (row.snapshotRevision !== s.snapshots.length || !externalTerms(s).length)) ||
    row.forRevision !== lastChoice(s)?.rev ||
    row.contextRevision !== context(s, 'W')?.revision ||
    !joint(lastChoice(s)?.kind) ||
    context(s, 'W')?.status !== 'confirmed' ||
    !validDate(day) ||
    day < row.from ||
    day > row.until ||
    s.accessPaused ||
    s.id !== caseKey(s.template)
  )
    return undefined;
  return row;
}
// D2 is a deliberate selection of reviewed functional phrases. Never serialize a Context.
export function safeFields(s: Case): Record<Field, string> {
  const p = scenario(s.template, s.lang),
    t = translation(s.lang);
  return {
    aim: p.worker,
    method: p.item.method[s.lang],
    request:
      lastChoice(s)?.kind === 'alternative'
        ? t('一部の条件を変えて再調整する', 'Renegotiate a narrower scope')
        : p.shared,
  };
}
export function projection(s: Case, role: Account, use: Use): Partial<Record<Field, string>> {
  if (role !== 'O' && role !== 'H' && role !== 'A') return {};
  const g = access(s, role, use);
  if (!g) return {};
  const fields = safeFields(s);
  return Object.fromEntries(g.fields.filter((k) => fieldLimits[role].includes(k)).map((k) => [k, fields[k]]));
}
export function visibleCases(cases: Case[], role: Account): Case[] {
  if (role === 'R' || role === 'X' || role === 'outside') return [];
  return cases.filter(
    (s) =>
      s.id === caseKey(s.template) &&
      (role === 'W' ||
        (!s.accessPaused &&
          ((role === 'H' && (s.id === caseKey('UC-013') || !!access(s, 'H', 'consult'))) ||
            (role === 'A' && !!access(s, 'A', 'resource')?.fields.includes('request')) ||
            (role === 'O' && !independent(s.template) && !!access(s, 'O', 'meeting')?.fields.includes('request'))))),
  );
}
export function sampleOffers(s: Case, final = false): Offer[] {
  const p = scenario(s.template, s.lang),
    t = translation(s.lang);
  return p.item.requests.map((r, i) => ({
    id: r.id,
    intent: final ? 'yes' : 'conditional',
    authority: final ? 'delegated' : 'pending',
    owner: i === 0 ? t('調整担当', 'Coordinator') : t('教育・業務担当', 'Operations lead'),
    action:
      s.template === 'UC-013'
        ? i === 0
          ? t('勤務内に30分枠を確保', 'Reserve 30 minutes on duty')
          : t('教材と質問先を用意', 'Provide material and a contact')
        : t('確認枠を設ける · ', 'Schedule a check · ') + r.subject[s.lang],
    reduce: p.remove,
    resource: final ? p.resource : '',
    due: '2027-01-18',
    duration: t('次の見直しまでの2週間', 'Two weeks until the next review'),
    alternative: t('確保できない日は保留し再相談', 'Defer and review if unavailable'),
  }));
}
function freeze(s: Case, data: Omit<Snapshot, 'hash' | 'caseId' | 'id' | 'revision'>): Case {
  const revision = s.snapshots.length + 1;
  const copy = structuredClone({ ...data, id: 's' + revision, revision, caseId: s.id });
  const snap: Snapshot = { ...copy, hash: hashText(JSON.stringify(copy)) };
  return audit({ ...s, snapshots: [...s.snapshots, snap] }, data.actor, 'freeze.' + data.stage);
}
export function current(s: Case): Snapshot | undefined {
  const snapshot = s.snapshots.at(-1),
    g = access(s, 'O', 'meeting');
  return snapshot &&
    snapshot.grantId === g?.id &&
    snapshot.caseId === s.id &&
    snapshot.purposeRefs[0] === 'P-W-1@' + context(s, 'W')?.revision &&
    snapshot.purposeRefs[1] === 'P-O-1@' + context(s, 'O')?.revision
    ? snapshot
    : undefined;
}
export function propose(s: Case, role: Account, organization: string, shared: string, offers: Offer[]): Case {
  const org = context(s, 'O'),
    w = context(s, 'W'),
    g = access(s, 'O', 'meeting');
  const req = scenario(s.template, s.lang).item.requests;
  if (
    role !== 'O' ||
    !g?.fields.includes('request') ||
    !organization.trim() ||
    !shared.trim() ||
    org?.status !== 'confirmed' ||
    w?.status !== 'confirmed' ||
    !req.length ||
    offers.length !== req.length ||
    offers.some((o, i) => o.id !== req[i].id)
  )
    return s;
  return freeze(s, {
    stage: 'pre',
    actor: role,
    grantId: g.id,
    fields: projection(s, 'O', 'meeting'),
    organization,
    shared,
    offers,
    purposeRefs: ['P-W-1@' + w.revision, 'P-O-1@' + org.revision, 'P-S-1@' + (s.snapshots.length + 1)],
  });
}
export function agenda(s: Case, role: Account, snap = current(s)) {
  if (
    !snap ||
    current(s) !== snap ||
    !['W', 'O'].includes(role) ||
    snap.grantId !== access(s, 'O', 'meeting')?.id ||
    snap.caseId !== s.id ||
    !current(s)
  )
    return [];
  const t = translation(s.lang);
  type RequestItem = { id: string; name: string; status: string; check: string; owner: string };
  const items: Record<AgendaKind, RequestItem[]> = {
    alignment: [], difference: [], unknown: [], authority: [], resource: [], next: [],
  };
  for (const offer of snap.offers) {
    const base = {
      id: offer.id,
      name: requestName(s.template, offer.id, s.lang),
      status: t(...intent[offer.intent]),
      owner: offer.owner.trim() || t('担当未確認', 'Owner unconfirmed'),
    };
    if (offer.intent === 'conditional' || offer.intent === 'no') {
      items.difference.push({
        ...base,
        check: offer.alternative.trim()
          ? t('別案を検討', 'Discuss the alternative') + ' · ' + offer.alternative
          : t('別案を提示できるか確認する', 'Check whether an alternative is available'),
      });
    }
    const unknowns: string[] = [];
    if (!offer.owner.trim()) unknowns.push(t('担当者', 'owner'));
    if (!validDate(offer.due)) unknowns.push(t('期限', 'due date'));
    if (!offer.duration?.trim()) unknowns.push(t('適用期間', 'duration'));
    if (!offer.action.trim()) unknowns.push(t('引き受ける行動', 'proposed action'));
    if (offer.intent === 'unknown') unknowns.push(t('対応の可否', 'workplace response'));
    if (unknowns.length) items.unknown.push({ ...base, check: unknowns.join(' / ') });

    if (offer.authority !== 'delegated') {
      const external = offer.authority === 'external';
      const authorized = external && s.authority.includes(snap.revision);
      items.authority.push({
        ...base,
        status: authorized ? t('決裁確認済み', 'Authorized')
          : external ? t('別途決裁待ち', 'Awaiting separate approval') : t('権限未確認', 'Authority unconfirmed'),
        check: authorized ? t('この版の条件について決裁を確認しました。', 'Approval is recorded for the terms of this version.')
          : external ? t('別途、決裁担当による確認が必要です。', 'A separate resource approval is required.')
          : t('誰がこの条件を決められるか確認します。', 'Confirm who has authority to agree these terms.'),
      });
    }
    const needs: string[] = [];
    if (!offer.resource.trim()) needs.push(t('必要な資源', 'required resources'));
    if (!offer.reduce.trim()) needs.push(t('延期・再配分する業務', 'work to defer or reassign'));
    if (needs.length) items.resource.push({ ...base, check: needs.join(' / ') });
  }
  const signed = (side: Side) => s.signoffs.some((entry) => entry.revision === snap.revision && entry.role === side);
  const aimStatus = signed('W') && signed('O')
    ? t('双方が確認した共通目的', 'Shared purpose confirmed by both parties')
    : t('共通目的の案', 'Proposed shared purpose');
  const next: Copy = snap.meeting?.state === 'deferred'
    ? ['本人が保留を選択', 'The worker deferred the discussion']
    : snap.meeting?.state === 'other'
      ? ['本人が別の相談先を希望', 'The worker requested another contact']
      : ['変更した目的と条件を双方で確認', 'Both parties review the revised aim and terms'];
  const wording: Record<AgendaKind, string> = {
    alignment: (snap.fields.request && snap.fields.request !== snap.shared
      ? t('共有された依頼', 'Shared request') + ' · ' + snap.fields.request + ' / ' : '') + aimStatus + ' · ' + snap.shared,
    difference: t('条件付き・対応不可の回答は、本人の希望とすり合わせます。', 'Review conditional or declined offers against the worker’s request.'),
    unknown: t('未確認の項目を、担当者と一つずつ確かめます。', 'Clarify the outstanding details with the responsible party.'),
    authority: t('誰が提供条件を決められるか確認します。', 'Identify who can authorize the proposed terms.'),
    resource: t('提供に必要な条件が記入されているか確認します。', 'Check which support details still need to be recorded.'),
    next: snap.stage === 'pre'
      ? t('本人が面談するか、保留にするか、別の相談経路を使うかを選びます。', 'The worker chooses whether to meet, defer, or seek another contact.')
      : t(...next) + ' / ' + t('次の担当', 'Next owner') + ' · ' + (snap.meeting?.next.trim() || t('担当未確認', 'Owner unconfirmed')),
  };
  return (Object.keys(items) as AgendaKind[]).map((kind) => ({
    kind,
    wording: items[kind].length || kind === 'alignment' || kind === 'next'
      ? wording[kind]
      : t('この版では該当する記録はありません。', 'There are no corresponding entries in this version.'),
    items: items[kind],
    source: snap.id + ' · ' + snap.grantId + ' · v' + snap.revision,
  }));
}
export function meeting(s: Case, role: Account, record: Meeting, offers: Offer[], shared: string): Case {
  const prev = current(s);
  if (
    !prev ||
    prev.stage !== 'pre' ||
    role !== 'W' ||
    record.by !== role ||
    !record.reason.trim() ||
    !shared.trim() ||
    (record.state === 'held' &&
      (!validDate(record.date) ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(record.time ?? '') ||
        !access(s, 'O', 'meeting', record.date) ||
        !['W', 'O'].every((x) => record.attendees.includes(x as Side)) ||
        !agenda(s, role).every((a) => ['resolved', 'different', 'pending'].includes(record.results[a.kind])))) ||
    offers.length !== prev.offers.length ||
    offers.some((o, i) => o.id !== prev.offers[i].id)
  )
    return s;
  const held = record.state === 'held';
  const deferred = record.state === 'deferred' || record.state === 'other';
  const outcome = held
    ? record
    : {
        ...record,
        date: '',
        time: undefined,
        change: deferred ? '' : record.change,
        attendees: [],
        results: {} as Meeting['results'],
      };
  if (deferred) {
    shared = prev.shared;
    offers = prev.offers;
  }
  // Changing an explicitly reserved resource requires a new offer from its owner.
  offers = offers.map((offer, i) =>
    prev.offers[i].authority === 'external' ? { ...offer, authority: 'external' } : offer,
  );
  const refs: Snapshot['purposeRefs'] = [prev.purposeRefs[0], prev.purposeRefs[1], 'P-S-1@' + (s.snapshots.length + 1)];
  return freeze(s, {
    stage: 'post',
    actor: role,
    previous: prev.id,
    grantId: prev.grantId,
    fields: prev.fields,
    organization: prev.organization,
    shared,
    offers,
    meeting: outcome,
    purposeRefs: refs,
  });
}
export function externalTerms(s: Case) {
  const p = current(s);
  if (p?.stage !== 'post') return [];
  return p.offers
    .filter((o) => o.authority === 'external')
    .map((o) => [requestName(s.template, o.id, s.lang), o.action, o.resource, o.reduce, o.due, o.duration || '—'].join(' · '));
}
export function authorize(s: Case, role: Account, revision: number): Case {
  const snap = current(s);
  if (
    role !== 'A' ||
    !snap ||
    snap.revision !== revision ||
    !externalTerms(s).length ||
    !projection(s, role, 'resource').request ||
    snap.stage !== 'post'
  )
    return s;
  return audit({ ...s, authority: [...s.authority, snap.revision] }, role, 'resource.confirmed');
}
export function approval(s: Case) {
  const p = current(s);
  if (!p || p.stage !== 'post' || !p.meeting || !['held', 'not_held'].includes(p.meeting.state)) return null;
  const sign = (r: Side) => s.signoffs.some((x) => x.revision === p.revision && x.role === r);
  const resources = p.offers.map((o) => ({
    id: o.id,
    label: o.action,
    ownerId: o.owner,
    kind: 'commitment' as const,
    confirmedBy:
      o.authority === 'delegated' || (o.authority === 'external' && s.authority.includes(p.revision)) ? 'O' : undefined,
  }));
  const ids = resources.map((r) => r.id);
  const complete =
    sign('W') &&
    sign('O') &&
    p.offers.every(
      (o) =>
        o.intent === 'yes' &&
        o.owner.trim() &&
        o.duration?.trim() &&
        o.action.trim() &&
        o.resource.trim() &&
        o.reduce.trim() &&
        validDate(o.due) &&
        o.due >= s.day &&
        o.due >= (p.meeting?.date ?? ''),
    ) &&
    (p.meeting.state === 'not_held' || Object.values(p.meeting.results).every((x) => x === 'resolved'));
  return approveVersion(
    {
      caseId: s.id,
      version: p.revision,
      personalGoal: p.fields.request ?? '',
      organizationGoal: p.organization,
      personalValue: p.shared,
      organizationalValue: p.organization,
      deadline: p.offers[0].due,
      deliverable: p.shared,
      reviewAt: p.offers.at(-1)!.due,
      policy: {
        workerId: 'W',
        organizationApproverIds: ['O'],
        requiredConstraintIds: ['terms'],
        requiredResourceIds: ids,
        commitmentResourceIds: ids,
      },
      constraints: [{ id: 'terms', confirmedBy: 'W', status: complete ? 'satisfied' : 'unknown' }],
      resources,
    },
    s.approvals,
  );
}
export function confirm(s: Case, role: Account, kind: 'purpose' | 'plan', revision: number): Case {
  const p = current(s);
  if ((role !== 'W' && role !== 'O') || !p || p.revision !== revision) return s;
  if (kind === 'purpose') return audit({ ...s, signoffs: [...s.signoffs, { role, revision }] }, role, 'purpose');
  if (approval(s)?.status !== 'ready_for_approval') return s;
  return audit(
    {
      ...s,
      approvals: [
        ...s.approvals,
        {
          caseId: s.id,
          actorId: role,
          role: role === 'W' ? 'worker' : 'organization',
          version: revision,
          action: 'approve',
        },
      ],
    },
    role,
    'approve',
  );
}
export function ready(s: Case, role: Account) {
  return (
    (role === 'W' && lastChoice(s)?.kind === 'private') ||
    ((role === 'W' || role === 'O') && approval(s)?.status === 'approved')
  );
}
export function demoCase(
  lang: Language,
  step: 'worker' | 'organization' | 'pre' | 'post' | 'approved',
  template = 'UC-013',
) {
  const t = translation(lang),
    p = scenario(template, lang);
  let s = newCase(template, lang);
  const draft = suggest(s, 'W', 'simulated_transcript', p.workerSample);
  s = saveContext(s, 'W', { ...draft, status: 'confirmed' });
  if (step === 'worker') return s;
  s = choose(s, 'W', 'request', t('勤務条件を調整', 'Arrange working conditions'));
  s = grant(s, 'W', {
    recipient: 'O',
    use: 'meeting',
    fields: ['request', 'aim', 'method'],
    from: s.day,
    until: '2027-04-30',
  });
  s = saveContext(s, 'O', { ...suggest(s, 'O', 'text', p.orgSample), status: 'confirmed' });
  if (step === 'organization') return s;
  s = propose(s, 'O', p.org, p.shared, sampleOffers(s));
  if (step === 'pre') return s;
  s = meeting(
    s,
    'W',
    {
      state: 'held',
      date: s.day,
      time: '10:00',
      attendees: ['W', 'O'],
      by: 'W',
      results: {
        alignment: 'resolved',
        difference: 'resolved',
        unknown: 'resolved',
        authority: 'resolved',
        resource: 'resolved',
        next: 'resolved',
      },
      reason: t('通常業務と重なるため', 'Conflict with routine duties'),
      change: t('初回の代替担当と確認日を明記', 'Name the backup and first review date'),
      next: t('調整担当', 'Coordinator'),
    },
    sampleOffers(s, true),
    p.shared,
  );
  if (step === 'post') return s;
  for (const kind of ['purpose', 'plan'] as const)
    for (const side of ['W', 'O'] as const) s = confirm(s, side, kind, s.snapshots.length);
  return s;
}
