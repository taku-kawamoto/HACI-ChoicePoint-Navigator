import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Language } from '../services/questions';
import type { CatalogCase } from './catalog';
import {
  addObservation, circleDepartment, compareObservations, projectCircle, setFollowup,
  type CircleState, type Delivery, type FollowupNext, type Learning, type ObservationInput, type Track, type Wellbeing,
} from './model';
import { ScopeControls } from './Sharing';
import { ProductReview } from './ProductReview';
import { choiceCopy, localizedChoices, translation, type Copy } from './text';
import './follow-up.css';

const tracks = localizedChoices({
  none: ['今回は評価しない', 'Skip personal evaluation'],
  wellbeing: ['ウェルビーイング', 'Wellbeing'],
  learning: ['学習・調整', 'Learning and coordination'],
  both: ['両方', 'Both'],
});

const deliveries = localizedChoices({
  unknown: ['未確認', 'Unconfirmed'],
  not_delivered: ['条件未提供', 'Not delivered'],
  partial: ['一部提供', 'Partially delivered'],
  delivered: ['提供したとの報告', 'Reported delivered'],
});

const wellbeing = localizedChoices({
  unanswered: ['未回答', 'Unanswered'],
  unknown: ['未確認', 'Unconfirmed'],
  improved: ['改善・負担が軽くなった', 'Improved · workload eased'],
  unchanged: ['変化なし・維持', 'Unchanged · maintained'],
  worse: ['悪化・負担が増えた', 'Worse · workload increased'],
  mixed: ['変化が混在', 'Mixed changes'],
});

const learning = localizedChoices({
  unanswered: ['未回答', 'Unanswered'],
  unknown: ['未確認', 'Unconfirmed'],
  not_started: ['学習未着手', 'Learning not started'],
  started: ['教材・手順を確認した', 'Reviewed material or a procedure'],
  tried: ['選んだ活動を試した', 'Tried the activity'],
  used: ['実務で使用した', 'Used it in practice'],
  reusable: ['再利用できる手順や作例を残した', 'Kept a reusable procedure or example'],
});

const choices = localizedChoices({
  continue: ['続ける', 'Continue'],
  change: ['条件を変える', 'Change conditions'],
  hold: ['保留', 'Hold'],
  stop: ['終了', 'Stop'],
});

const initial: ObservationInput = {
  phase: 'baseline', at: '2027-01-04', organization: 'unknown', workerDelivery: 'unknown',
  wellbeing: 'unanswered', learning: 'unanswered', learningEvidence: '', learningArtifact: '', next: null,
};

function observationLabels(lang: Language) {
  const t = translation(lang);
  return {
    conditions: t('本人から見た実施', 'Worker’s view of delivery'), goal: t('ウェルビーイング', 'Wellbeing'),
    milestone: t('学習・調整の事実', 'Learning and coordination activity'), deliverable: t('残った手順・作例', 'Procedure or example kept'),
    followUp: t('次の選択', 'Next choice'),
  };
}

export function DepartmentFollowUp({ lang, item, state, onReturn }: {
  lang: Language; item: CatalogCase; state: CircleState; onReturn: () => void;
}) {
  const t = translation(lang);
  const labels = observationLabels(lang);
  const observations = state.observations.slice().reverse();
  const shared = observations.map(record => ({
    record, preview: projectCircle(state, item, { observationId: record.id }, circleDepartment),
  })).find(entry => entry.preview.status === 'ready');
  const organizationReport = observations.find(record => record.organization !== 'unknown');
  return <section className="circle-neutral circle-followup-department" data-testid="organization-preview">
    <h2 tabIndex={-1}>{t('組織から見える情報', 'Department view')}</h2>
    <section className="circle-note" data-testid="department-latest-delivery">
      <h3>{t('組織自身の最新の実施報告', 'Department’s latest delivery report')}</h3>
      {organizationReport ? <>
        <p>{t('報告日（架空）', 'Report date (fictional)')} · <time dateTime={organizationReport.at}>{organizationReport.at}</time></p>
        <p>{t(...deliveries[organizationReport.organization])}</p>
      </> : <p>{t(...deliveries.unknown)}</p>}
    </section>
    <section data-testid="follow-up-share-preview" data-fields={Object.keys(shared?.preview.fields ?? {}).join(',')}>
      {shared ? <>
        <h3>{t('本人が共有した観察', 'Observation shared by the worker')}</h3>
        <p>{t('観察記録ID', 'Observation ID')} · {shared.record.id}</p>
        <p>{t('観察日（架空）', 'Observation date (fictional)')} · <time dateTime={shared.record.at}>{shared.record.at}</time></p>
        <p>{t('対象期間', 'Reference period')} · {shared.record.indicator.period}</p>
        <dl className="circle-list">
          <div><dt>{t('この観察時点の組織の実施報告', 'Department delivery at this observation')}</dt>
            <dd data-testid="shared-department-delivery">{t(...deliveries[shared.record.organization])}</dd></div>
          {Object.entries(shared.preview.fields).map(([field, value]) => <div key={field}>
            <dt>{labels[field as keyof typeof labels] ?? field}</dt><dd>{value}</dd>
          </div>)}
        </dl>
      </> : <p>{t('共有項目なし', 'No shared fields')}</p>}
    </section>
    <button type="button" onClick={onReturn}>{t('デモの本人側へ戻る', 'Return to the worker side')}</button>
  </section>;
}

export function FollowUp({ lang, item, state, change, currentCircle, guided, departmentView, onDepartmentChange }: {
  guided?: boolean; departmentView: boolean; onDepartmentChange: (active: boolean) => void;
  lang: Language; item: CatalogCase; state: CircleState; currentCircle: ReactNode; change: (update: (current: CircleState) => CircleState) => void;
}) {
  const t = translation(lang);
  const [page, setPage] = useState(0);
  const [draft, setDraft] = useState<ObservationInput>(() => state.observations.length
    ? { ...initial, phase: 'followup', at: '2027-01-31' } : initial);
  const [showPlan, setShowPlan] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const previousRole = useRef(departmentView);
  const recorded = useRef(false);
  const previousPage = useRef(page);
  const [selected, setSelected] = useState('');
  const { indicator, choice } = state.followup;
  const baseline = state.observations.find(entry => entry.phase === 'baseline');
  const latest = state.observations.at(-1);
  // Choosing an older observation for consent never moves the current review back in time.
  const sharingRecord = state.observations.find(entry => entry.id === selected) ?? latest;
  const privateOnly = state.draft.noShare || item.personOnlyRoute;
  const comparison = compareObservations(baseline, latest?.phase === 'followup' ? latest : undefined, state);
  const wb = choice === 'wellbeing' || choice === 'both';
  const skill = choice === 'learning' || choice === 'both';
  const phase = draft.phase === 'baseline' ? t('最初', 'Baseline') : t('今回', 'Follow-up');
  const summaries = state.observations.map(record => ({
    record,
    org: t(...deliveries[record.organization]), worker: t(...deliveries[record.workerDelivery]),
    wb: t(...wellbeing[record.wellbeing]), skill: t(...learning[record.learning]),
    next: record.next ? t(...choices[record.next]) : t('まだ選んでいない', 'Not selected'),
  }));
  const select = <Choice extends string>(title: string, id: string, value: Choice, labels: Record<Choice, Copy>,
    assign: (value: Choice) => void) => <label>{title}<select data-testid={id} value={value} onChange={event => assign(event.target.value as Choice)}>
      {Object.entries<Copy>(labels).map(([key, label]) => <option key={key} value={key}>{t(...label)}</option>)}
    </select></label>;
  const label = (key: 'wellbeing' | 'learning') => key === 'wellbeing'
    ? t('確認するウェルビーイング（例 · 負担、休息、生活との両立）', 'Wellbeing to review (workload, rest or work–life fit)')
    : t('確認する学習・調整（例 · 一件を試す、手順を残す）', 'Learning or coordination to review (trying a task or keeping a procedure)');

  useLayoutEffect(() => {
    let target: HTMLElement | null | undefined;
    if (previousRole.current !== departmentView) {
      target = panel.current?.querySelector<HTMLElement>(departmentView ? 'h2' : '[data-testid="open-organization-preview"]');
    } else if (recorded.current) {
      target = panel.current?.querySelector<HTMLElement>('.circle-product-review h2');
    } else if (previousPage.current !== page) {
      target = panel.current?.querySelector<HTMLElement>('.circle-question h2');
    }
    previousRole.current = departmentView;
    previousPage.current = page;
    recorded.current = false;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [departmentView, page, latest]);

  if (departmentView) return <div ref={panel}>
    <DepartmentFollowUp lang={lang} item={item} state={state} onReturn={() => onDepartmentChange(false)} />
  </div>;

  return <div className="circle-review-panel" ref={panel}>
    {(!guided || latest) && <div className="circle-view-switch" role="group" aria-label={t('振り返りと計画', 'Review and plan')}>
      <button type="button" data-testid="circle-view-review" aria-pressed={!showPlan} onClick={() => setShowPlan(false)}>
        {t('振り返り', 'Review')}
      </button>
      <button type="button" data-testid="circle-view-plan" aria-pressed={showPlan} onClick={() => setShowPlan(true)}>
        {t('計画を見る', 'View plan')} · v{state.revision}
      </button>
      {!guided && <button type="button" data-testid="open-organization-preview" className="circle-link-button"
        onClick={() => onDepartmentChange(true)}>{t('組織向け表示', 'View as department')}</button>}
    </div>}
    {showPlan ? currentCircle : <div className="circle-review-body">
      {latest && <ProductReview current={latest} lang={lang} revision={state.revision} comparison={comparison} hasBaseline={Boolean(baseline)} />}
      {summaries.length > 0 && <section className="circle-comparison" data-testid="follow-up-comparison"
        data-comparable={comparison.comparable} data-disagreement={comparison.disagreement}>
        <h2>{t('観察記録', 'Observation history')}</h2>
        <div className="circle-columns">
          {summaries.map(({ record, org, worker, wb, skill, next }) => <article className="circle-observation" key={record.id} data-observation-id={record.id}
            data-plan-revision={record.planRevision} data-indicator-version={record.indicatorVersion}>
            <h3>{record.phase === 'baseline' ? t('最初', 'Baseline') : t('今回', 'Follow-up')} · {record.at}</h3>
            <p>{t('組織の実施', 'Department delivery')} · {org}</p>
            <p>{t('本人から見た実施', 'Worker’s view of delivery')} · {worker}</p>
            {(record.track === 'both' || record.track === 'wellbeing') && <p>{t('ウェルビーイング', 'Wellbeing')} · {wb}</p>}
            {(record.track === 'both' || record.track === 'learning') && <p>{t('学習・調整', 'Learning and coordination')} · {skill}</p>}
            <p>{t('次の選択', 'Next choice')} · {next}</p>
            <details>
              <summary>{t('記録の詳細・版', 'Record details and revision')}</summary>
              <p>{record.id} · {t('計画版', 'Plan rev.')} {record.planRevision} · {t('組織状況版', 'Department context rev.')} {record.orgContextVersion}
                {' · '}{t('指標版', 'Question rev.')} {record.indicatorVersion} · {record.indicator.period}</p>
              {(record.track === 'both' || record.track === 'wellbeing') && record.indicator.wellbeing && <p>{record.indicator.wellbeing}</p>}
              {(record.track === 'both' || record.track === 'learning') && record.indicator.learning && <p>{record.indicator.learning}</p>}
              {record.learningEvidence && <p>{t('根拠と報告元', 'Evidence and source')} · {record.learningEvidence}</p>}
              {record.learningArtifact && <p>{t('手順・作例', 'Procedure or example')} · {record.learningArtifact}</p>}
            </details>
          </article>)}
        </div>
      </section>}
      {!guided && <div className="circle-review-editor">
        <h2>{t('観察を記録する', 'Record an observation')}</h2>
        {state.choice.kind && <p>{t('サークルでの選択', 'Decision in the circle')} · <strong>{t(...choiceCopy[state.choice.kind])}</strong></p>}
        <p>{t('シミュレーションです。部署の報告と本人の実感は別々に記録します。', 'This is a simulation. Record department reports and personal experience separately.')}
          {' '}{privateOnly ? t('本人の記録は共有されません。', 'Personal records stay private.') : t('共有は任意です。', 'Sharing is optional.')}
        </p>
        <div className="circle-columns circle-follow-up-edit">
          {select(t('本人が確かめる観点', 'What the worker wants to review'), 'circle-follow-up-view', choice, tracks, (value: Track) =>
            change(current => setFollowup(current, value, { ...current.followup.indicator, period: current.followup.indicator.period || '2027-01' })))}
          <label>{t('架空時点', 'Fictional observation point')}
            <select value={draft.phase} data-testid="follow-up-phase" onChange={event => setDraft({ ...initial,
              phase: event.target.value as ObservationInput['phase'], at: event.target.value === 'baseline' ? '2027-01-04' : '2027-01-31' })}>
              <option value="baseline">{t('最初 · 2027-01-04', 'Baseline · 2027-01-04')}</option>
              <option value="followup">{t('今回 · 2027-01-31', 'Follow-up · 2027-01-31')}</option>
            </select>
          </label>
        </div>
        <details className="circle-follow-up-edit">
          <summary>{t('観点と対象期間の版', 'Question and reference period')}</summary>
          {(['wellbeing', 'learning'] as const).filter(key => key === 'wellbeing' ? wb : skill).map(key => <label key={key}>{label(key)}
            <input maxLength={100} value={indicator[key]} onChange={event => change(current => setFollowup(current, choice,
              { ...current.followup.indicator, [key]: event.target.value }))} />
          </label>)}
          <label>{t('比較に使う対象期間', 'Reference period for comparison')}
            <input value={indicator.period} maxLength={45} onChange={event => change(current => setFollowup(current, choice,
              { ...current.followup.indicator, period: event.target.value }))} />
          </label>
        </details>
        <section className="circle-question" data-testid="follow-up-question" data-question={page + 1}>
          {page === 0 ? <>
            <h2 tabIndex={-1}>{t('1. 条件は整いましたか？', '1. Were the conditions provided?')}</h2>
            <p>{t('双方の報告を記録します。報告が一致しても履行を自動確認しません。', 'Keep both reports. Matching reports alone leave delivery unverified.')}</p>
            {select(t('組織の実施報告', 'Department delivery report'), 'follow-up-delivery-org', draft.organization, deliveries,
              (value: Delivery) => setDraft({ ...draft, organization: value }))}
            {select(t('本人から見た実施', 'Worker’s view of delivery'), 'follow-up-delivery-worker', draft.workerDelivery, deliveries,
              (value: Delivery) => setDraft({ ...draft, workerDelivery: value }))}
          </> : page === 1 ? <>
            <h2 tabIndex={-1}>{t('2. 選んだ観点の状況は？', '2. What did you observe?')}</h2>
            {!wb && !skill && <p>{t('今回は本人の評価を選択していません。次の選択へ進めます。', 'Personal evaluation is skipped. Continue to the next decision.')}</p>}
            {wb && select(indicator.wellbeing || t('ウェルビーイングの変化', 'Change in wellbeing'), 'follow-up-wellbeing', draft.wellbeing, wellbeing,
              (value: Wellbeing) => setDraft({ ...draft, wellbeing: value }))}
            {skill && <>
              {select(indicator.learning || t('学習・調整の事実', 'Learning or coordination activity'), 'follow-up-learning-activity', draft.learning, learning,
                (value: Learning) => setDraft({ ...draft, learning: value }))}
              <p>{t('活動、実務での使用、再利用できる成果物は別の事実です。能力点には換算しません。', 'Activity, use at work and a reusable artifact each carry different evidence. There is no ability score.')}</p>
              <label>{t('根拠と報告元（任意）', 'Evidence and reporting source (optional)')}
                <input maxLength={160} value={draft.learningEvidence} onChange={event => setDraft({ ...draft, learningEvidence: event.target.value })} />
              </label>
              <label>{t('残った手順・作例（任意）', 'Procedure or example kept (optional)')}
                <input maxLength={160} value={draft.learningArtifact} onChange={event => setDraft({ ...draft, learningArtifact: event.target.value })} />
              </label>
            </>}
          </> : <>
            <h2 tabIndex={-1}>{t('3. 次はどうする？', '3. What would you choose next?')}</h2>
            <label>{t('本人の次の選択', 'The worker’s next choice')}
              <select data-testid="follow-up-next-choice" value={draft.next ?? ''} onChange={event => setDraft({ ...draft,
                next: event.target.value ? event.target.value as FollowupNext : null })}>
                <option value="">{t('まだ選ばない', 'Leave open')}</option>
                {Object.entries(choices).map(([key, names]) => <option key={key} value={key}>{t(...names)}</option>)}
              </select>
            </label>
          </>}
          <div className="circle-actions">
            {page > 0 && <button type="button" onClick={() => setPage(value => value - 1)}>{t('前の問い', 'Previous question')}</button>}
            {page < 2 ? <button className="primary" type="button" data-testid="follow-up-next" onClick={() => setPage(value => value + 1)}>
              {t('次の問い', 'Next question')}
            </button> : <button className="primary" type="button" data-testid="follow-up-record" onClick={() => {
              change(current => addObservation(current.followup.indicator.period ? current : setFollowup(current, current.followup.choice,
                { ...current.followup.indicator, period: '2027-01' }), draft));
              setDraft({ ...initial, phase: 'followup', at: '2027-01-31' });
              recorded.current = true;
              setSelected('');
              setPage(0);
            }}>{t('この架空記録を追加', 'Add this fictional observation')} · {phase}</button>}
          </div>
        </section>
      </div>}
      {sharingRecord && <fieldset className="circle-observation-sharing" disabled={guided}>
        {!privateOnly && <label>{t('共有する観察記録を選ぶ', 'Choose an observation to share')}
          <select data-testid="observation-select" value={sharingRecord.id} onChange={event => setSelected(event.target.value)}>
            {state.observations.map(record => <option key={record.id} value={record.id}>{record.id} · {record.at}</option>)}
          </select>
        </label>}
        {!privateOnly && <p>
          {t('共有に同意した項目には、この観察記録のID・観察日・対象期間を添えます。', 'Consented fields include this observation’s ID, date and reference period.')}
          {' '}{sharingRecord.id} · {sharingRecord.at} · {sharingRecord.indicator.period}
        </p>}
        <ScopeControls key={sharingRecord.id} lang={lang} state={state} item={item} change={change} scope={{ observationId: sharingRecord.id }}
          values={{
            conditions: t(...deliveries[sharingRecord.workerDelivery]),
            ...(sharingRecord.wellbeing !== 'unanswered' ? { goal: t(...wellbeing[sharingRecord.wellbeing]) } : {}),
            ...(sharingRecord.learning !== 'unanswered' ? { milestone: t(...learning[sharingRecord.learning]) } : {}),
            ...(sharingRecord.learningArtifact ? { deliverable: sharingRecord.learningArtifact } : {}),
            ...(sharingRecord.next ? { followUp: t(...choices[sharingRecord.next]) } : {}),
          }}
          labels={observationLabels(lang)} />
      </fieldset>}
    </div>}
  </div>;
}
