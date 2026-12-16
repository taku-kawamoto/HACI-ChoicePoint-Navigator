import { translation } from '../circle/text';
import clinical from '../../docs/circle-model/enterprise-v2/fixtures/UC-013-enterprise.synthetic.json';
import { assetReport, type AssetsState } from './assets';
import { timelineReport, type Timeline } from './cycles';
import {
  externalTerms,
  access,
  context,
  current,
  lastChoice,
  projection,
  visibleCases,
  type Case,
  type Account,
} from './case';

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
  const rows: Row[] = [];
  const add = (section: number, text: string, version?: number, cycle?: number) => {
    if (text) rows.push({ section, text, version, cycle });
  };
  if (role === 'R') return assetReport(assets, 'R', s.lang).map((text) => ({ section: 6, text }));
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
  if (own?.status === 'confirmed') add(1, own.current + ' · ' + own.issue);
  if (role === 'W') {
    s.choices.forEach((d) => add(2, d.kind + ' · ' + d.reason));
    s.grants.forEach((g) =>
      add(
        2,
        [
          g.active ? t('共有', 'Grant') : t('撤回', 'Withdrawal'),
          g.recipient,
          g.use,
          g.fields.join(', '),
          g.from,
          g.until,
        ].join(' · '),
      ),
    );
    for (const f of s.feedback) add(3, [f.stage, f.expression || '—', f.refusal || '—'].join(' · '));
  }
  const scope = access(s, 'O', 'meeting');
  for (const p of s.snapshots) {
    if (role === 'O' && (!current(s) || p.grantId !== scope?.id)) continue;
    add(2, [p.stage, p.shared, p.organization, ...Object.values(p.fields)].join(' · '), p.revision);
    if (p.meeting)
      add(
        3,
        [p.meeting.state, p.meeting.date, p.meeting.time, p.meeting.change, p.meeting.reason, p.meeting.next]
          .filter(Boolean)
          .join(' · '),
        p.revision,
      );
    p.offers.forEach((o) => add(4, [o.intent, o.action, o.resource, o.owner, o.due].join(' · '), p.revision));
    const actors = s.approvals.filter((e) => e.version === p.revision && e.caseId === s.id).map((e) => e.actorId);
    add(4, t('計画の承認者', 'Plan approvals') + ' · ' + (actors.join(' + ') || '—'), p.revision);
  }
  for (const timeline of timelines) {
    if (timeline.caseId !== s.id || timeline.template !== s.template) continue;
    if (role === 'O' && (timeline.privateOnly || timeline.planRevision !== current(s)?.revision)) continue;
    timelineReport(timeline, role, s.lang).forEach((x) => add(5, x.text, x.revision, x.cycle));
    if (role === 'W') timeline.wellbeing.forEach((o) => add(5, 'D' + o.day + ' · ' + o.state));
    if (role === 'O')
      timeline.checkpoints.forEach((o) => add(5, 'D30 · ' + (o.minutes ?? '—') + ' min · ' + o.unresolved));
  }
  if (assets.caseId === s.id) assetReport(assets, role, s.lang).forEach((text) => add(6, text));
  if (role === 'W' && lastChoice(s)) add(6, t('最新の選択', 'Latest choice') + ' · ' + lastChoice(s)!.kind);
  return rows;
}
