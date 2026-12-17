import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import { access, agenda, approval, context, current, joint, lastChoice, permittedUse, visibleCases, type Account, type Case, type Side, type Snapshot } from './case';
import { agendaLabels, choices, recipients } from './choices';
import { learningFor, stageText, type AssetsState } from './assets';
import { decisions, deliveries, isOpen, projectObservation, proposalNote, type Timeline } from './cycles';

export interface FinishSummary {
  done: string[];
  open: string[];
  held: string[];
  reason: string;
}

// Use the same current case, consent and version boundaries as the corresponding work screens.
export function finishSummary(lang: Language, role: Account, s?: Case, timeline?: Timeline, assets?: AssetsState): FinishSummary {
  const t = translation(lang);
  const summary: FinishSummary = {
    done: [], open: [], held: [],
    reason: t('この役割での操作をここで終了しました。', 'You ended this session in the current role.'),
  };
  if (!s || !visibleCases([s], role).length) return summary;
  if (role === 'H') {
    if (s.events.some(event => event.actor === 'H' && event.type === 'view.report')) {
      summary.done.push(t('担当保健師に閲覧が許可された記録を開きました。', 'Opened the record available to the assigned nurse.'));
    }
    return summary;
  }
  if (role === 'A') {
    if (s.authority.includes(current(s)?.revision ?? -1)) summary.done.push(t('現在の資源案を決裁しました。', 'Authorized the current resource terms.'));
    else summary.open.push(current(s)?.stage === 'post'
      ? t('共有された資源案は決裁待ちです。', 'The shared resource terms await authorization.')
      : t('面談後の条件が記録されると、決裁できるようになります。', 'Authorization becomes available once the post-meeting terms are recorded.'));
    return summary;
  }
  if (role !== 'W' && role !== 'O') return summary;

  const own = context(s, role);
  if (own?.status === 'confirmed') summary.done.push(t('自分の現状と希望を確認しました。', 'Confirmed your own situation and priorities.'));
  if (own?.status === 'draft') summary.open.push(t('自分の入力は下書きです。', 'Your context is still a draft.'));
  if (own?.status === 'rejected') summary.held.push(t('自分の入力の整理案を見送りました。', 'Set aside the suggested wording for your context.'));

  const choice = role === 'W' ? lastChoice(s) : undefined;
  if (!choice && role === 'W') summary.open.push(t('次の行動はまだ選んでいません。', 'Your next step has not been chosen.'));
  if (choice && joint(choice.kind) && !access(s, 'O', 'meeting')) {
    summary.open.push(t('職場への有効な共有同意はありません。', 'There is no current sharing consent for the coordinator.'));
  }
  if (choice) {
    const label = t(...choices[choice.kind]);
    if (choice.kind === 'hold') summary.held.push(label);
    else summary.done.push(t('本人の選択', 'Worker choice') + ' · ' + label);
    if (['stop', 'decline', 'hold', 'consult', 'private'].includes(choice.kind)) {
      summary.reason = label + ' — ' + choice.reason;
    }
  }
  if (role === 'W') {
    for (const destination of ['O', 'A', 'H'] as const) {
      if (access(s, destination, permittedUse[destination])) {
        summary.done.push(t('共有に同意', 'Sharing authorized') + ' · ' + t(...recipients[destination]));
      } else if (s.grants.filter(g => g.recipient === destination).at(-1)?.active === false) {
        summary.done.push(t('共有を撤回', 'Sharing withdrawn') + ' · ' + t(...recipients[destination]));
      }
    }
  }

  const snap = current(s);
  if (snap) summarizeMeeting(s, role, snap, summary);

  if (assets?.caseId === s.id && (snap || choice?.kind === 'private')) {
    const learning = learningFor(assets, role).at(-1);
    if (learning) summary.done.push(t('自分の学び', 'Your learning') + ' · ' + t(...stageText[learning.state]));
    if (role === 'O') {
      const procedure = assets.procedure.at(-1);
      if (procedure) summary.done.push(t('支援手順', 'Support procedure') + ' · ' + t(...stageText[procedure.state]));
      if (assets.barriers.at(-1)?.response === 'unresolved') summary.held.push(t('支援上の障壁への対応を保留', 'Response to a support barrier deferred'));
    }
  }
  if (role === 'W' && s.events.some(e => e.actor === 'W' && e.type === 'local.export')) {
    summary.done.push(t('自分用の記録の保存を開始しました。', 'Requested a download of your personal record.'));
  }
  // A private plan and a joint plan can coexist in history. Review only the active one.
  const plan = choice?.kind === 'private' ? -choice.rev : snap?.revision;
  if (!timeline || timeline.caseId !== s.id || timeline.template !== s.template || timeline.planRevision !== plan ||
      (timeline.privateOnly && role !== 'W')) return summary;
  summarizeFollowup(lang, role, timeline, summary);
  return summary;
}

function summarizeMeeting(s: Case, role: Side, snap: Snapshot, summary: FinishSummary) {
  const t = translation(s.lang);
  summary.done.push(t('職場からの回答を記録しました。', 'Recorded the workplace response.'));
  const meeting = snap.meeting;
  if (meeting) {
    const statuses = {
      held: t('面談を実施', 'Meeting held'),
      deferred: t('面談を保留', 'Meeting deferred'),
      other: t('別の相談先を希望', 'Another contact requested'),
      not_held: t('面談を開催せず文面で確認', 'Reviewed in writing without a meeting'),
    };
    (meeting.state === 'deferred' || meeting.state === 'other' ? summary.held : summary.done).push(statuses[meeting.state]);
  }
  for (const row of agenda(s, role, snap)) {
    const result = meeting?.results[row.kind];
    if (result === 'different' || result === 'pending') {
      summary.open.push(t(...agendaLabels[row.kind]) + ' · ' + (result === 'different' ? t('見解が異なる', 'Different views') : t('確認待ち', 'Awaiting review')));
    }
    if (row.kind === 'resource' || row.kind === 'unknown' || row.kind === 'difference') {
      for (const item of row.items) summary.open.push(item.name + ' · ' + item.check);
    }
    if (row.kind === 'authority') {
      for (const item of row.items) {
        const offer = snap.offers.find(o => o.id === item.id);
        if (offer?.authority === 'pending' || !s.authority.includes(snap.revision)) summary.open.push(item.name + ' · ' + item.status);
      }
    }
  }
  if (approval(s)?.status === 'approved') summary.done.push(t('本人と職場が同じ計画を承認しました。', 'Both parties approved the same plan.'));
  else if (snap.stage === 'post') summary.open.push(t('現在の計画は双方承認に至っていません。', 'The current plan is awaiting joint approval.'));
}

function summarizeFollowup(lang: Language, role: Side, timeline: Timeline, summary: FinishSummary) {
  const t = translation(lang);
  const follow = timeline.followup.at(-1);
  if (role === 'W' && follow) {
    const labels = {
      none: t('フォローに参加しない', 'No follow-up'),
      learning: t('実行のフォローに参加', 'Action follow-up selected'),
      wellbeing: t('本人の実感のみフォロー', 'Personal wellbeing follow-up selected'),
      both: t('実行と本人の実感をフォロー', 'Action and wellbeing follow-up selected'),
    };
    summary.done.push(labels[follow.track]);
  }
  for (const cycle of timeline.cycles.filter(c => isOpen(timeline, c))) {
    const stamp = t('第' + cycle.number + '周期', 'Period ' + cycle.number) + ' · ';
    if (cycle.approvals.some(a => a.actor === role && a.revision === cycle.revision)) {
      summary.done.push(stamp + t('自分の役割で周期計画を承認', 'Approved the period plan in your role'));
    }
    if (role === 'O') {
      const stages = new Set(cycle.goals.flatMap(g => g.supply.slice(-1).map(entry => entry.stage)));
      for (const stage of stages) summary.done.push(stamp + t(...deliveries[stage]));
    }
    if (cycle.goals.some(g => projectObservation(timeline, cycle.number, g.key, role, role))) {
      summary.done.push(stamp + t('自分の観測状況を記録', 'Recorded your observation status'));
    }
    const action = role === 'W' ? cycle.decisions.at(-1) : undefined;
    if (!action) continue;
    const label = stamp + t(...decisions[action.decision]);
    (action.decision === 'hold' ? summary.held : summary.done).push(label);
    if (action.decision === 'close' || action.decision === 'hold') {
      summary.reason = label + ' — ' + proposalNote(cycle, lang);
    }
  }
  const checkpoint = timeline.checkpoints.at(-1);
  if (role === 'O' && checkpoint?.actor === 'O') {
    summary.done.push(t('Day30の履行確認状況を記録', 'Recorded Day30 delivery-check status'));
    if (checkpoint.unresolved.trim()) summary.open.push('Day30 · ' + checkpoint.unresolved);
    if (checkpoint.result === 'deferred') summary.held.push(t('Day30の履行確認を保留', 'Day30 delivery check deferred'));
  }
}
