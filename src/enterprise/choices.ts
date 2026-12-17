import { translation, type Copy } from '../circle/text';
import type { Language } from '../services/questions';
import type { AgendaKind, Case, Context, Decision, Field, Offer, Recipient, Side, Use } from './case';

// The original selection text is signed against the catalog wording recorded in v2.1.
const storedContextLabels = {
  current: ['現状', 'Current situation'],
  issue: ['課題', 'Obstacle'],
  desired: ['望む変化', 'Desired change'],
  constraints: ['制約', 'Constraints'],
  available: ['利用できる資源', 'Resources available'],
  point: ['次に決めたいこと', 'Choice to make'],
} satisfies Record<string, Copy>;
export type ContextField = keyof typeof storedContextLabels;
export const contextFields = Object.keys(storedContextLabels) as ContextField[];
export const contextLabels: Record<ContextField, Copy> = {
  current: ['今の働き方', 'Current working conditions'],
  issue: ['気になっていること・調整したいこと', 'What you would like to address'],
  desired: ['希望する働き方', 'What you would like to change'],
  constraints: ['大切にしたい条件・制約', 'Conditions and constraints'],
  available: ['利用できる支援・条件', 'Available support and resources'],
  point: ['次に考えたいこと', 'Your next decision'],
};
const workplaceContextLabels: Record<ContextField, Copy> = {
  ...contextLabels,
  current: ['職場の状況', 'Workplace context'],
  issue: ['職場で調整したいこと', 'What the workplace would like to address'],
  desired: ['職場で整えたい条件', 'What the workplace would like to change'],
  constraints: ['職場の条件・制約', 'Workplace conditions and constraints'],
  point: ['職場で次に考えたいこと', 'The next workplace decision'],
};
export const contextHeadings = (role: Side) => role === 'W' ? contextLabels : workplaceContextLabels;
export type Picks = Partial<Record<ContextField, string[]>>;

// Synthetic prompts, not observations. An ID is only valid for its role, case and field.
type Menu = Record<ContextField, Record<string, Copy>>;
const worker: Menu = {
  current: {
    routine: ['通常業務を続けている', 'I am doing my usual work'],
    changed: ['担当が変わった', 'My duties have changed'],
    review: ['今の進め方を見直し中', 'I am reviewing how I work'],
  },
  issue: {
    time: ['時間が足りない', 'Too little time'],
    workload: ['仕事が重なる', 'Tasks overlap'],
    contact: ['相談先が分からない', 'No clear contact'],
  },
  desired: {
    focus: ['集中できる時間を持つ', 'Have time to focus'],
    keep: ['今の範囲を維持する', 'Keep my current scope'],
    reduce: ['負担を減らす', 'Reduce my workload'],
  },
  constraints: {
    hours: ['勤務時間内に限る', 'Within work hours only'],
    limit: ['業務を増やせない', 'No additional tasks'],
    privacy: ['話せる範囲に限りがある', 'Limits on what I can disclose'],
  },
  available: {
    colleague: ['相談できる人', 'Someone I can ask'],
    schedule: ['自分の予定表', 'My calendar'],
    guide: ['業務の手順書', 'A work guide'],
  },
  point: {
    priority: ['優先する仕事', 'Which tasks come first'],
    scope: ['続ける仕事の範囲', 'Which duties to keep'],
    contact: ['誰に相談するか', 'Who to consult'],
  },
};
const workplace: Menu = {
  current: {
    serving: ['通常の窓口を運営中', 'The usual service desk is open'],
    rota: ['当番を調整中', 'The rota is under review'],
    checking: ['業務量を確認中', 'We are checking workloads'],
  },
  issue: {
    cover: ['代替担当が未定', 'Cover is undecided'],
    workload: ['繁忙時間が重なる', 'Peak periods overlap'],
    approval: ['決裁者が不明', 'Approval route is unclear'],
  },
  desired: {
    continuity: ['必要な対応を維持する', 'Maintain essential service'],
    split: ['業務分担を見直す', 'Review how duties are split'],
    process: ['支援の手順を整える', 'Define a support process'],
  },
  constraints: {
    staffing: ['配置人数に限りがある', 'Staffing is limited'],
    scope: ['権限内の対応に限る', 'Limited decision authority'],
    due: ['変更できない締切がある', 'Fixed deadlines'],
  },
  available: {
    lead: ['相談できる責任者', 'A lead we can consult'],
    rota: ['当番表', 'Duty roster'],
    guide: ['引継ぎ手順書', 'Handover guide'],
  },
  point: {
    cover: ['誰が代わるか', 'Who could provide cover'],
    defer: ['何を延期するか', 'Which work to defer'],
    approval: ['誰に決裁を求めるか', 'Whose approval to seek'],
  },
};
const featured: Partial<Record<string, Record<Side, Partial<Menu>>>> = {
  'UC-007': {
    W: {
      current: { calls: ['電話で作業が中断する', 'Calls interrupt my work'] },
      issue: { urgent: ['緊急時の転送先がない', 'No backup for urgent calls'] },
      point: { backup: ['集中時間中の緊急連絡先', 'How to route urgent calls during focus time'] },
    },
    O: {
      issue: { urgent: ['緊急時の当番が未定', 'No one assigned to urgent calls'] },
      available: { desk: ['緊急窓口', 'Urgent contact desk'] },
      point: { deferredCalls: ['翌日に回せる折り返し', 'Which calls can wait until tomorrow'] },
    },
  },
  'UC-035': {
    W: {
      current: { flexible: ['柔軟な勤務形態で働く', 'I work a flexible schedule'] },
      issue: { late: ['終業後も返信を求められる', 'I am asked to reply after hours'] },
      desired: { boundary: ['連絡可能な時間を決める', 'Agree on contact hours'] },
      point: { exceptions: ['時間外に対応する例外', 'When after-hours replies are needed'] },
    },
    O: {
      issue: { late: ['夕方の窓口担当が曖昧', 'Late calls have no clear owner'] },
      available: { device: ['利用を許可された端末', 'Approved device'] },
      point: { evening: ['夕方の引継ぎ方法', 'How to handle the evening handover'] },
    },
  },
  'UC-013': {
    W: {
      current: { interrupted: ['問い合わせで中断する', 'I pause for inquiries'] },
      available: { material: ['学習教材', 'Learning materials'] },
      point: { slot: ['勤務内の学習時間', 'When to learn at work'] },
    },
    O: {
      current: { learning: ['勤務中の受講を許可', 'Study during work is allowed'] },
      available: { tutor: ['教育担当者', 'Training lead'] },
      point: { slot: ['学習枠を設ける時間帯', 'When to schedule study'] },
    },
  },
};
const additional: Record<string, Copy> = {
  other: ['その他', 'Other'], undecided: ['まだ決めていない', 'Not sure yet'], unresolved: ['まだ整理できていない', 'Not yet clear'],
  none: ['該当なし', 'Not applicable'], declined: ['答えない', 'Prefer not to answer'],
};
const exclusive = new Set(['undecided', 'unresolved', 'none', 'declined', 'hold']);
export function choiceLabel(copy: Copy | undefined, lang: Language) {
  const available = !!copy && copy.length === 2 && copy.every(text => typeof text === 'string' && text.trim().length > 0);
  const t = translation(lang);
  return { available, label: available ? t(...copy!) : t('翻訳未確認・選択できません', 'Translation unavailable · selection disabled') };
}
export function fieldOptions(s: Case, role: Side, field: ContextField) {
  const standard = (role === 'W' ? worker : workplace)[field];
  const specific = featured[s.template]?.[role]?.[field];
  const defer: Record<string, Copy> = field === 'desired' || field === 'point' ? { hold: ['今回は保留', 'Defer this decision'], consult: ['別の担当者へ相談する', 'Consult another contact'] } : {};
  return Object.entries({ ...specific, ...standard, ...additional, ...defer }).map(([id, label]) => ({ id, ...choiceLabel(label, s.lang) }));
}
export function displayPick(s: Case, role: Side, field: ContextField, id: string) {
  return (
    fieldOptions(s, role, field).find((option) => option.id === id)?.label ??
    translation(s.lang)('選び直しが必要です', 'Select a valid option again')
  );
}
export function togglePick(picks: Picks, field: ContextField, id: string): Picks {
  const before = picks[field] ?? [];
  const next = before.includes(id)
    ? before.filter((x) => x !== id)
    : exclusive.has(id)
      ? [id]
      : [...before.filter((x) => !exclusive.has(x)), id];
  return { ...picks, [field]: next };
}
export function validPicks(s: Case, role: Side, picks: Picks, field: ContextField) {
  const ids = picks[field] ?? [];
  const options = fieldOptions(s, role, field);
  return (
    Array.isArray(ids) &&
    ids.length > 0 &&
    new Set(ids).size === ids.length &&
    (!ids.some(id => exclusive.has(id)) || ids.length === 1) &&
    ids.every((id) => options.some((o) => o.id === id && o.available))
  );
}
export function contextRows(c: Context, lang: Language, headings = contextHeadings(c.side)) {
  const t = translation(lang);
  const rows = contextFields
    .filter((field) => c[field].trim())
    .map((field) => t(...headings[field]) + ' · ' + c[field]);
  if (c.source === 'selection' && c.note) rows.push(t('補足', 'Note') + ' · ' + c.note);
  return rows;
}
export function contextDraft(s: Case, role: Side, picks: Picks, note = '', selectedAt?: string): Context {
  const chosen = Object.fromEntries(
    contextFields.map((key) => {
      const ids = picks[key] ?? [];
      const text = Array.isArray(ids)
        ? ids.map((id) => displayPick(s, role, key, id)).join(' / ')
        : translation(s.lang)('選び直しが必要です', 'Select a valid option again');
      return [key, text];
    }),
  ) as Record<ContextField, string>;
  const previous = s.contexts.filter((c) => c.side === role).at(-1);
  const draft: Context = {
    ...chosen,
    side: role,
    source: 'selection',
    picks: structuredClone(picks),
    catalogVersion: 'context-v2.1',
    selectedAt,
    note: note.trim(),
    status: 'draft',
    revision: (previous?.revision ?? 0) + 1,
    original: '',
  };
  return { ...draft, original: contextRows(draft, s.lang, storedContextLabels).join('\n') };
}

// Accept numbers with units or a description, never infer a choice from an index.
export const hasWords = (value: string) => /\p{L}/u.test(value);
export function canConfirmContext(s: Case, c: Context) {
  if (
    !hasWords(c.original) ||
    ![c.current, c.issue, c.desired].every(hasWords) ||
    contextFields.some((k) => c[k].trim() && !hasWords(c[k]))
  )
    return false;
  if (c.source !== 'selection')
    return ['text', 'simulated_transcript'].includes(c.source) && c.picks === undefined && c.note === undefined;
  const picks = c.picks;
  if (!picks || (c.note && !hasWords(c.note)) || !contextFields.every((key) => validPicks(s, c.side, picks, key)))
    return false;
  const canonical = contextDraft(s, c.side, picks, c.note);
  return canonical.original === c.original && contextFields.every((key) => c[key] === canonical[key]);
}

// Shared bilingual copy for controls and the role-filtered report. Do not display raw keys.
export const choices: Record<Decision, Copy> = {
  request: ['職場と働く条件を相談する', 'Discuss adjustments with the workplace'],
  alternative: ['別の条件や方法を相談する', 'Explore a different arrangement'],
  private: ['ご自身で整理・振り返りを続ける', 'Continue privately'],
  hold: ['今回は保留する', 'Put this on hold'],
  decline: ['今回の支援を見送る', 'Decline this support'],
  consult: ['別の相談先を検討する', 'Consider another contact'],
  stop: ['ここで終了する', 'End this review'],
};
export const agendaLabels: Record<AgendaKind, Copy> = {
  alignment: ['一致している点', 'Common ground'],
  difference: ['引き続き話し合う点', 'Points to discuss'],
  unknown: ['まだ確認が必要なこと', 'Details to clarify'],
  authority: ['決裁・担当範囲の確認', 'Approval and responsibility'],
  resource: ['支援条件・資源の確認', 'Support and resources to confirm'],
  next: ['次に確認すること', 'Next steps'],
};

export const intent: Record<Offer['intent'], Copy> = {
  yes: ['提案された条件で対応可能', 'Can offer the proposed support'],
  conditional: ['条件を確認したうえで対応', 'Conditional offer'],
  no: ['この条件での対応は難しい', 'Cannot offer these terms'],
  unknown: ['未確認', 'Response not yet confirmed'],
};
export const labels: Record<Field, Copy> = {
  request: ['調整依頼', 'Adjustment request'],
  aim: ['調整上の目的', 'Functional aim'],
  method: ['検討する方法', 'Proposed method'],
};
export const recipients: Record<Recipient, Copy> = {
  O: ['職場の調整担当', 'Workplace coordinator'],
  H: ['担当保健師', 'Assigned occupational health nurse'],
  A: ['資源・条件の決裁担当', 'Resource approver'],
};
export const uses: Record<Use, Copy> = {
  meeting: ['働く条件の調整・面談', 'Workplace adjustment discussion'],
  consult: ['個別相談', 'Consultation'],
  resource: ['資源決裁', 'Resource authorization'],
};
export const authority: Record<Offer['authority'], Copy> = {
  pending: ['未確認', 'Unconfirmed'],
  delegated: ['担当の権限内', 'Within delegated scope'],
  external: ['決裁者へ依頼', 'Separate approval required'],
};
