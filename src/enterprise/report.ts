import { translation, type Copy } from '../circle/text';
import clinical from '../../docs/circle-model/enterprise-v2/fixtures/UC-013-enterprise.synthetic.json';
import { assetReportRows, type AssetsState } from './assets';
import { authority, choices, contextRows, intent, labels, recipients, uses } from './choices';
import { requestName } from './scenarios';
import { timelineReport, type Timeline, type Wellbeing } from './cycles';
import {
  externalTerms,
  access,
  context,
  current,
  lastChoice,
  projection,
  visibleCases,
  type Case,
  type Meeting,
  type Account,
} from './case';

const meetings: Record<Meeting['state'], Copy> = {
  held: ['面談実施（模擬）', 'Meeting held (simulated)'],
  deferred: ['面談保留', 'Meeting deferred'],
  other: ['別の相談先を希望', 'Another contact requested'],
  not_held: ['面談なし・文面で確認', 'Written review without a meeting'],
};
const stages = { pre: ['面談前', 'Before discussion'], post: ['面談後の版', 'Post-discussion version'] } as const;
const responses = {
  yes: ['そう思う', 'Agree'],
  no: ['そう思わない', 'Disagree'],
  unsure: ['わからない', 'Unsure'],
  '': ['未回答', 'No response'],
} as const;
const wellbeing: Record<Wellbeing, Copy> = {
  better: ['改善', 'Improved'],
  unchanged: ['維持', 'Unchanged'],
  worse: ['悪化', 'Worse'],
  declined: ['辞退', 'Declined'],
  unobserved: ['未観測', 'Not observed'],
};
const parties = { W: ['本人', 'Worker'], O: recipients.O } as const;

export interface Row {
  section: number;
  text: string;
  version?: number;
  cycle?: number;
}
export function clinicalView(s: Case, role: Account) {
  if (role !== 'H' || !visibleCases([s], role).length || s.template !== clinical.template_id) return '';
  return s.lang === 'ja'
    ? clinical.clinical_episode.private_context
    : 'Fictional voluntary consultation about interrupted learning time. No health details.';
}
export function report(s: Case, role: Account, timelines: Timeline[], assets: AssetsState): Row[] {
  const t = translation(s.lang);
  const label = (table: Record<string, Copy>, id: string) =>
    Object.hasOwn(table, id) ? t(...table[id]) : t('要確認', 'Needs review');
  const rows: Row[] = [];
  const add = (section: number, text: string, version?: number, cycle?: number) => {
    if (text) rows.push({ section, text, version, cycle });
  };
  if (role === 'R') return assetReportRows(assets, 'R', s.lang).map(row => ({ section: 6, ...row }));
  if (role === 'X') return s.events.map((e) => ({ section: 1, text: e.at + ' · ' + e.actor + ' · ' + e.type }));
  if (!visibleCases([s], role).length) return [];
  if (role === 'A' || role === 'H') {
    if (role === 'H') add(1, clinicalView(s, role));
    Object.values(projection(s, role, role === 'A' ? 'resource' : 'consult')).forEach((text) => add(2, text));
    if (role === 'A') externalTerms(s).forEach((text) => add(4, text));
    return rows;
  }
  if (role !== 'W' && role !== 'O') return [];
  const own = context(s, role);
  if (own?.status === 'confirmed') contextRows(own, s.lang).forEach((text) => add(1, text, own.revision));
  if (role === 'W') {
    s.choices.forEach((d) => add(2, label(choices, d.kind) + ' · ' + d.reason));
    s.grants.forEach((g) =>
      add(
        2,
        [
          g.active ? t('共有', 'Grant') : t('撤回', 'Withdrawal'),
          label(recipients, g.recipient),
          label(uses, g.use),
          g.fields.map((field) => label(labels, field)).join(', '),
          g.from,
          g.until,
        ]
          .filter(Boolean)
          .join(' · '),
      ),
    );
    for (const f of s.feedback)
      add(
        3,
        [
          label(stages, f.stage),
          t('希望を言葉にできた', 'I could express my preferences') + ' — ' + label(responses, f.expression),
          t('選択・拒否ができたと感じた', 'I felt free to choose or decline') + ' — ' + label(responses, f.refusal),
        ].join(' · '),
      );
  }
  const scope = access(s, 'O', 'meeting');
  for (const p of s.snapshots) {
    if (role === 'O' && (!current(s) || p.grantId !== scope?.id)) continue;
    add(2, [label(stages, p.stage), p.shared, p.organization, ...Object.values(p.fields)].join(' · '), p.revision);
    if (p.meeting)
      add(
        3,
        [
          label(meetings, p.meeting.state),
          p.meeting.date,
          p.meeting.time,
          p.meeting.change,
          p.meeting.reason,
          p.meeting.next,
        ]
          .filter(Boolean)
          .join(' · '),
        p.revision,
      );
    p.offers.forEach((o) =>
      add(
        4,
        [
          requestName(s.template, o.id, s.lang),
          label(intent, o.intent),
          o.action,
          o.resource,
          o.owner,
          o.due,
          o.duration,
          t('決裁権限', 'Authority') + ' — ' + label(authority, o.authority),
        ]
          .filter(Boolean)
          .join(' · '),
        p.revision,
      ),
    );
    const actors = s.approvals
      .filter((e) => e.version === p.revision && e.caseId === s.id)
      .map((e) => label(parties, e.actorId));
    add(4, t('計画の承認者', 'Plan approvals') + ' · ' + (actors.join(' + ') || '—'), p.revision);
  }
  for (const timeline of timelines) {
    if (timeline.caseId !== s.id || timeline.template !== s.template) continue;
    if (role === 'O' && (timeline.privateOnly || timeline.planRevision !== current(s)?.revision)) continue;
    timelineReport(timeline, role, s.lang).forEach((x) => add(5, x.text, x.revision, x.cycle));
    if (role === 'W') timeline.wellbeing.forEach((o) => add(5, 'D' + o.day + ' · ' + label(wellbeing, o.state)));
    if (role === 'O')
      timeline.checkpoints.forEach((o) => add(5, 'D30 · ' + (o.minutes ?? '—') + ' min · ' + o.unresolved));
  }
  if (assets.caseId === s.id) assetReportRows(assets, role, s.lang).forEach(row => add(6, row.text, row.version));
  if (role === 'W' && lastChoice(s))
    add(6, t('最新の選択', 'Latest choice') + ' · ' + label(choices, lastChoice(s)!.kind));
  return rows;
}
