import './meeting-circle.css';
import { meetings } from './report';
import { OperationButton, OperationStatus } from './OperationState';
import { agendaLabels, authority } from './choices';
import { validDate } from '../domain/foothold';
import { useState } from 'react';
import { keywords } from '../circle/keywords';
import { requestName, scenario } from './scenarios';
import { NumberedCircle } from '../circle/CircleDiagram';
import { GoldenCircle } from './GoldenCircle';
import type { Pair } from '../circle/circleReading';
import { translation, type Copy } from '../circle/text';
import {
  access,
  agenda,
  approval,
  confirm,
  context,
  current,
  meeting,
  sampleOffers,
  type AgendaKind,
  type Case,
  type Meeting,
  type Outcome,
  type Side,
  type Snapshot,
} from './case';
import { intent, OfferFields, type Props } from './Negotiation';

const results: Record<Outcome, Copy> = {
  resolved: ['解決', 'Resolved'],
  different: ['相違が続く', 'Still different'],
  pending: ['引き続き確認', 'Still open'],
};
const states: Record<Meeting['state'], Copy> = {
  held: ['面談を行ったことを記録する', 'Record that a meeting took place'],
  deferred: ['今回は話し合いを保留する', 'Defer the discussion'],
  other: ['別の担当・経路を希望', 'Seek a different contact'],
  not_held: ['面談を行わず文面で確認する', 'Review in writing without a meeting'],
};
const kinds = Object.keys(agendaLabels) as AgendaKind[];
function purposeSigned(s: Case, role: Side, v: number) {
  return s.signoffs.some((x) => x.role === role && x.revision === v);
}

function SnapshotSource({ s, p }: { s: Case; p: Snapshot }) {
  const t = translation(s.lang);
  return (
    <details className="pb-meta pb-record-source">
      <summary>{t('記録の詳細・参照元', 'Record details and sources')}</summary>
      <p>{t('記録', 'Record')} · {p.id} · v{p.revision}</p>
      <p>{t('共有記録', 'Sharing record')} · {p.grantId}</p>
      <p>{t('目的の参照', 'Aim references')} · {p.purposeRefs.join(' / ')}</p>
      {p.offers.map((offer) => (
        <p key={offer.id}>{requestName(s.template, offer.id, s.lang)} · {offer.id}</p>
      ))}
      <p>SHA-256 · {p.hash}</p>
    </details>
  );
}

export function CircleView({ s, role, go, guided }: Props) {
  const p = current(s);
  if (!p) return null;
  const t = translation(s.lang),
    own = context(s, role);
  const sharedPurpose = purposeSigned(s, 'W', p.revision) && purposeSigned(s, 'O', p.revision);
  const approved = approval(s)?.status === 'approved';
  const missing = t('未確認', 'Unconfirmed');
  const requestTitle = (id: string) => requestName(s.template, id, s.lang);
  const offerText = p.offers.map((o) =>
    [
      requestTitle(o.id),
      t(...intent[o.intent]),
      o.action,
      o.resource,
      o.reduce,
      t(...authority[o.authority]),
      o.owner,
      o.due,
      o.duration,
      o.alternative,
    ]
      .filter(Boolean)
      .join(' · '),
  );
  const s1 = p.fields.aim ?? t('依頼の範囲のみ', 'Request only');
  const conditions = p.offers.filter((o) => o.intent !== 'yes' || !o.resource.trim() || o.authority === 'pending');
  const pre = p.stage === 'pre';
  const details = (text: string) => <p>{text}</p>;
  const worker = role === 'W';
  const example = scenario(s.template, s.lang),
    words = keywords(example.item, s.lang);
  const standard = worker && own?.current === example.workerSample && own.issue === example.before;
  const personal = standard ? words.what : t('本人が確認済み', 'Worker reviewed');
  const obstacle = standard ? words.how : t('本人の記録を開く', 'View worker notes');
  const support = p.organization === example.org ? p.organization : t('支援目的を開く', 'View support aim');
  const data: [string, string, string, string, string, string, string][] = [
    [
      'WHAT',
      t('今の働き方', 'Current working conditions'),
      worker ? personal : t('調整依頼', 'Request'),
      worker ? own!.current : p.fields.request!,
      t('職場の状況', 'Work context'),
      worker ? t('回答あり', 'Reply available') : t('職場の状況', 'Workplace context'),
      worker ? p.organization : own!.current,
    ],
    [
      'HOW',
      t('調整したいこと', 'Conditions to address'),
      worker ? obstacle : t('依頼の範囲', 'Request scope'),
      worker ? own!.issue : p.fields.request!,
      t('資源', 'Resources'),
      conditions.length ? missing : t('条件を記載', 'Terms recorded'),
      offerText.join('\n'),
    ],
    [
      'WHY',
      t('本人が大切にしたい目的', 'What matters to the employee'),
      s1,
      worker ? own!.desired : s1,
      t('職場が大切にしたい目的', 'What matters to the workplace'),
      support,
      p.organization,
    ],
    [
      'HOW',
      t('どのような方法で進めるか', 'How to proceed'),
      p.fields.method ? words.method : t('依頼の範囲', 'Request scope'),
      p.fields.method ?? p.fields.request!,
      t('業務の見直し', 'Work changes'),
      t('業務量と代替担当', 'Workload and cover'),
      p.offers.map((o) => o.reduce || missing).join('\n'),
    ],
    [
      'WHAT',
      t('具体的に取り組むこと', 'Actions to take'),
      approved ? t('この版で進む', 'Proceed on this version') : t('調整を希望', 'Adjustment requested'),
      p.fields.request!,
      t('組織の回答', 'Workplace response'),
      [...new Set(p.offers.map((o) => t(...intent[o.intent])))].join(' / '),
      offerText.join('\n'),
    ],
  ];
  const pairs: Pair[] = data.map(([ring, label, word, detail, label2, word2, detail2], i) => ({
    number: '0' + (i + 1),
    ring,
    worker: {
      label,
      words: [word],
      source: worker && i < 3 ? 'P-W-1 · v' + own!.revision : p.grantId,
      detail: details(detail),
    },
    organization: { label: label2, words: [word2], source: 'P-O-1 · ' + p.id, detail: details(detail2) },
  }));
  const badge = approved
    ? t('同一版を双方承認', 'Approved by both')
    : pre
      ? t('面談前の固定版', 'Pre-meeting snapshot')
      : t('再確認が必要', 'Review required');
  return (
    <>
      {!guided && <OperationStatus t={t} state="readonly">{t('番号を選ぶと、この版の根拠と条件を閲覧できます。', 'Select a number to inspect the evidence and terms recorded for this revision.')}</OperationStatus>}
      <NumberedCircle
        illustration={{ title: t('HACIゴールデンサークル', 'HACI Golden Circle'), rings: <GoldenCircle /> }}
        lang={s.lang}
        version={'v' + p.revision}
        initialSide={role === 'O' ? 'organization' : 'worker'}
        view={{
          pairs,
          sharedPurpose,
          shortPurpose: p.shared,
          purposeStatus: sharedPurpose ? t('双方が確認', 'Confirmed by both') : t('共通目的の案', 'Proposed shared purpose'),
          approved,
          planStatus: badge,
          initial: [],
          outstanding: conditions.map(
            (o) => requestTitle(o.id) + ' · ' + t('条件または資源の確認待ち', 'Terms or resources pending'),
          ),
          nextAction: approved
            ? t('本人が参加を選択', 'Worker chooses participation')
            : pre
              ? t('本人が面談の希望を選択', 'Worker chooses whether to meet')
              : t('目的と条件を再確認', 'Reconfirm aim and terms'),
          specified: [],
        }}
      />
      {approved && (
        <div className="pb-notice">
          {p.offers.map((o) => (
            <p key={o.id}>
              {requestTitle(o.id)} · {o.owner} · {t('期限', 'Due')} {o.due}
            </p>
          ))}
        </div>
      )}
      {!guided && worker && pre && <p className="pb-muted">
        {t('職場が大切にしたい目的', 'What matters to the workplace')} · {t('職場の調整担当が変更する項目です。この画面では内容を確認できます。', 'The workplace coordinator can edit this item. You can review it here.')}
      </p>}
      <SnapshotSource s={s} p={p} />
      {!guided && (
        <button data-testid="pb-circle-continue" className="primary" onClick={() => go(pre ? 'agenda' : 'diff')}>
          {pre ? t('議題を見る', 'See agenda') : t('変更と承認を見る', 'Review changes')} →
        </button>
      )}
    </>
  );
}

function Feedback({ s, update, role, guided }: Props) {
  const t = translation(s.lang);
  const stage = current(s)?.stage ?? 'pre';
  const [score, set] = useState({ expression: '', refusal: '' });
  if (role !== 'W' || guided) return null;
  return (
    <details className="pb-panel">
      <summary>
        {t('本人だけの任意回答', 'Private, optional feedback')} ·{' '}
        {stage === 'pre' ? t('前', 'Before') : t('後', 'After')}
      </summary>
      <p>{t('未検証の設問です。回答しなくても進めます。', 'Unvalidated prompts. You may skip both questions.')}</p>
      {(['expression', 'refusal'] as const).map((k) => (
        <label key={k}>
          {k === 'expression'
            ? t('希望を言葉にできた', 'I could express my preferences')
            : t('選択・拒否ができると感じた', 'I felt free to choose or decline')}
          <select value={score[k]} onChange={(e) => set({ ...score, [k]: e.target.value })}>
            <option value="">{t('未回答', 'No response')}</option>
            <option value="yes">{t('そう思う', 'Agree')}</option>
            <option value="unsure">{t('わからない', 'Unsure')}</option>
            <option value="no">{t('そう思わない', 'Disagree')}</option>
          </select>
        </label>
      ))}
      <button onClick={() => update({ ...s, feedback: [...s.feedback, { stage, ...score }] })}>
        {t('本人用に保存', 'Save privately')}
      </button>
      <p>
        {t('保存した回答', 'Saved responses')} · {s.feedback.length}
      </p>
    </details>
  );
}

export function AgendaView(props: Props) {
  const { s, role, update, go, guided } = props;
  const t = translation(s.lang),
    p = current(s)!;
  const initial = Object.fromEntries(kinds.map((k) => [k, 'pending'])) as Meeting['results'];
  const [form, set] = useState<Meeting>({
    state: 'deferred',
    by: 'W',
    date: '',
    attendees: [],
    reason: '',
    results: initial,
    next: '',
    change: '',
  });
  const [shared, purpose] = useState(p.shared);
  const [offers, setOffers] = useState(p.offers);
  const edit = !guided && role === 'W' && p.stage === 'pre',
    held = form.state === 'held';
  const fill = () => {
    set({
      ...form,
      state: 'held',
      date: s.day,
      time: '10:00',
      attendees: ['W', 'O'],
      next: t('調整担当', 'Coordinator'),
      reason: t('通常業務と重なるため', 'Conflict with ordinary duties'),
      change: t('代替資源と初回の確認日を追加', 'Record cover and the first review date'),
      results: Object.fromEntries(kinds.map((k) => [k, 'resolved'])) as Meeting['results'],
    });
    setOffers(
      sampleOffers(s, true).map((o, i) =>
        p.offers[i].authority === 'external' ? { ...o, authority: 'external' as const } : o,
      ),
    );
  };
  const after = meeting(s, role, form, offers, shared);
  function recordReason() {
    if (!form.reason.trim()) return t('選んだ相談経路の理由を記入してください。', 'Enter a reason for the selected meeting route.');
    if (!shared.trim()) return t('今回確認する共通目的を記入してください。', 'Enter the proposed shared aim.');
    if (held && (!validDate(form.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.time ?? ''))) return t('面談の実施日と時刻を入力してください。', 'Enter the meeting date and time.');
    if (held && !access(s, 'O', 'meeting', form.date))
      return t('この実施日に有効な職場調整担当への同意が必要です。共有範囲と日付を確認してください。', 'Review the dates and coordinator sharing scope. Consent must cover the actual meeting date.');
    if (held && !(['W', 'O'] as const).every(side => form.attendees.includes(side)))
      return t('開催を記録する場合、本人と職場調整担当の参加を確認してください。', 'To record a held meeting, confirm attendance by the worker and coordinator.');
    return t('各議題の結果と、現行の依頼に対応する回答を確認してください。', 'Check the outcome of each agenda item and its corresponding reply.');
  }
  return (
    <>
      <div className="pb-notice">
        {t(
          '共有を許可された内容から、確認したい点を整理しました。面談の実施や決定は、関係する方が確認します。', 'These discussion points use information you are authorized to view. The people involved decide whether to meet and what to agree.',
        )}
      </div>
      {!guided && <OperationStatus t={t} state={edit ? 'editable' : 'readonly'}>
        {edit ? t('相談経路と確認できた結果を本人が記録します。', 'The employee records the chosen route and reviewed outcomes.')
          : t('この議題と記録は、閲覧できる範囲で確認できます。', 'Review the agenda and records available to this account.')}
      </OperationStatus>}
      <Feedback {...props} />
      {edit && (
        <section className="pb-panel">
          <h2>{t('話し合いの内容を確認する', 'Review the discussion')}</h2>
          <label>
            {t('どの方法で確認しますか？', 'How would you like to review the terms?')}
            <select
              data-testid="pb-meeting-state"
              value={form.state}
              onChange={(e) => set({ ...form, state: e.target.value as Meeting['state'] })}
            >
              {Object.entries(states).map(([k, v]) => (
                <option key={k} value={k}>
                  {t(...v)}
                </option>
              ))}
            </select>
          </label>
          <button data-testid="pb-discuss" onClick={fill}>
            {t('架空の協議例を下書きに入れる', 'Use a fictional discussion draft')}
          </button>
          {held && (
            <div className="pb-grid">
              <label>
                {t('面談日（模擬）', 'Meeting date · simulated')}
                <input type="date" value={form.date} onChange={(e) => set({ ...form, date: e.target.value })} />
              </label>
              <label>
                {t('面談時刻（模擬）', 'Meeting time · simulated')}
                <input type="time" value={form.time ?? ''} onChange={(e) => set({ ...form, time: e.target.value })} />
              </label>
              <label className="pb-check">
                <input
                  type="checkbox"
                  checked={form.attendees.length === 2}
                  onChange={(e) => set({ ...form, attendees: e.target.checked ? ['W', 'O'] : [] })}
                />
                {t('本人と調整担当の参加を確認', 'Confirm worker and coordinator attended')}
              </label>
            </div>
          )}
        </section>
      )}
      <section className="pb-panel" data-testid="pb-agenda" data-guide-agenda={p.stage}>
        {agenda(s, role).map(({ kind, wording, items }, i) => (
          <div className="pb-agenda-row" data-testid={'pb-agenda-' + kind} key={kind}>
            <h3 className="pb-agenda-heading">
              <span className="pb-no">0{i + 1}</span>
              <strong>{t(...agendaLabels[kind])}</strong>
            </h3>
            <div className="pb-agenda-body">
              <p>{wording}</p>
              {p.meeting?.results[kind] && <p>{t('面談で記録した結果', 'Recorded meeting outcome')} · {t(...results[p.meeting.results[kind]])}</p>}
              {items.length > 0 && (
                <ul className="pb-agenda-items">
                  {items.map((item) => (
                    <li key={item.id}>
                      <strong>{item.name}</strong>
                      <dl>
                        <dt>{t('現在の状態', 'Current status')}</dt><dd>{item.status}</dd>
                        <dt>{t('確認事項', 'Check')}</dt><dd>{item.check}</dd>
                        <dt>{t('調整を担当する方', 'Responsible contact')}</dt><dd>{item.owner}</dd>
                      </dl>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {edit && held && (
              <select
                aria-label={t(...agendaLabels[kind])}
                value={form.results[kind]}
                onChange={(e) => set({ ...form, results: { ...form.results, [kind]: e.target.value } })}
              >
                {Object.entries(results).map(([k, v]) => (
                  <option value={k} key={k}>
                    {t(...v)}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
        <SnapshotSource s={s} p={p} />
      </section>
      {edit ? (
        <section className="pb-panel">
          <p>
            {t(
              '本人と組織で確認する業務上の内容だけを記録します。',
              'Record only work-related terms for joint review.',
            )}
          </p>
          <label>
            {t('理由（必須）', 'Reason (required)')}
            <input
              value={form.reason}
              data-testid="pb-reason"
              onChange={(e) => set({ ...form, reason: e.target.value })}
            />
          </label>
          <label>
            {t('次の担当', 'Next owner')}
            <input value={form.next} onChange={(e) => set({ ...form, next: e.target.value })} />
          </label>
          {(held || form.state === 'not_held') && (
            <>
              <label>
                {t('変更点', 'Changes')}
                <input value={form.change} onChange={(e) => set({ ...form, change: e.target.value })} />
              </label>
              <label>
                {t('共通目的を見直す', 'Review shared purpose')}
                <textarea value={shared} onChange={(e) => purpose(e.target.value)} />
              </label>
              <OfferFields meeting s={s} offers={offers} change={setOffers} />
            </>
          )}
          <OperationButton t={t} reason={recordReason()}
            className="primary"
            data-testid="pb-record"
            disabled={after === s}
            onClick={() => {
              update(after);
              go('diff');
            }}
          >
            {t('話し合いで確認した内容を記録する', 'Record the discussion outcomes')} →
          </OperationButton>
        </section>
      ) : (
        !guided && (
          <p>
            {p.stage === 'pre'
              ? t('ご自身で選ぶ項目です。現在の立場では変更できません。', 'The employee makes this choice. It cannot be changed in this role.')
              : t('面談後の版を確認できます。', 'Review the revised version.')}
          </p>
        )
      )}
    </>
  );
}

function SnapshotText({ p, s }: { p: Snapshot; s: Case }) {
  const t = translation(s.lang);
  return (
    <div className="pb-panel">
      <span className="pb-tag">
        {p.stage === 'pre' ? t('面談前', 'Before') : t('経路選択後', 'After')}
      </span>
      <h3 className="pb-snapshot-purpose">{p.shared}</h3>
      {p.offers.map((o) => (
        <div key={o.id} className="pb-line">
          <h4 className="pb-reading-title">
            {requestName(s.template, o.id, s.lang)}{' '}
            · {t(...intent[o.intent])}
          </h4>
          <p>
            {o.action} · {o.owner} · {o.due} · {o.duration || '—'}
          </p>
          <p>
            {t('資源', 'Resources')} · {o.resource || t('未確認', 'Unconfirmed')}
          </p>
          <p>
            {t('延期・再配分', 'Deferred or reassigned')} · {o.reduce || '—'}
          </p>
          <p>
            {t('権限', 'Authority')} ·{' '}
            {o.authority === 'delegated'
              ? t('担当の範囲内', 'Delegated')
              : o.authority === 'external'
                ? t('別途決裁', 'Separate authorization')
                : t('未確認', 'Unconfirmed')}
          </p>
          <p>{o.alternative}</p>
        </div>
      ))}
      <SnapshotSource s={s} p={p} />
    </div>
  );
}
export function DiffView(props: Props) {
  const { s, role, guided, update, go } = props;
  const p = current(s)!,
    before = s.snapshots.find((v) => v.id === p.previous),
    m = p.meeting,
    gate = approval(s);
  const t = translation(s.lang),
    approved = gate?.status === 'approved';
  if (!before || !m) return null;
  const sideLabel = (side: Side) => side === 'W' ? t('本人', 'Employee') : t('職場の調整担当', 'Workplace coordinator');
  const signed = purposeSigned(s, role, p.revision);
  const voted = role === 'W' ? gate?.workerApproved : gate?.organizationApproved;
  function approvalReason() {
    if (voted) return t('この版の承認を記録しました。実施状況は別に確認します。', 'Approval is recorded for this version. Delivery will be reviewed separately.');
    if (!gate) return t('今回は相談を保留、または別の相談経路を選んでいます。計画を進める場合は新しい案で経路を確認してください。', 'The meeting was deferred or another contact was chosen. To proceed later, review the route in a new proposal.');
    if (!purposeSigned(s, 'W', p.revision) || !purposeSigned(s, 'O', p.revision))
      return t('必要な条件と関係者の確認がそろうと、この版を承認できます。', 'You can approve this version once the required terms and participant confirmations are in place.') + ' ' + t('まず、本人と職場の調整担当がこの版の目的を確認します。', 'First, the employee and the workplace coordinator each confirm the purpose of this version.');
    if (p.offers.some(o => o.authority === 'external') && !s.authority.includes(p.revision))
      return t('別途決裁の条件があります。決裁者がこの版の資源を確認してください。', 'The designated approver must confirm external resource terms for this revision.');
    return t('未解決の議題と各回答を見直してください。全依頼に引受け、担当、提供資源、再配分、期間、期限、権限の確定が必要です。', 'Review unresolved agenda items and replies. Confirm acceptance, owner, resources, deferred work, duration, valid due dates and authority for every request.');
  }
  return (
    <>
      <section className="pb-notice" data-testid="pb-change">
        <h2>{t('話し合いの前後で変わったこと', 'What changed after the discussion')}</h2>
        <p>
          {t(...meetings[m.state])} · {m.date}{' '}
          {m.time}
        </p>
        <p>
          {m.change}　{t('理由', 'Reason')} · {m.reason}
        </p>
        <p>
          {t('記録者', 'Recorded by')} · {sideLabel(m.by)}　{t('参加', 'Participants')} · {m.attendees.map(sideLabel).join(' + ') || '—'}　
          {t('次の担当', 'Next owner')} · {m.next || '—'}
        </p>
        {kinds
          .filter((k) => m.results[k] && m.results[k] !== 'resolved')
          .map((k) => (
            <p key={k}>
              {t(...agendaLabels[k])} · {t(...results[m.results[k]])}
            </p>
          ))}
      </section>
      <div className="pb-grid" data-testid="pb-diff">
        <SnapshotText p={before} s={s} />
        <SnapshotText p={p} s={s} />
      </div>
      <section className="pb-panel" data-testid="pb-approval"
        data-guide-external={gate && p.offers.some(o => o.authority === 'external') && !s.authority.includes(p.revision)
          ? role === 'W' && access(s, 'A', 'resource') ? 'granted' : 'pending'
          : undefined}
        data-guide-peer={gate && (!purposeSigned(s, role === 'W' ? 'O' : 'W', p.revision) ||
          (voted && gate.status === 'ready_for_approval')) ? 'pending' : undefined}
        data-state={gate?.status ?? 'hold'}>
        <h2>
          {approved
            ? t('同一版を双方承認', 'Both approved the same revision')
            : t('新しい版を人が確認', 'Human review of the new version')}
        </h2>
        {gate?.status === 'ready_for_approval' && <p>{t('関係する方の確認を待っています。', 'Waiting for the relevant participants to confirm.')}</p>}
        <p>{t('承認後に、支援が実際に提供されたかを振り返ります。', 'After approval, the participants review which support was actually provided.')}</p>
        {(['W', 'O'] as const).map((r) => (
          <p key={r}>
            {r === 'W' ? t('本人', 'Employee') : t('職場', 'Workplace')} ·{' '}
            {purposeSigned(s, r, p.revision) ? t('目的確認済み', 'Aim confirmed') : t('目的確認待ち', 'Aim pending')} ·{' '}
            {(r === 'W' ? gate?.workerApproved : gate?.organizationApproved)
              ? t('計画承認済み', 'Plan approved')
              : t('計画未承認', 'Plan pending')}
          </p>
        ))}
        {!guided && (
          <div className="pb-actions">
            <OperationButton t={t} reason={t('この版についてすでに確認しています。', 'You have already confirmed this version.')} confirmed={signed}
              data-testid="pb-purpose"
              disabled={signed}
              onClick={() => update(confirm(s, role, 'purpose', p.revision))}
            >
              {t('この版の目的を確認する', 'Confirm the purpose of this version')}
            </OperationButton>
            <OperationButton t={t} reason={approvalReason()} confirmed={Boolean(voted)}
              data-testid="pb-approve"
              disabled={voted || gate?.status !== 'ready_for_approval'}
              onClick={() => update(confirm(s, role, 'plan', p.revision))}
            >
              {t('この版の計画を承認する', 'Approve this plan version')}
            </OperationButton>
            <button onClick={() => go('circle')}>{t('更新したサークル', 'Updated circle')}</button>
            {approved && (
              <button className="primary" onClick={() => go('plan')}>
                {t('実行と振り返りへ', 'Open follow-up')} →
              </button>
            )}
          </div>
        )}
        {!approved && (
          <p className="pb-muted">
            {t(
              '双方の目的確認、担当・資源・権限、未解決事項を確認します。必要なら調整担当が回答を更新し、再協議できます。',
              'Check both confirmations, ownership, resources, authority and open items. The coordinator can revise the offer for another discussion.',
            )}
          </p>
        )}
      </section>
      <Feedback {...props} />
    </>
  );
}
