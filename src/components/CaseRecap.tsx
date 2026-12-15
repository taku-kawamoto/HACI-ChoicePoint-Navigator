import type { Purpose, ShareField } from '../domain/access';
import { proposeFoothold, type ApprovalStatus } from '../domain/foothold';
import { summarizeCase, type CaseSession } from '../demo/caseRecap';
import { recipientLabels } from '../demo/plan';
import { scenarios, supportCatalog } from '../demo/scenarios';
import { stageLabels } from '../demo/trajectoryModel';
import { tourSteps } from '../demo/tourScript';
import { comparisonUrl } from '../demo/tourDOM';
import { tutorialContent } from '../demo/tutorialContent';
import type { Language, Localized } from '../services/questions';

export const decisionLabels: Record<ApprovalStatus, Localized> = {
  approved: { ja: '双方が同じ版を承認', en: 'Both parties approved this revision' },
  held: { ja: '保留', en: 'On hold' },
  rejected: { ja: '却下', en: 'Rejected' },
  revoked: { ja: '合意を撤回', en: 'Agreement withdrawn' },
  revision_requested: { ja: '修正を希望', en: 'Revision requested' },
  ready_for_approval: { ja: '双方の承認待ち', en: 'Awaiting both approvals' },
  invalid_conflict: { ja: '条件が衝突・未成立', en: 'Conflicting condition' },
  conditional_missing_resource: { ja: '条件付き・資源未確認', en: 'Conditional · resource unconfirmed' },
};

const fieldLabels: Record<ShareField, Localized> = {
  goal: { ja: '目標', en: 'Goal' }, milestone: { ja: 'マイルストーン', en: 'Milestone' },
  deliverable: { ja: '成果物', en: 'Deliverable' }, resource: { ja: '提供資源', en: 'Resources' },
  conditions: { ja: '条件', en: 'Conditions' }, reviewDate: { ja: '振り返り日', en: 'Review date' },
  followUp: { ja: '支援主体', en: 'Follow-up support' },
};

const purposeLabels: Record<Purpose, Localized> = {
  development: { ja: '育成計画', en: 'Development plan' }, follow_up: { ja: 'フォローアップ', en: 'Follow-up' },
};

const sharingLabels = {
  ready: { ja: 'プレビューに表示可能', en: 'Available in preview' },
  revoked: { ja: '共有同意を撤回', en: 'Sharing consent withdrawn' },
  older_revision: { ja: '旧版の同意・現行版は共有不可', en: 'Consent belongs to an earlier revision' },
  plan_unapproved: { ja: '現行版は未合意・共有不可', en: 'Current revision lacks approval' },
  unavailable: { ja: '許可された共有項目なし', en: 'No permitted share fields' },
};

const plotReasons = {
  webgl_unavailable: { ja: 'WebGLなし・項目表を表示', en: 'WebGL unavailable; use the item table' },
  conditions_unmet: { ja: '描画に必要な条件が未成立', en: 'Plot conditions are unmet' },
  incomplete_axes: { ja: '三軸の根拠がそろっていない', en: 'Incomplete evidence across three axes' },
  incompatible_axes: { ja: '軸の参照枠が一致しない', en: 'Incompatible axis reference frames' },
};

export function RepresentativeDialogues({ lang }: { lang: Language }) {
  const ja = lang === 'ja';
  return <details className="stage-details" data-testid="representative-dialogues">
    <summary>{ja ? '面談後と部署確認の架空会話例' : 'Fictional dialogue after consultation and during department review'}</summary>
    <p>{ja ? '事前に用意した会話です。画面の選択、承認、共有同意には反映されません。' :
      'These authored lines leave your choices, approvals and sharing consent as they are.'}</p>
    <div className="golden-grid">
      <section className="well"><h3>{ja ? '面談後に本人が選ぶ' : 'Worker chooses after consultation'}</h3>
        <p>{ja ? '面談者「希望するなら、別の育成支援で試せることを整理できます。」' :
          'Interviewer: “If you choose development support, we can work out what you might try.”'}</p>
        <p>{ja ? '本人「勤務時間内なら、サンプルでデータ分析を練習したいです。」' :
          'Worker: “I’d like to practise data analysis with samples during scheduled work.”'}</p>
      </section>
      <section className="well"><h3>{ja ? '上司と部署が条件を確かめる' : 'Supervisor and department check the conditions'}</h3>
        <p>{ja ? '上司「締切週にほかの仕事を引き継げる担当を確認します。」' :
          'Supervisor: “I’ll check who can take over other work during the deadline week.”'}</p>
        <p>{ja ? '部署「学習枠とレビュー担当を確認し、この版で約束できる範囲を示します。」' :
          'Department: “We’ll check learning time and a reviewer, then confirm what we can commit to in this revision.”'}</p>
      </section>
    </div>
  </details>;
}

const caseComparisons = [
  { key: 'priority', tour: 'goal-priority', label: { ja: '優先事項と最初の問い', en: 'Priority and first question' } },
  { key: 'resources', tour: 'learning-time', label: { ja: '資源の確認と実行条件', en: 'Resource checks and feasibility' } },
  { key: 'approvals', tour: 'same-revision', label: { ja: '同一版の承認', en: 'Same-revision approvals' } },
  { key: 'sharing', tour: 'consent-preview', label: { ja: '目的別の共有プレビュー', en: 'Purpose-scoped sharing preview' } },
] as const;

export function CaseRecap({ lang, session }: { lang: Language; session: CaseSession }) {
  const ja = lang === 'ja';
  const summary = summarizeCase(session, lang);
  const { proposal, approval, gate, questions, initialQuestions, baseline, comparison, sharing, preview } = summary;
  const scenario = scenarios[session.role];
  const workerGoal = proposal.personalGoal === scenario.personal.ja ? scenario.personal[lang] : proposal.personalGoal;
  const departmentGoal = proposal.organizationGoal === scenario.organization.ja ? scenario.organization[lang] : proposal.organizationGoal;
  const deliverable = proposal.deliverable === scenario.deliverable.ja ? scenario.deliverable[lang] : proposal.deliverable;
  const approved = approval.status === 'approved';
  const noShare = ja ? '共有項目なし' : 'No shared fields';
  const yes = ja ? '承認済み' : 'Approved';
  const no = ja ? '未承認' : 'Not approved';
  const partnerState = (a: boolean, b: boolean) => ja
    ? `本人 ${a ? yes : no} ／ 部署 ${b ? yes : no}`
    : `Worker: ${a ? yes : no} · Department: ${b ? yes : no}`;
  const resourceText = (resource: typeof proposal.resources[number]) => {
    const amount = resource.quantity;
    const confirmed = proposal.policy.organizationApproverIds.includes(resource.confirmedBy ?? '');
    const labels = {
      time: ja ? `勤務内の学習枠 週${amount}時間` : `Protected learning time · ${amount}h/week`,
      material: ja ? `架空教材 ${amount}組` : `Fictional training material · ${amount} set`,
      reviewer: ja ? `レビュー担当 ${amount}人` : `Reviewer · ${amount} person`,
    };
    return `${labels[resource.id as keyof typeof labels] ?? resource.label} · ${confirmed ? (ja ? '確認済み' : 'Confirmed') : (ja ? '未確認' : 'Unconfirmed')}`;
  };
  const feasibilityText = (item: typeof proposal) => {
    const status = proposeFoothold(item).status;
    const label = status === 'ready_for_approval' ? (ja ? '条件確認済み' : 'Conditions confirmed') : decisionLabels[status][lang];
    return `${label} · ${item.resources.map(resourceText).join(' ／ ')}`;
  };
  const scopeText = (row: typeof sharing[number]) =>
    `${recipientLabels[row.recipient][lang]} · ${purposeLabels[row.purpose][lang]} · ${sharingLabels[row.status][lang]} · ${row.permitted.map(field => fieldLabels[field][lang]).join(', ') || noShare}`;
  const waiting = decisionLabels.ready_for_approval[lang];
  const changeRows = {
    priority: [initialQuestions[0].prompt[lang], questions[0].prompt[lang]],
    resources: [feasibilityText(baseline.proposal), feasibilityText(proposal)],
    approvals: [`v1 · ${partnerState(false, false)} · ${waiting}`, `v${proposal.version} · ${partnerState(approval.workerApproved, approval.organizationApproved)} · ${decisionLabels[approval.status][lang]}`],
    sharing: [noShare, sharing.length ? sharing.map(scopeText).join(' / ') : noShare],
  };
  const changed = {
    priority: JSON.stringify(summary.priorities.map(item => item.id)) !== JSON.stringify(initialQuestions.filter(item => item.id.startsWith('priority-')).map(item => item.goalId)),
    resources: changeRows.resources[0] !== changeRows.resources[1],
    approvals: changeRows.approvals[0] !== changeRows.approvals[1],
    sharing: changeRows.sharing[1] !== noShare,
  };
  const nextCheck = approved
    ? (ja ? '上司は業務の優先順位・代替担当を調整し、部署は学習時間とレビュー担当の提供実績を確かめます。本人と面談者は負担と継続希望を確認します。' :
      'The supervisor coordinates workload and cover. The department checks whether learning time and a reviewer were provided. The worker and interviewer review workload and willingness to continue.')
    : gate.status === 'invalid_conflict'
      ? (ja ? '勤務外の活動と本人条件の衝突を確認し、計画を変えるか保留します。' : 'Check the conflict with the work-hours requirement before revising or holding the plan.')
      : gate.status === 'conditional_missing_resource'
        ? (ja ? '部署に未確認の資源を確認し、本人と再検討するか保留します。' : 'Check unconfirmed resources with the department, then reconsider or hold the plan with the worker.')
        : (ja ? '本人と部署が、現行版を見直すか、別の選択に進むかを確認します。' : 'The worker and department decide whether to revisit this revision or choose another option.');
  const matchingExample = approved && session.role === 'nurse' && proposal.personalGoal === baseline.proposal.personalGoal &&
    proposal.organizationGoal === baseline.proposal.organizationGoal && proposal.deliverable === baseline.proposal.deliverable &&
    proposal.reviewAt === baseline.proposal.reviewAt && proposal.deadline === baseline.proposal.deadline &&
    session.state.departmentRequirement === null &&
    proposal.resources.every(resource => baseline.proposal.resources.some(original => original.id === resource.id && original.quantity === resource.quantity));

  return <article className="case-summary" data-testid="case-summary" data-case-id={proposal.caseId} data-session-id={session.sessionId}
    data-mode={session.mode} data-revision={proposal.version} data-decision={approval.status}>
    <h1 tabIndex={-1}>{ja ? 'このケースのWHY / HOW / WHAT' : 'This case in WHY / HOW / WHAT'}</h1>
    <p className="summary-meta">{session.mode === 'auto' ? (ja ? '模擬ガイドの状態' : 'Simulated guide session') :
      (ja ? 'ハンズオンの状態' : 'Hands-on session')} · v{proposal.version} · {decisionLabels[approval.status][lang]}</p>
    <section className="surface summary-section">
      <h2>WHY · {ja ? '何を大切にしたか' : 'What mattered'}</h2>
      <dl><dt>{ja ? '優先事項' : 'Priorities'}</dt><dd>{summary.priorities.map(goal => goal.label[lang]).join(' ／ ') ||
        (ja ? '選択なし（初期の問いを表示）' : 'None selected (default question shown)')}</dd>
        <dt>{ja ? '本人の目標' : 'Worker’s aim'}</dt><dd>{workerGoal}</dd>
        <dt>{ja ? '本人の条件' : 'Worker’s condition'}</dt><dd>{ja ? '勤務時間内の活動' : 'Activities during scheduled work time'}</dd>
        <dt>{ja ? '部署の目標' : 'Department’s aim'}</dt><dd>{departmentGoal}</dd>
      </dl>
    </section>
    <section className="surface summary-section">
      <h2>HOW · {ja ? '何を確かめ、誰が判断したか' : 'What was checked and who decided'}</h2>
      <p>{partnerState(approval.workerApproved, approval.organizationApproved)} · v{proposal.version}</p>
      <ul className="summary-resources">{proposal.resources.map(resource => <li key={resource.id}>{resourceText(resource)}</li>)}</ul>
      <p>{session.state.supportHistory.length ? (ja ? '選んだ支援' : 'Support choices') : (ja ? '支援の初期設定' : 'Default support setting')} · {summary.supports.map(support => supportCatalog[support].label[lang]).join(' ／ ') ||
        (ja ? '追加支援なし' : 'No additional support')}</p>
    </section>
    <section className="surface summary-section">
      <h2>WHAT · {ja ? '残った計画と次に確かめること' : 'Plan and next review'}</h2>
      <dl>
        <dt>{ja ? '計画上の成果物' : 'Proposed deliverable'}</dt><dd>{deliverable}</dd>
        <dt>{ja ? '期日・振り返り予定' : 'Planned deadline / review date'}</dt><dd>{proposal.deadline} / {proposal.reviewAt}</dd>
        <dt>{ja ? '次に確かめること' : 'Next check'}</dt><dd>{nextCheck}</dd>
      </dl>
      <div data-testid="summary-sharing" data-current-fields={Object.keys(preview.fields).join(',')}>
        <h3>{ja ? 'この版の共有状態' : 'Sharing on this revision'}</h3>
        {session.selection.recipient && <p>{recipientLabels[session.selection.recipient.role][lang]} · {purposeLabels[session.selection.purpose][lang]} ·
          {' '}{(Object.keys(preview.fields) as ShareField[]).map(field => fieldLabels[field][lang]).join(', ') || noShare}</p>}
        {sharing.length ? <ul>{sharing.map(row => <li key={`${row.id}:${row.recipient}:${row.purpose}`}>
          {recipientLabels[row.recipient][lang]} · {purposeLabels[row.purpose][lang]} · v{row.version} · {sharingLabels[row.status][lang]}
          {row.requested.length > 0 && <span> · {ja ? '同意の対象' : 'Consent scope'} {row.requested.map(field => fieldLabels[field][lang]).join(', ')}</span>}
          {' · '}{row.permitted.map(field => fieldLabels[field][lang]).join(', ') || noShare}
        </li>)}</ul> : <p>{noShare}</p>}
        <p className="muted">{ja ? '同意と権限に基づくプレビューです。ここから送信は行いません。' :
          'This preview applies consent and access rules. It sends nothing.'}</p>
      </div>
    </section>
    <section className="surface summary-section summary-changes">
      <h2>{ja ? 'このセッションの操作前後' : 'Before and after in this session'}</h2>
      <p>{ja ? '初期状態と、振り返りを開いた時点の状態を比較します。' : 'Compare the initial state with the state at the time you opened this review.'}</p>
      <div className="golden-grid">{caseComparisons.map(item => <div className="well" key={item.key}
        data-testid="live-comparison" data-comparison={item.key} data-changed={changed[item.key]}>
        <h3>{item.label[lang]}</h3>
        <dl><dt>{ja ? '操作前' : 'Before'}</dt><dd>{changeRows[item.key][0]}</dd>
          <dt>{ja ? '現在' : 'Current'}</dt><dd>{changeRows[item.key][1]}</dd></dl>
        <p className="muted">{changed[item.key] ? (ja ? '変更あり' : 'Changed') : (ja ? '変更なし' : 'Unchanged')}</p>
      </div>)}</div>
      <details className="recorded-link">
        <summary>{ja ? '収録済みの前後スクリーンショット' : 'Recorded before and after screenshots'}</summary>
        <p>{ja ? '別途操作して収録したv0.5の架空ケースです。上の比較は、今のセッションから作成しています。' :
          'These screenshots show a separately recorded v0.5 walkthrough. The comparison above comes from your current session.'}</p>
        {caseComparisons.map(item => {
          const step = tourSteps.find(example => example.id === item.tour)!;
          const details = tutorialContent[step.id];
          return <section key={item.key}><h3>{item.label[lang]}</h3><p>{step.result[lang]}</p>
            <div className="golden-grid recorded-pictures">{(['before', 'after'] as const).map(side => {
              const url = comparisonUrl(step.id, lang, side);
              return <figure key={side}><figcaption>{details[side][lang]}</figcaption>
                <a href={url} target="_blank" rel="noreferrer"><img src={url} loading="lazy" alt={(side === 'before' ? step.beforeAlt : step.afterAlt)[lang]} /></a>
              </figure>;
            })}</div>
          </section>;
        })}
      </details>
    </section>
    <section className="surface summary-section">
      <h2>{ja ? '計画・架空観測・仮説と3Dの条件' : 'Plans, fictional observations, hypotheses and 3D conditions'}</h2>
      <p>{ja ? '今のセッションで確認できるのは画面上の計画、判断、同意です。後日の実施や効果はこのセッションで観測していません。' :
        'This session records the plan, decisions and consent shown on screen. It has no observations of later delivery or outcomes.'}</p>
      <p>{comparison.allowDelta ? (ja ? '同じ条件で段階を比較できます。' : 'Stages can be compared under matching conditions.') :
        (ja ? '計画と後日の架空観測は時点・値の種別が異なるため、並べて読むことができます。' :
          'The plan and later fictional observations differ in time and value type, so they can be read side by side.')}</p>
      <div className="summary-table"><table><thead><tr><th scope="col">{ja ? '状態' : 'State'}</th><th scope="col">3D</th></tr></thead>
        <tbody>{summary.current.map(node => <tr key={node.id}>
          <th scope="row">{stageLabels[node.context.stage][lang]}</th>
          <td>{node.view.coordinate ? (ja ? '固定の架空根拠で表示可能' : 'Available from fixed fictional evidence') :
            node.view.reasons.map(reason => plotReasons[reason][lang]).join(' ／ ')}</td>
        </tr>)}</tbody></table></div>
      {matchingExample && <details className="stage-details" data-testid="representative-follow-up">
        <summary>{ja ? '別に用意した架空のフォロー例' : 'Separate, fictional follow-up example'}</summary>
        <ul className="summary-dialogue">
          <li>{ja ? '本人「テンプレートは試しました。確保予定の時間は取れませんでした。」' : 'Worker: “I tried the template. The planned time was not available.”'}</li>
          <li>{ja ? '上司「締切週の担当と優先順位を見直します。」' : 'Supervisor: “I’ll revisit cover and priorities during deadline week.”'}</li>
          <li>{ja ? '部署「時間枠を提供できなかった理由を確認し、次の約束を見直します。」' :
            'Department: “We’ll check why the time was not provided and reconsider our commitment.”'}</li>
        </ul>
        <p>{ja ? '本人の試行と部署の未実施は別々に記録する想定です。' : 'The worker’s trial and the department’s undelivered commitment are separate observations in this example.'}</p>
      </details>}
    </section>
  </article>;
}
