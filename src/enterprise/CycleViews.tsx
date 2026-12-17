import { OperationButton, OperationStatus } from './OperationState';
import { useLayoutEffect, useRef, useState } from 'react';
import { validDate } from '../domain/foothold';
import { translation, type Copy } from '../circle/text';
import {
  adjustments, approved, approveCycle, canObserve, compareVisible, dayNumber, decisions, deliveries, describe, editable, owners,
  periodLabel, goalLabel, isOpen, levels, observationNotes, participating, percentage, projectObservation, proposalNote, propose,
  recordD30, recordWellbeing, reentry, revise, selectTrack, shareObservation, statusLabel,
  summary, supply, supplyPending, track, validInput, observe,
  type Checkpoint, type Cycle, type Decision, type Delivery, type Goal, type GoalKey, type Input,
  onTimeD30, type Side, type Spec, type Status, type Timeline, type Unit, type Wellbeing,
} from './cycles';
import { trendActivity, trendPeriods } from './trend';
import { TrendView } from './TrendView';
import './cycles.css';

interface Props {
  value: Timeline;
  onChange: (value: Timeline) => void;
  role: Side;
  lang: 'ja' | 'en';
  view: 'plan' | 'rate' | 'reframe' | 'timeline';
  guided: boolean;
  cycle: number;
  onCycle: (n: number) => void;
  onNavigate?: (view: 'rate' | 'reframe' | 'timeline' | 'plan', n: number) => void;
  privateOnly: boolean;
}
type Editing = Props & { c: Cycle; };
type Label = ReturnType<typeof translation>;

const names: Record<Side, Copy> = { W: ["本人", "Employee"], O: ['職場', 'Workplace'] };
const measures: Record<Unit, Copy> = {
  count: ['回数', 'Count'], minutes: ['時間（分）', 'Minutes'], ordinal: ['段階', 'Defined stage'],
};
const tracks: Record<ReturnType<typeof track>, Copy> = {
  none: ["今回は振り返りに参加しない", "No follow-up this time"], learning: ['実行のみ', 'Actions only'],
  wellbeing: ['本人の実感のみ', 'Personal wellbeing only'], both: ['実行と本人の実感', 'Actions and wellbeing'],
};
function options<T extends string>(labels: Record<T, Copy>, t: Label) {
  return (Object.keys(labels) as T[]).map(k => <option key={k} value={k}>{t(labels[k][0], labels[k][1])}</option>);
}
function measure(g: Spec, t: Label) {
  return g.unit === 'ordinal' ? t(...levels[g.target]) : g.target + (g.unit === 'minutes' ? t('分', ' min') : t('回', ' times'));
}
function owner(g: Spec, t: Label) { return t(...owners[g.owner]); }

function Track({ value, role, lang, onChange, guided }: Props) {
  const t = translation(lang);
  if (role !== 'W') return null;
  return <section className="pb-panel">
    <h3>{t("振り返りに参加するか選ぶ", "Choose whether to take part in follow-up")}</h3>
    {!guided && <OperationStatus t={t} state="editable" />}
    <label>{t('記録する内容（任意）', 'Optional records')}
      <select data-testid="pb-track" disabled={guided} value={value.followup.length ? track(value) : ''}
        onChange={e => onChange(selectTrack(value, role, e.target.value as ReturnType<typeof track>))}>
        <option value="" disabled>{t('選択してください', 'Choose a track')}</option>
        {options(tracks, t)}
      </select>
    </label>
    <p className="pb-muted">{t('選択は後で変更できます。不参加でも健康支援や専門職への相談は続きます。',
      'You may change this choice. Health support and professional consultation remain available.')}</p>
  </section>;
}

function GoalEditor({ value, role, lang, onChange, c, g }: { g: Goal; } & Editing) {
  const t = translation(lang);
  const [spec, set] = useState<Spec>({ key: g.key, target: g.target, unit: g.unit, owner: g.owner, definition: g.definition });
  const valid = Number.isSafeInteger(spec.target) && spec.target > 0;
  return <details className="pb-edit">
    <summary>{t('この目標の条件を変更', 'Edit goal terms')}</summary>
    <label>{t('担当', 'Owner')}
      <select value={spec.owner} onChange={e => set({ ...spec, owner: e.target.value as Spec['owner'] })}>
        {(Object.keys(owners) as Spec['owner'][]).filter(k => role === 'W' ? k === 'worker' : k !== 'worker')
          .map(k => <option key={k} value={k}>{t(...owners[k])}</option>)}
      </select>
    </label>
    <label>{t('単位', 'Measurement')}
      <select value={spec.unit} onChange={e => set({ ...spec, unit: e.target.value as Unit, target: e.target.value === 'ordinal' ? levels.length - 1 : g.target })}>{options(measures, t)}</select>
    </label>
    {spec.unit === 'ordinal' ? <p>{levels.map(pair => t(...pair)).join(' → ')}</p> : <label>{t('目標値（1以上）', 'Target (at least 1)')}
      <input type="number" min="1" step="1" data-testid={'pb-target-' + g.key} value={spec.target || ''}
        onChange={e => set({ ...spec, target: Number(e.target.value) })} /></label>}
    <label>{t('双方で確認する測定条件。架空の業務情報のみ。', 'Shared measurement rule. Fictional work details only.')}
      <textarea maxLength={160} value={spec.definition} onChange={e => set({ ...spec, definition: e.target.value })} />
    </label>
    <OperationButton t={t} reason={t("目標値は1以上の整数で入力してください。", "Enter a whole-number target of at least 1.")} type="button" disabled={!valid} onClick={() => onChange(revise(value, c.number, role, c.revision, c.end, spec))}>
      {t('条件を更新して再承認へ', 'Revise and request approval again')}</OperationButton>
  </details>;
}

function Plan(p: Editing) {
  const { value, c, role, lang, onChange, guided } = p;
  const t = translation(lang);
  const [end, setEnd] = useState(c.end);
  const canEdit = editable(value, c) && !guided;
  const actors: Side[] = value.privateOnly ? ['W'] : ['W', 'O'];
  return <>
    {c.adjustment && <p className="pb-notice">{t('この版の条件案', 'Terms for this revision')} · {t(...adjustments[c.adjustment])}</p>}
    <div className="pb-grid">
      {actors.map(side => <section key={side} className="pb-panel">
        <p className="pb-tag">{side === 'O' ? t("職場が整える条件", "Workplace support commitments") : role === 'W' ? t("ご自身が取り組むこと", "Your actions") : t('本人の取り組み', 'Employee actions')}</p>
        {!guided && <OperationStatus t={t} state={side === role && canEdit ? 'editable' : 'readonly'}>
          {side !== role ? t('この側の目標は、その担当者が変更します。', 'These goals can be changed by their owner.')
            : !canEdit && t("この期間は確認済みです。変更する場合は、次の条件の見直しから進めます。", "This period has been recorded. Use the next-plan review to make changes.")}
        </OperationStatus>}
        {c.goals.filter(g => g.side === side).map(g => <div key={g.id} className="pb-plan-goal">
          <h3 className="pb-reading-title">{goalLabel(value.template, g.key, lang)}</h3>
          <strong>{measure(g, t)}</strong> · {owner(g, t)} · {c.end}
          {g.dependencies.length > 0 && <p className="pb-muted">{t('必要な条件', 'Depends on')} · {g.dependencies.map(id =>
            goalLabel(value.template, c.goals.find(x => x.id === id)!.key, lang)).join(' / ')}</p>}
          <p>{g.definition || (g.key === 'trial' && value.template === 'UC-013'
            ? t('中断を含む教材の試行を本人が記録。職場による観測は別に記録。', 'Worker records attempts including interruptions. Workplace observations are separate.')
            : t('対象期間の実施を、それぞれが確認できた範囲で記録。', 'Each person records only what they could observe in this period.'))}</p>
          {canEdit && role === side && <GoalEditor {...p} g={g} />}
        </div>)}
      </section>)}
    </div>
    <section className="pb-panel">
      <h3>{t("取り組みと支援の計画を確認する", "Review the actions and support plan")}</h3>
      {canEdit && <details>
        <summary>{t('見直し日を変更', 'Change the review date')}</summary>
        <label>{t('次回見直し', 'Next review')}
          <input type="date" value={end} onChange={e => setEnd(e.target.value)} min={c.start} max="2099-12-31" />
        </label>
        <OperationButton t={t} reason={t("現在の予定と異なる日付を選んでください。開始日より後、2099年12月31日までが指定できます。", "Choose a different review date after the start date, on or before December 31, 2099.")} type="button" disabled={end <= c.start || end === c.end || end > '2099-12-31'}
          onClick={() => onChange(revise(value, c.number, role, c.revision, end))}>
          {t('後続の周期も移動して再承認へ', 'Shift the following periods and request approval again')}</OperationButton>
      </details>}
      <p>{actors.map(side => t(...names[side]) + ' · ' + (c.approvals.some(a => a.actor === side && a.revision === c.revision)
        ? t('承認済み', 'Approved') : t('未承認', 'Pending'))).join('　 /　 ')}</p>
      {canEdit && <OperationButton t={t} reason={t("この役割は現行の計画を承認済みです。条件を変更した場合は新しい版を承認します。", "This account has approved the current plan. A revision to the terms requires fresh approval.")} confirmed={true} data-testid="pb-cycle-approve" className="primary" type="button"
        disabled={c.approvals.some(a => a.actor === role && a.revision === c.revision)}
        onClick={() => onChange(approveCycle(value, c.number, role, c.revision))}>
        {t(...names[role])} · {t("この版の計画を承認する", "Approve this plan version")}</OperationButton>}
      <p className="pb-muted">{t('承認後も実施と資源の提供を別々に確認します。', 'Check actual activity and resource delivery separately after approval.')}</p>
      {value.history.filter(old => old.number === c.number).map(old => <details key={old.revision}>
        <summary>{t('旧版', 'Previous plan')} · {old.end}</summary>
        <p>{t('計画版', 'Plan version')} · v{old.revision}</p>
        {old.goals.map(g => <p key={g.id}>{goalLabel(value.template, g.key, lang)} · {measure(g, t)} · {owner(g, t)} · {g.definition}</p>)}
      </details>)}
    </section>
  </>;
}

function DeliveryControl({ value, c, role, lang, onChange, guided, g }: Editing & { g: Goal; }) {
  const t = translation(lang);
  if (g.side !== 'O') return null;
  const last = g.supply.at(-1);
  return <section className="pb-notice">
    <strong>{t('資源提供の記録', 'Resource log')} · {last ? t(...deliveries[last.stage]) : t('未確認', 'Unconfirmed')}</strong>
    <p>{t('職場による記録です。双方の報告や第三者の検証とは区別します。',
      'A workplace entry, separate from both accounts and independent verification.')}</p>
    {role === 'O' && !guided && canObserve(value, c) && <div className="pb-actions">
      {(Object.keys(deliveries) as Delivery[]).map(k => <button key={k} type="button" data-testid={'pb-supply-' + k}
        aria-pressed={last?.stage === k} onClick={() => onChange(supply(value, c.number, role, g.key, k))}>{t(...deliveries[k])}</button>)}
    </div>}
  </section>;
}

function RatingForm({ value, c, role, lang, onChange, g, onSaved }: Editing & { g: Goal; onSaved: () => void; }) {
  const t = translation(lang);
  const current = g.observations[role].at(-1);
  const [state, setState] = useState<Status | ''>(current?.state ?? '');
  const [amount, setAmount] = useState(current?.actual?.toString() ?? '');
  const [notes, setNotes] = useState({
    observedAt: current?.observedAt ?? c.end, evidence: current?.evidence ?? '',
    achieved: current?.achieved ?? '', obstacle: current?.obstacle ?? '',
  });
  const supportsActual = ['reported', 'partial', 'not_provided'].includes(state);
  const actual = supportsActual && amount !== '' ? Number(amount) : null;
  const candidate: Input = { ...notes, state: state || 'unobserved', actual };
  const valid = Boolean(state) && validInput(g, candidate);
  const rate = percentage(actual, g.target, g.unit);
  const unit = t(...measures[g.unit]);
  const unchanged = current && current.actual === actual && current.state === state &&
    (Object.keys(notes) as (keyof typeof notes)[]).every(k => notes[k] === current[k]);
  return <div className="pb-rate-form">
    <label>{t('今回の状態', 'Observation status')}
      <select data-testid="pb-rating-state" value={state}
        onChange={e => { setState(e.target.value as Status | ''); setAmount(''); }}>
        <option value="">{t("まだ記録していません", "Not entered")}</option>
        {(Object.keys(statusLabel) as Status[]).filter(k => g.side === 'O' || !['partial', 'not_provided'].includes(k))
          .map(k => <option key={k} value={k}>{t(...statusLabel[k])}</option>)}
      </select>
    </label>
    {supportsActual && (g.unit === 'ordinal' ? <label>{t('観測した段階', 'Observed stage')}
      <select data-testid="pb-stage" value={amount} onChange={e => setAmount(e.target.value)}>
        <option value="">{t("まだ記録していません", "Not entered")}</option>
        {levels.map((pair, i) => <option key={i} value={i}>{t(...pair)}</option>)}
      </select></label> : <>
      <label>{t("実際に確認した数", "Number you observed")} · {unit}
        <input type="range" data-testid="pb-range" min={0} max={Math.max(g.target, Number.isSafeInteger(actual) ? actual! : 0)} step={1} value={Number.isSafeInteger(actual) ? Math.max(0, actual!) : 0}
          aria-valuetext={actual === null ? t("まだ記録していません", "Not entered") : String(actual) + ' ' + unit}
          onChange={e => setAmount(e.target.value)} />
      </label>
      <div className="pb-scale"><span>0</span><span>{Math.max(g.target, Number.isSafeInteger(actual) ? actual! : 0)} · {t(...measures[g.unit])}</span></div>
      <label>{t('実数を直接入力（目標超過も可）', 'Enter the actual value, including above target')}
        <input type="number" data-testid="pb-actual" step="1" inputMode="numeric" min="0" placeholder={t("まだ記録していません", "Not entered")}
          value={amount} onChange={e => setAmount(e.target.value)} /></label>
      <output aria-live="polite">{rate === null ? t('未入力・0以上の整数を指定', 'Enter a whole number from zero') :
        actual + '/' + measure(g, t) + ' · ' + rate + '%'}</output>
    </>)}
    <label>{t('観測日', 'Date observed')}
      <input type="date" value={notes.observedAt} onChange={e => setNotes({ ...notes, observedAt: e.target.value })} /></label>
    <p className="pb-muted">{t('以下は自分用の任意メモ。架空の内容のみ。数値の共有に含みません。',
      'Optional private notes. Fictional entries only. Excluded from shared values.')}</p>
    {(['achieved', 'obstacle', 'evidence'] as const).map(k => <label key={k}>
      {k === 'achieved' ? t("今回、取り組めたこと", "What was possible this time") : k === 'obstacle' ? t("取り組みに影響した条件・障壁", "Conditions or barriers that affected the activity") : t("どのように確認したか（任意）", "How you observed it (optional)")}
      <textarea data-testid={'pb-' + k} rows={2} maxLength={240} value={notes[k]} onChange={e => setNotes({ ...notes, [k]: e.target.value })} />
    </label>)}
    <OperationButton t={t} reason={unchanged ? t('同じ内容を記録済みです。訂正する場合は観測内容を変更してください。', 'These values are already recorded. Change an observation field to submit a correction.')
      : !state ? t('今回の観測状態を選んでください。', 'Select an observation status.')
      : !validDate(notes.observedAt) ? t('実際に観測した日付を有効な年月日で入力してください。', 'Enter a valid date for the observation.')
      : state === 'not_provided' ? t('未提供では実績を空欄または0にしてください。', 'For not provided, leave the actual blank or enter zero.')
      : g.unit === 'ordinal' ? t('観測した段階を選んでください。', 'Select the observed stage.')
      : t("0以上の整数で実施数を記録してください。確認できない場合は「実施状況は未確認です」を選べます。", "Enter a whole number of 0 or more. If you could not observe the activity, choose “Not observed”.")} confirmed={Boolean(unchanged)} type="button" data-testid="pb-rating-confirm" className="primary" disabled={!valid || unchanged}
      onClick={() => { onSaved(); onChange(observe(value, c.number, role, g.key, c.revision, candidate)); }}>
      {current ? t("記録を訂正する（以前の共有は解除）", "Correct my record and withdraw its previous sharing") : t("ご自身の観測を記録する", "Save my observation")}</OperationButton>
  </div>;
}

function Rating(p: Editing) {
  const { value, c, role, lang, onChange, guided } = p;
  const t = translation(lang);
  const [goal, setGoal] = useState<GoalKey>(role === 'O' && !(guided && c.number === 6) ? 'slot' : 'trial');
  const saved = useRef<HTMLParagraphElement>(null);
  const notify = useRef(false);
  const g = c.goals.find(x => x.key === goal) ?? c.goals[0];
  const own = g.observations[role].at(-1);
  const recipient = role === 'W' ? 'O' : 'W';
  useLayoutEffect(() => {
    if (notify.current) { saved.current?.focus({ preventScroll: true }); notify.current = false; }
  }, [own?.id]);
  const shared = projectObservation(value, c.number, g.key, role, recipient);
  const active = participating(value);
  const shown = projectObservation(value, c.number, g.key, role, role);
  const counterpart = projectObservation(value, c.number, g.key, recipient, role);
  const comparison = compareVisible(shown, counterpart, 'pair');
  return <section className="pb-panel">
    <div className="pb-goal-tabs" role="group" aria-label={t('観測対象', 'Select the goal')}>
      {c.goals.map((x, i) => <button key={x.id} type="button" data-testid={'pb-goal-' + x.key} aria-pressed={x === g} onClick={() => setGoal(x.key)}>
        <small>0{i + 1} · {t(...names[x.side])}</small>{goalLabel(value.template, x.key, lang)}
      </button>)}
    </div>
    <h3>{goalLabel(value.template, g.key, lang)}</h3>
    {!guided && <OperationStatus t={t} state={active && (canObserve(value, c) || own) ? 'editable' : 'readonly'}>
      {active && (canObserve(value, c) || own) ? t('自分が確認できた観測を入力・訂正できます。', 'Enter or correct your own observation.')
        : t('この周期では既存の観測を閲覧できます。', 'You can review existing observations in this period.')}
    </OperationStatus>}
    <p>{t('担当', 'Owner')} · {owner(g, t)}　{t("この期間の合意目標", "Agreed target for this period")} · {measure(g, t)}　{c.start} – {c.end}</p>
    {g.definition && <p>{g.definition}</p>}
    <DeliveryControl {...p} g={g} />
    <h3>{role === g.side ? (role === 'W' ? t("ご自身の実施報告", "Your activity report") : t("職場の提供報告", "Workplace provision report")) : role === 'W' ? t('本人から見た支援の状況', 'Your observation of workplace support') : t('職場から見た実施状況', 'Your observation of employee activity')}</h3>
    {own && <p ref={saved} tabIndex={-1} role="status">{t('記録済み', 'Saved')}　<strong>{describe(shown, lang)}</strong> · {own.observedAt}</p>}
    {counterpart && <div className="pb-notice" data-testid="pb-counterpart">
      <strong>{t(...names[recipient])} · {t('共有された観測', 'Shared observation')} · {describe(counterpart, lang)}</strong>
      {comparison.kind === 'comparable' && comparison.difference !== 0 && <p>{t("双方の報告に違いがあります。次の調整で、どのような状況だったか確認できます。", "The two reports differ. Use the next discussion to review the circumstances.")}</p>}
    </div>}
    {guided && shown && shown.actual !== null && g.unit !== 'ordinal' && <div className="pb-rate-form">
      <label>{t("実際に確認した数", "Number you observed")} · {t(...measures[g.unit])}
        <input type="range" data-testid="pb-range" disabled min={0} max={Math.max(g.target, shown.actual)} step={1} value={shown.actual} aria-valuetext={describe(shown, lang)} />
      </label>
      <div className="pb-scale"><span>0</span><span>{Math.max(g.target, Number.isSafeInteger(shown.actual) ? shown.actual! : 0)} · {t(...measures[g.unit])}</span></div>
    </div>}
    {own && !value.privateOnly && <div className="pb-notice">
      <p>{t('共有先', 'Recipient')} · {t(...names[recipient])}　{t('条件の振り返り用に、この観測の状態・実数・単位・期間のみ。', 'Status, value, unit and period of this entry for condition review only.')}</p>
      {guided || (!active && !shared) ? <p>{shared ? t('共有済み', 'Shared') : t('非共有', 'Private')}</p> :
        <button data-testid="pb-share-rating" type="button" aria-pressed={Boolean(shared)}
          onClick={() => onChange(shareObservation(value, c.number, role, g.key, own.id, !shared))}>
          {shared ? t('共有を撤回', 'Withdraw sharing') : t('この観測のみ共有', 'Share this observation')}</button>}
    </div>}
    {!guided && active && (canObserve(value, c) || own) && <RatingForm key={g.id + '-' + own?.id} {...p} g={g} onSaved={() => { notify.current = true; }} />}
    {!own && (guided || !canObserve(value, c)) && <p>{t("まだ記録していません", "Not entered")}</p>}
    {g.observations[role].length > 0 && <details>
      <summary>{t('自分の観測と訂正履歴', 'My observations and corrections')}</summary>
      {g.observations[role].map((entry, i) => <div key={entry.id}>
        <strong>{i + 1} · {entry.observedAt} · {entry.actual === null ? t(...statusLabel[entry.state]) :
          g.unit === 'ordinal' ? t(...levels[entry.actual]) : entry.actual + ' / ' + measure(g, t)}</strong>
        <p>{t("記録した日時", "Recorded at")} · {entry.recordedAt}</p>
        {observationNotes(c, entry, lang).map((text, j) => <p key={j}>{text}</p>)}
      </div>)}
    </details>}
  </section>;
}

function Results({ value, c, role, lang }: Editing) {
  const t = translation(lang);
  const sides: Side[] = value.privateOnly ? ['W'] : ['W', 'O'];
  const note = summary(value, c, lang);
  return <div className="pb-results" data-testid={'pb-results-' + c.number}>
    {note && <p className="pb-notice">{t('確認済みの共有要約', 'Confirmed shared summary')} · {note}</p>}
    {c.goals.map(g => {
      const results = sides.map(side => projectObservation(value, c.number, g.key, side, role));
      const comparison = compareVisible(results[0], results[1] ?? null, 'pair');
      const previous = projectObservation(value, c.number - 1, g.key, role, role);
      const prior = compareVisible(previous, projectObservation(value, c.number, g.key, role, role), 'sequence');
      return <div key={g.id} className="pb-result-row">
        <div><strong>{goalLabel(value.template, g.key, lang)}</strong>
          <small>{owner(g, t)} · {measure(g, t)}</small></div>
        {sides.map((side, i) => <div key={side}>
          <small>{t(...names[side])} · {side === g.side ? t('自己報告', 'Self-report') : t('観測', 'Observation')}</small>
          <strong>{describe(results[i], lang)}</strong></div>)}
        {comparison.kind === 'comparable' && comparison.difference !== 0 &&
          <p className="pb-gap">{t('両者の報告が異なります。差', 'Accounts differ. Gap')} · {Math.abs(comparison.difference)} {t(...measures[g.unit])}</p>}
        {prior.kind === 'changed' && <small className="pb-changed">
          {t('前回から版・文脈・条件のいずれかが変更。前回の自分の記録', 'Revision, context or measure changed. My previous entry')} · {describe(previous, lang)}
        </small>}
        {prior.kind === 'comparable' && <small className="pb-changed">{t('自分の前回比', 'Change in my entry')} · {prior.difference}</small>}
      </div>;
    })}
    <small>{t('— は表示できる記録なし。別々の報告を平均せず、効果や能力は判定しません。',
      'A dash means no visible entry. Accounts stay separate. No effect or ability is inferred.')}</small>
  </div>;
}

function Reframe(p: Editing) {
  const { value, c, role, lang, onChange, onCycle, guided } = p;
  const t = translation(lang);
  const [decision, pick] = useState<Decision | ''>('');
  const [reason, setReason] = useState('');
  const [changes, setChanges] = useState('');
  const [terms, setTerms] = useState<keyof typeof adjustments>('same');
  const last = c.decisions.at(-1);
  const canChoose = role === 'W' && !guided && (!last || last.decision === 'hold');
  const next = value.cycles[c.number];
  const records = c.goals.flatMap(g => g.observations[role].slice(-1));
  const barrier = records.some(r => ['not_provided', 'no_opportunity', 'partial'].includes(r.state) || r.obstacle);
  const proposal = reentry(value.template)
    ? t('認められた範囲を維持または縮小し、変更は専門職と権限者に相談する。',
      'Maintain or reduce the approved scope. Review changes with a specialist and the authorized person.')
    : value.privateOnly ? t('今の範囲で続けるか、次回まで保留する。', 'Continue within the current scope or pause.')
      : barrier || supplyPending(c)
        ? t('実施回数は増やさず、代替担当と延期できる仕事を再確認する。', 'Keep the target and recheck cover and work that can be deferred.')
        : t('目標を維持し、次に必要な支援を確認する。', 'Keep the target and check the support needed next.');
  return <section className="pb-panel">
    <h3>{t("次の条件を考える", "Consider the next arrangement")}</h3>
    {role === 'W' && last && <div className="pb-notice" role="status">
      <strong>{t(...decisions[last.decision])}</strong> · {proposalNote(c, lang)}
      {last.changes && <p>{last.changes}</p>}
    </div>}
    <Results {...p} />
    {!guided && p.onNavigate && approved(value, c) &&
      <button type="button" data-testid="pb-reframe-trend" onClick={() => p.onNavigate?.('timeline', c.number)}>
        {t('この周期をグラフと行動履歴で確認', 'View this period in the chart and history')} →
      </button>}
    {!guided && <OperationStatus t={t} state={canChoose ? 'editable' : role === 'W' && last ? 'confirmed' : 'readonly'} />}
    {role === 'O' && <p className="pb-muted">{t('次の選択は本人が行います。新しい条件は計画画面で再確認します。',
      'The worker chooses what comes next. Review new terms on the plan screen.')}</p>}
    {next && isOpen(value, next) && !guided && <button type="button" data-testid="pb-next-cycle"
      onClick={() => onCycle(next.number)}>{t('次の周期を確認', 'Review next cycle')} →</button>}
    {canChoose && <>
      {records.map(r => (r.achieved || r.obstacle) && <div key={r.id}>
        <p>{t("今回、取り組めたこと", "What was possible this time")} · {r.achieved || '—'}</p>
        <p>{t("取り組みに影響した条件・障壁", "Conditions or barriers that affected the activity")} · {r.obstacle || '—'}</p>
      </div>)}
      <div className="pb-notice">
        <strong>{t('模擬アシストの下書き', 'Simulated suggestion')}</strong>
        <p>{proposal}</p>
        <button type="button" onClick={() => setChanges(proposal)}>{t('編集用にコピー', 'Copy to edit')}</button>
      </div>
      <label>{t('本人の次の選択', 'Worker’s next choice')}
        <select data-testid="pb-decision" value={decision} onChange={e => pick(e.target.value as Decision | '')}>
          <option value="">{t('選択してください', 'Choose an option')}</option>
          {(Object.keys(decisions) as Decision[]).filter(k => next && approved(value, c) || k === 'hold' || k === 'close')
            .map(k => <option key={k} value={k}>{t(...decisions[k])}</option>)}
        </select>
      </label>
      {decision === 'reduce' && <p>{t('次回は各実数目標を1つ減らす案です。最低1とし、段階評価は維持します。計画画面で編集できます。',
        'The draft reduces each numeric target by one, to a minimum of one. Stages stay unchanged. Edit targets in the plan.')}</p>}
      {!value.privateOnly && decision && !['hold', 'close'].includes(decision) &&
        <label>{t('次回案として職場と確認する条件（定型文）', 'Proposed condition shared with the workplace (preset)')}
          <select data-testid="pb-adjustment" value={terms} onChange={e => setTerms(e.target.value as keyof typeof adjustments)}>
            {options(adjustments, t)}
          </select>
        </label>}
      <label>{t('目的に照らした選択理由（本人のみ）', 'Why this fits the aim (private)')}
        <textarea data-testid="pb-reason" maxLength={240} value={reason} onChange={e => setReason(e.target.value)} /></label>
      <label>{t('調整案のメモ（本人のみ）', 'Draft changes (private)')}
        <textarea data-testid="pb-changes" maxLength={240} value={changes} onChange={e => setChanges(e.target.value)} /></label>
      {!value.privateOnly && ['change', 'alternative'].includes(decision) && terms === 'same' &&
        <p>{t('新しく希望する条件を選んでください。', 'Select the requested change.')}</p>}
      <p className="pb-muted">{t('次の計画の条件は計画画面で編集し、関係者が新しい版を承認します。終了しても健康支援は続きます。',
        'Edit the next plan and confirm the new version with the participants. Health support continues even if you finish here.')}</p>
      <OperationButton t={t} reason={!decision ? t('本人の次の選択を一つ選んでください。', 'Select what you want to do next.')
        : !reason.trim() ? t("理由を記録すると、今回の選択を確定できます。", "Add a reason to confirm this choice.")
        : t('変更または別案に対応する新しい条件を選んでください。', 'Choose new terms for the change or alternative.')} type="button" className="primary" data-testid="pb-reframe-confirm" disabled={!reason.trim() || !decision || (!value.privateOnly && ['change', 'alternative'].includes(decision) && terms === 'same')}
        onClick={() => { if (decision) { onChange(propose(value, c.number, role, decision, reason, changes, terms)); pick(''); setReason(''); setChanges(''); } }}>
        {decision === 'close' || decision === 'hold' ? t('この選択を記録', 'Record decision') : t('次の計画案を作る', 'Draft next plan')}</OperationButton>
    </>}
  </section>;
}

const results: Record<Checkpoint['result'], Copy> = {
  deferred: ['延期', 'Deferred'], not_held: ['未開催', 'Not held'], pending: ['未確認', 'Pending'], reported: ['提供報告のみ', 'Report only'], partial: ['一部確認', 'Partly confirmed'],
  confirmed: ['担当者が履行確認', 'Checked by the assigned reviewer'], unavailable: ['確認できず', 'Could not verify'],
};
function Day30({ value, role, lang, guided, onChange }: Props) {
  const t = translation(lang);
  const last = value.checkpoints.at(-1);
  const [form, set] = useState<Checkpoint>(last ?? {
    scheduled: '2027-02-03', performed: '', by: '', result: 'pending', delay: '', unresolved: '', minutes: null, transferred: '',
  });
  const delayed = Boolean(form.performed && form.performed > form.scheduled);
  function missingDeliveryInput() {
    if (!validDate(form.scheduled))
      return t('履行確認の予定日を有効な年月日で入力してください。', 'Enter a valid scheduled review date.');
    if (form.minutes !== null && (!Number.isSafeInteger(form.minutes) || form.minutes < 0))
      return t('時間は0以上の整数分、または空欄にしてください。', 'Use nonnegative whole minutes or leave the time blank.');
    const postponed = form.result === 'deferred' || form.result === 'not_held';
    if (form.performed) {
      if (!validDate(form.performed)) return t('実施日を有効な年月日で入力してください。', 'Enter a valid performed date.');
      if (!form.by) return t('実施した確認の確認者を選んでください。', 'Select the reviewer who performed the check.');
      if (postponed || form.result === 'pending')
        return t('実施した場合は、確認した結果を選んでください。', 'Choose the result of the performed check.');
    } else if (postponed && !form.delay.trim()) {
      return t('延期・未開催の理由を記入してください。', 'Enter the reason for deferring or not holding the check.');
    } else if (!postponed && form.result !== 'pending') {
      return t('実施した確認の日付を入力してください。', 'Enter the date when this check was performed.');
    }
    return '';
  }
  const missing = missingDeliveryInput();
  return <section className="pb-panel" data-testid="pb-d30" id="pb-day30-detail" tabIndex={-1}>
    <h3>{t("Day30 · 支援の実施確認", "Day30 · Support review")}</h3>
    {!guided && <OperationStatus t={t} state={role === 'O' ? 'editable' : 'readonly'} />}
    <p>{t("予定日と実際の確認日を分けて記録します。", "The scheduled date and the actual review date are recorded separately.")}</p>
    <p>{t('通常の6周期とは別に確認します。報告だけでは履行を確定しません。',
      'Separate from the six cycles. A report alone cannot verify delivery.')}</p>
    {role === 'O' && !value.privateOnly ? <div>
      <p role="status"><strong>{t(...results[last?.result ?? 'pending'])}</strong>
        {' · '}{t('予定', 'Due')} {last?.scheduled ?? '2027-02-03'} · {t('実施', 'Performed')} {last?.performed || '—'}{last?.performed && ['partial','confirmed'].includes(last.result) && <small> · {onTimeD30(last) ? t('30日以内', 'Within 30 days') : t('30日以内の確認には含めない', 'Outside the 30-day window')}</small>}</p>
      {!guided && <details>
        <summary>{t('予定・確認結果・負担を記録', 'Record schedule, findings and workload')}</summary>
        <div className="pb-grid">
          <label>{t('予定日', 'Due date')}<input type="date" value={form.scheduled} onChange={e => set({ ...form, scheduled: e.target.value })} /></label>
          <label>{t('実施日', 'Performed on')}<input data-testid="pb-d30-date" type="date" value={form.performed} onChange={e => set({ ...form, performed: e.target.value })} /></label>
          <label>{t('確認者', 'Reviewer')}
            <select data-testid="pb-d30-by" value={form.by} onChange={e => set({ ...form, by: e.target.value as Checkpoint['by'] })}>
              <option value="">—</option>
              {options({ manager: owners.manager, training: owners.training, coordinator: owners.coordinator }, t)}
            </select>
          </label>
          <label>{t('確認結果', 'Result')}
            <select data-testid="pb-d30-result" value={form.result} onChange={e => set({ ...form, result: e.target.value as Checkpoint['result'] })}>
              {options(results, t)}</select></label>
          <label>{t('延期・未開催の理由', 'Reason for delay or non-attendance')}{delayed ? ' · ' + t('予定超過', 'Late') : ''}
            <input value={form.delay} onChange={e => set({ ...form, delay: e.target.value })} /></label>
          <label>{t('未解決事項', 'Open issues')}<input value={form.unresolved} onChange={e => set({ ...form, unresolved: e.target.value })} /></label>
          <label>{t('調整工数（分）', 'Coordination minutes')}
            <input data-testid="pb-d30-minutes" type="number" min="0" step="1" value={form.minutes ?? ''}
              onChange={e => set({ ...form, minutes: e.target.value === '' ? null : Number(e.target.value) })} /></label>
          <label>{t('同僚への業務移転・負担', 'Impact on colleagues')}
            <input value={form.transferred} onChange={e => set({ ...form, transferred: e.target.value })} /></label>
        </div>
        <OperationButton t={t} reason={missing} type="button" data-testid="pb-d30-save" disabled={Boolean(missing)}
          onClick={() => onChange(recordD30(value, role, form))}>{t("支援の確認結果を記録する", "Save the support review")}</OperationButton>
      </details>}
      {last && <details><summary>{t('履歴', 'History')}</summary>
        {value.checkpoints.map((x, i) => <p key={i}>{x.scheduled} → {x.performed || '—'} · {x.by ? t(...owners[x.by]) : '—'} · {t(...results[x.result])}
          {' · '}{x.minutes ?? '—'} min · {x.delay || '—'} · {x.unresolved || '—'} · {x.transferred || '—'}</p>)}
      </details>}
    </div> : <p>{t("確認の予定日", "Scheduled review date")} · 2027-02-03</p>}
  </section>;
}

function Outcomes({ value, role, lang, guided, onChange }: Props) {
  const t = translation(lang);
  const labels: Record<Wellbeing, Copy> = {
    better: ['改善', 'Improved'], unchanged: ['維持', 'Unchanged'], worse: ['悪化', 'Worse'],
    declined: ['辞退', 'Declined'], unobserved: ['未観測', 'Not observed'],
  };
  if (role !== 'W' || !['wellbeing', 'both'].includes(track(value))) return null;
  return <section className="pb-panel">
    <h3>{t('本人の実感（任意・非共有）', 'Private wellbeing check (optional)')}</h3>
    <div className="pb-grid">{([42, 84] as const).map(day => {
      const state = value.wellbeing.filter(w => w.day === day).at(-1)?.state;
      return <label key={day}>{periodLabel(day, lang)} · {t('本人が感じた変化', 'How did you feel?')}
        <select data-testid={'pb-wb-' + day} disabled={guided} value={state ?? ''}
          onChange={e => onChange(recordWellbeing(value, role, day, e.target.value as Wellbeing))}>
          <option value="" disabled>{t('未回答', 'Not answered')}</option>{options(labels, t)}
        </select>
      </label>;
    })}</div>
  </section>;
}

function TimelineView(p: Editing) {
  const { value, role, lang, guided, cycle } = p;
  const t = translation(lang);
  const periods = trendPeriods(value, role);
  const [selected, select] = useState(guided ? periods.at(-1)?.number : cycle);
  const current = periods.find(point => point.number === selected) ?? periods.at(-1);
  const activity = current && trendActivity(value, role, current.number, lang);
  return <>
    <section className="pb-panel" data-testid="pb-timeline">
      {current && activity ? <>
        <TrendView template={value.template} lang={lang} role={role} periods={periods}
          current={current} activity={activity} select={select}
          onCheckpoint={value.privateOnly ? undefined : () => document.getElementById('pb-day30-detail')?.focus()}
          onNavigate={guided || !participating(value) ? undefined : p.onNavigate} />
        <details className="pt-all">
          <summary>{periodLabel(current.day, lang)} · {t('すべての目標と共有要約', 'All goals and shared summary')}</summary>
          <Results {...p} c={value.cycles[current.number - 1]} />
        </details>
      </> : <OperationStatus t={t} state="blocked">
        {t('表示できる承認済みの周期はありません。実行記録に参加し、計画画面で対象周期を承認すると推移を確認できます。', 'No approved period to show. With action tracking selected, review and approve the period on the plan screen to see its trend.')}
      </OperationStatus>}
    </section>
    {!value.privateOnly && <Day30 {...p} />}
    <Outcomes {...p} />
  </>;
}

export function Cycles(p: Props) {
  const { value, lang, role, view, cycle, onCycle, privateOnly } = p;
  const t = translation(lang);
  const c = value.cycles[cycle - 1];
  if (!c || !['W', 'O'].includes(role) || privateOnly !== value.privateOnly || (privateOnly && role !== 'W')) return null;
  const id = [value.caseId, value.planRevision, role, view, cycle, c.revision, p.guided, privateOnly].join('-');
  const next = { ...p, c };
  const chosen = participating(value);
  const allowed = isOpen(value, c);
  const agreed = approved(value, c);
  const paused = !chosen && value.cycles.some(x => isOpen(value, x) && approved(value, x));
  const reviewOnly = paused && view === 'rate';
  return <section data-testid="pb-cycles" className="pb-cycles"
    data-guide-cycle-approved={chosen && allowed && agreed ? 'yes' : undefined}
    data-guide-period-locked={chosen && !allowed ? 'yes' : undefined}
    data-guide-track-paused={paused ? 'yes' : undefined}
    data-guide-cycle-peer={chosen && allowed && !agreed && !value.privateOnly &&
      c.approvals.some(a => a.actor === role && a.revision === c.revision) ? 'pending' : undefined} data-cycle={cycle} data-revision={c.revision}>
    {view === 'plan' && <Track {...p} />}
    {reentry(value.template) && <p className="pb-notice">{t(
      '限定業務はすでに認められた範囲で維持・縮小。変更は専門職と権限者へ再相談できます。いつでも中断できます。',
      'Maintain or reduce duties within existing limits. Pause at any time and consult the specialist and authorized person about changes.')}</p>}
    <p className="pb-muted">{t('Day0 から14日ごとに12週間を振り返る架空の設定です。日程は変更でき、いつでも相談・中断できます。',
      'Illustrative schedule from Day0, every 14 days for 12 weeks. Dates can change. Seek support or pause at any time.')}</p>
    {view === 'timeline' ? <TimelineView key={id} {...next} /> : <>
      {paused && <p className="pb-notice">{privateOnly
        ? t('実行の記録は停止中です。「今回の取り組みを振り返る」で履歴を確認できます。', 'Tracking has stopped. View your history under “Review this period”.')
        : t('記録を停止しても、過去の共有は継続します。「今回の取り組みを振り返る」で周期と目標を選ぶと、履歴の確認と共有の撤回ができます。',
          'Stopping tracking keeps previous shares in place. Under “Review this period”, choose a period and goal to review your history or withdraw sharing.')}</p>}
      {reviewOnly && !p.guided && value.cycles.some(x => !isOpen(value, x) || !approved(value, x)) &&
        <OperationStatus t={t} id="pb-period-restriction" state="blocked">{t('記録停止中は、開始・承認済みの周期だけ閲覧できます。記録を再開し、前の周期の再調整と対象周期の承認を終えると追加できます。', 'While tracking is paused, only open, approved periods can be reviewed. Resume tracking, complete the preceding readjustment and approve the target period to add records.')}</OperationStatus>}
      {(chosen || reviewOnly) && <div className="pb-periods" role="group" aria-label={t('確認する周期', 'Review period')}>
        {value.cycles.map(x => <button type="button" key={x.number} aria-pressed={x.number === c.number}
          data-testid={'pb-cycle-' + x.number} disabled={p.guided || (reviewOnly && (!isOpen(value, x) || !approved(value, x)))} aria-describedby={!p.guided && reviewOnly && (!isOpen(value, x) || !approved(value, x)) ? 'pb-period-restriction' : undefined} onClick={() => onCycle(x.number)}>
          <strong>{periodLabel(dayNumber(x.end), lang)}</strong><small>{x.end.slice(5).replace('-', '/')}</small>
        </button>)}
      </div>}
      {!chosen && !paused && <OperationStatus t={t} state="blocked">{t('実行の記録は開始していません。本人が計画画面で実行記録への参加を選ぶと、周期を開けます。', 'Action tracking has not started. Periods open if the worker opts into action tracking on the plan screen.')}</OperationStatus>}
      {chosen && !allowed && <p className="pb-notice">{t("この振り返りの期間と計画の承認状況をご確認ください。", "Check the review period and the approval status of its plan.")} {t('前の周期を確認し、次回案ができるまで保留です。',
        'Pending review and a next plan from the preceding period.')}</p>}
      {(chosen || (reviewOnly && agreed)) && allowed && <div key={id} className="pb-cycle-body">
        <p className="pb-muted">{c.start} → {c.end}</p>
        <details className="pb-meta"><summary>{t('計画と条件の版', 'Plan and terms versions')}</summary>
          {t('計画版', 'Plan')} v{c.revision} · {t('条件版', 'Context')} v{c.contextRevision}
        </details>
        {view === 'plan' && <Plan {...next} />}
        {view === 'rate' && !agreed && <p className="pb-notice">{t('計画画面でこの版を承認してください。', 'This version needs approval on the plan screen.')}</p>}
        {view === 'rate' && agreed && <Rating {...next} />}
        {view === 'reframe' && <Reframe {...next} />}
        {chosen && supplyPending(c) && <p className="pb-notice">{t('提供記録に未確認の条件があります。本人の未実施とは区別し、保留も選べます。',
          'Delivery is still unconfirmed for some conditions. This says nothing about worker activity. A pause is available.')}</p>}
        {value.template === 'UC-013' && !privateOnly && <p className="pb-muted">{t(
          '代替担当・再配分の目標は開発用です。観測値は入力するまで空欄です。',
          'Cover and redistribution are development templates. Their observation slots start empty.')}</p>}
      </div>}
      {view === 'plan' && <Outcomes {...p} />}
    </>}
  </section>;
}
