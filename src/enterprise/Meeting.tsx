import { authority } from './choices';
import { useState } from 'react';
import { keywords } from '../circle/keywords';
import { scenario } from './scenarios';
import { NumberedCircle } from '../circle/CircleDiagram';
import type { Pair } from '../circle/circleReading';
import { translation, type Copy } from '../circle/text';
import {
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

const categories: Record<AgendaKind, Copy> = {
  alignment: ['一致点', 'Common ground'],
  difference: ['相違点', 'Differences'],
  unknown: ['未確認の条件', 'Unknowns'],
  authority: ['決裁権限', 'Authority'],
  resource: ['資源不足', 'Missing resources'],
  next: ['次の判断', 'Next decision'],
};
const results: Record<Outcome, Copy> = {
  resolved: ['解決', 'Resolved'],
  different: ['相違が続く', 'Still different'],
  pending: ['保留', 'Open'],
};
const states: Record<Meeting['state'], Copy> = {
  held: ['人同士の面談を模擬記録', 'Simulate a human meeting'],
  deferred: ['保留', 'Defer'],
  other: ['別の担当・経路を希望', 'Seek a different contact'],
  not_held: ['今回は開催せず文面で確認', 'Review in writing without a meeting'],
};
const kinds = Object.keys(categories) as AgendaKind[];
function purposeSigned(s: Case, role: Side, v: number) {
  return s.signoffs.some((x) => x.role === role && x.revision === v);
}

export function CircleView({ s, role, go, guided }: Props) {
  const p = current(s);
  if (!p) return null;
  const t = translation(s.lang),
    own = context(s, role);
  const sharedPurpose = purposeSigned(s, 'W', p.revision) && purposeSigned(s, 'O', p.revision);
  const approved = approval(s)?.status === 'approved';
  const missing = t('未確認', 'Unconfirmed');
  const requestTitle = (id: string) =>
    scenario(s.template, s.lang).item.requests.find((r) => r.id === id)?.subject[s.lang] ??
    t('業務の調整', 'Work adjustment');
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
      t('現状', 'Situation'),
      worker ? personal : t('調整依頼', 'Request'),
      worker ? own!.current : p.fields.request!,
      t('職場の状況', 'Work context'),
      worker ? t('回答あり', 'Reply available') : t('職場の現状', 'Own context'),
      worker ? p.organization : own!.current,
    ],
    [
      'HOW',
      t('課題', 'Obstacle'),
      worker ? obstacle : t('依頼の範囲', 'Request scope'),
      worker ? own!.issue : p.fields.request!,
      t('資源', 'Resources'),
      conditions.length ? missing : t('条件を記載', 'Terms recorded'),
      offerText.join('\n'),
    ],
    [
      'WHY',
      t('本人の目的', 'Personal aim'),
      s1,
      worker ? own!.desired : s1,
      t('支援目的', 'Support aim'),
      support,
      p.organization,
    ],
    [
      'HOW',
      t('検討する方法', 'Method'),
      p.fields.method ? words.method : t('依頼の範囲', 'Request scope'),
      p.fields.method ?? p.fields.request!,
      t('業務の見直し', 'Work changes'),
      t('業務量と代替担当', 'Workload and cover'),
      p.offers.map((o) => o.reduce || missing).join('\n'),
    ],
    [
      'WHAT',
      t('本人の選択', 'Worker choice'),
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
      <NumberedCircle
        lang={s.lang}
        version={'v' + p.revision}
        initialSide={role === 'O' ? 'organization' : 'worker'}
        view={{
          pairs,
          sharedPurpose,
          shortPurpose: p.shared,
          purposeStatus: sharedPurpose ? t('双方が確認', 'Confirmed by both') : t('共通目的案', 'Shared proposal'),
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
      <p className="pb-meta">
        {p.id} · v{p.revision} · {p.purposeRefs.join(' / ')} · SHA-256 {p.hash.slice(0, 12)}
      </p>
      {!guided && (
        <button className="primary" onClick={() => go(pre ? 'agenda' : 'diff')}>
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
  return (
    <>
      <div className="pb-notice">
        {t(
          '許可された調整情報から作った議題案です。開催と決定は人が確認します。',
          'Agenda based on authorized adjustments. People confirm whether a meeting occurs and what is decided.',
        )}
      </div>
      <Feedback {...props} />
      {edit && (
        <section className="pb-panel">
          <label>
            {t('本人が選ぶ相談経路', 'Worker’s preferred route')}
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
      <section className="pb-panel" data-testid="pb-agenda">
        {agenda(s, role).map(({ kind, wording, source }, i) => (
          <div className="pb-agenda-row" key={kind}>
            <span className="pb-no">0{i + 1}</span>
            <div>
              <strong>{t(...categories[kind])}</strong>
              <p>{wording}</p>
              <small>{source}</small>
            </div>
            {edit && held && (
              <select
                aria-label={t(...categories[kind])}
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
          <button
            className="primary"
            data-testid="pb-record"
            disabled={after === s}
            onClick={() => {
              update(after);
              go('diff');
            }}
          >
            {t('選んだ経路と結果を記録', 'Record route and outcome')} →
          </button>
        </section>
      ) : (
        !guided && (
          <p>
            {p.stage === 'pre'
              ? t('本人が面談の希望を選び、記録します。', 'The worker selects and records the meeting route.')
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
        {p.stage === 'pre' ? t('面談前', 'Before') : t('経路選択後', 'After')} · v{p.revision}
      </span>
      <h3>{p.shared}</h3>
      {p.offers.map((o) => (
        <div key={o.id} className="pb-line">
          <strong>
            {scenario(s.template, s.lang).item.requests.find((r) => r.id === o.id)?.subject[s.lang] ??
              t('業務の調整', 'Work adjustment')}{' '}
            · {t(...intent[o.intent])}
          </strong>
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
      <small>
        {p.id} · SHA-256 {p.hash.slice(0, 12)}
      </small>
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
  const signed = purposeSigned(s, role, p.revision);
  const voted = role === 'W' ? gate?.workerApproved : gate?.organizationApproved;
  return (
    <>
      <section className="pb-notice" data-testid="pb-change">
        <h2>
          {m.state === 'held' ? t('模擬面談を記録', 'Simulated meeting recorded') : t(...states[m.state])} · {m.date}{' '}
          {m.time}
        </h2>
        <p>
          {m.change}　{t('理由', 'Reason')} · {m.reason}
        </p>
        <p>
          {t('記録者', 'Recorded by')} · {m.by}　{t('参加', 'Participants')} · {m.attendees.join(' + ') || '—'}　
          {t('次の担当', 'Next owner')} · {m.next || '—'}
        </p>
        {kinds
          .filter((k) => m.results[k] && m.results[k] !== 'resolved')
          .map((k) => (
            <p key={k}>
              {t(...categories[k])} · {t(...results[m.results[k]])}
            </p>
          ))}
      </section>
      <div className="pb-grid" data-testid="pb-diff">
        <SnapshotText p={before} s={s} />
        <SnapshotText p={p} s={s} />
      </div>
      <section className="pb-panel" data-testid="pb-approval" data-state={gate?.status ?? 'hold'}>
        <h2>
          {approved
            ? t('同一版を双方承認', 'Both approved the same revision')
            : t('新しい版を人が確認', 'Human review of the new version')}{' '}
          · v{p.revision}
        </h2>
        <p>{t('承認しても提供の完了にはなりません。', 'Approval does not establish delivery.')}</p>
        {(['W', 'O'] as const).map((r) => (
          <p key={r}>
            {r === 'W' ? t('本人', 'Worker') : t('職場', 'Workplace')} ·{' '}
            {purposeSigned(s, r, p.revision) ? t('目的確認済み', 'Aim confirmed') : t('目的確認待ち', 'Aim pending')} ·{' '}
            {(r === 'W' ? gate?.workerApproved : gate?.organizationApproved)
              ? t('計画承認済み', 'Plan approved')
              : t('計画未承認', 'Plan pending')}
          </p>
        ))}
        {!guided && (
          <div className="pb-actions">
            <button
              data-testid="pb-purpose"
              disabled={signed}
              onClick={() => update(confirm(s, role, 'purpose', p.revision))}
            >
              {t('この目的を確認', 'Confirm this aim')}
            </button>
            <button
              data-testid="pb-approve"
              disabled={voted || gate?.status !== 'ready_for_approval'}
              onClick={() => update(confirm(s, role, 'plan', p.revision))}
            >
              {t('この版を承認', 'Approve this revision')}
            </button>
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
