import { useState } from 'react';
import type { AccessView, Purpose, Recipient, ShareField, ViewerRole } from '../domain/access';
import { shareFields } from '../domain/access';
import type { ApprovalEvent, ApprovalResult, FootholdEvaluation } from '../domain/foothold';
import { recipientLabels, type OrganizationEdit, type PlanState } from '../demo/plan';
import { supportCatalog, type Conditions, type Support } from '../demo/scenarios';
import type { Language } from '../services/questions';

export function FootholdPanel({
  lang, state, gate, approval, personal, organizational, personalValue, organizationalValue, deliverable, beyond, choice,
  onConditions, onDecision, onNewVersion, onViewOrg,
}: {
  lang: Language; state: PlanState; gate: FootholdEvaluation; approval: ApprovalResult; personal: string;
  organizational: string; personalValue: string; organizationalValue: string; deliverable: string; beyond: string; choice: string;
  onConditions: (conditions: Conditions) => void; onDecision: (action: ApprovalEvent['action']) => void;
  onNewVersion: () => void; onViewOrg: () => void;
}) {
  const ja = lang === 'ja';
  const { proposal } = state;
  const status = approval.status;
  const banner = status === 'approved' ? (ja ? '双方が同じ版を承認' : 'Both parties approved this revision') :
    status === 'invalid_conflict' ? (ja ? '条件が衝突・未成立' : 'Conflicting condition') :
    status === 'conditional_missing_resource' ? (ja ? '条件付き・資源未確認' : 'Conditional · resource unconfirmed') :
    status === 'ready_for_approval' ? (ja ? '承認待ち' : 'Ready for approval') :
    ({ revoked: ja ? '撤回済み' : 'Revoked', held: ja ? '保留' : 'On hold', rejected: ja ? '却下' : 'Rejected',
      revision_requested: ja ? '修正提案あり' : 'Revision requested' })[status];
  return <div className="inspector-stack">
    <div className="chips"><span data-demo-target="foothold-status" data-status={status} className={status === 'approved' ? 'badge green' : 'badge amber'}>{banner}</span>
      <span className="badge" data-demo-target="foothold-version">v{proposal.version}</span></div>
    <h3>{ja ? '本人の希望と部署提案' : 'Personal aim and department proposal'}</h3>
    <div className="plan-values">
      <div className="well"><strong>Personal After</strong><p>{personal}</p><p className="muted">{personalValue}</p></div>
      <div className="well"><strong>Organizational After</strong><p>{organizational}</p><p className="muted">{organizationalValue}</p></div>
    </div>
    <div className="well"><strong>Choice Point / Foothold</strong><p>{choice}</p>
      <dl><dt>{ja ? '成果物' : 'Deliverable'}</dt><dd>{deliverable}</dd>
        <dt>{ja ? '期限・振り返り' : 'Deadline / review'}</dt><dd>{proposal.deadline} / {proposal.reviewAt}</dd>
        <dt>{ja ? '本人の必須条件' : 'Worker requirement'}</dt><dd>{ja ? '勤務時間内で実施' : 'Activities during work hours'}</dd>
        <dt>{ja ? '確認主体' : 'Resource authority'}</dt><dd>{ja ? '直属上司・部署責任者' : 'Manager / department lead'}</dd></dl>
      <ul>{proposal.resources.map(resource => <li key={resource.id}>{resource.id === 'time'
        ? (ja ? `学習枠 週${resource.quantity}時間` : `Protected learning time · ${resource.quantity}h/week`)
        : resource.id === 'material' ? (ja ? '架空教材・非機密データ' : 'Synthetic sample / training material')
        : (ja ? '部署のレビュー担当者' : 'Department reviewer')} · {resource.confirmedBy ? (ja ? '確認済み' : 'Confirmed') : (ja ? '未確認' : 'Unconfirmed')}</li>)}</ul>
      {gate.reasons.length > 0 && <p className="muted">{gate.reasons.join(' / ')}</p>}
      <label className="field">{ja ? '対照シナリオを選択' : 'Compare condition examples'}
        <select data-demo-target="conditions" value={state.variant} onChange={event => onConditions(event.target.value as Conditions)}>
          <option value="ready">{ja ? 'すべて確認済み' : 'All conditions confirmed'}</option>
          <option value="missing">{ja ? '学習枠の確約なし' : 'Learning time unconfirmed'}</option>
          <option value="conflict">{ja ? '勤務時間外の活動と衝突' : 'Conflicts with work-hours condition'}</option>
        </select>
      </label>
    </div>
    <p className="muted"><strong>Beyond</strong> · {beyond}</p>
    <div className="actions">
      {status === 'ready_for_approval' && <button type="button" className="primary" data-demo-target="worker-approve" disabled={approval.workerApproved}
        onClick={() => onDecision('approve')}>{approval.workerApproved ? (ja ? '本人承認済み' : 'Worker approved') :
        (ja ? '本人として承認' : 'Approve as worker')}</button>}
      {status === 'ready_for_approval' && <button type="button" data-demo-target="open-organization" onClick={onViewOrg}>{ja ? '組織の折衝画面を開く' : 'Open organization workspace'}</button>}
      {status === 'approved' && <button type="button" onClick={() => onDecision('revoke')}>{ja ? '合意を撤回' : 'Withdraw agreement'}</button>}
      {(['ready_for_approval', 'conditional_missing_resource', 'invalid_conflict'] as const).some(value => status === value) &&
        (['hold', 'reject', 'revise'] as const).map((action, i) =>
        <button type="button" className="quiet" key={action} onClick={() => onDecision(action)}>
          {(ja ? ['保留', '却下', '修正を求める'] : ['Hold', 'Reject', 'Request revision'])[i]}
        </button>)}
      {!['approved', 'ready_for_approval'].includes(status) && <button type="button" onClick={onNewVersion}>{ja ? '新しい版を作成' : 'Create new revision'}</button>}
    </div>
  </div>;
}

const fieldLabels: Record<ShareField, [string, string]> = {
  goal: ['目標', 'Goal'], milestone: ['マイルストーン', 'Milestone'], deliverable: ['成果物', 'Deliverable'],
  resource: ['提供資源', 'Resources'], conditions: ['条件', 'Conditions'], reviewDate: ['振り返り日', 'Review date'],
  followUp: ['支援主体', 'Follow-up'],
};

export function SharingPanel({
  lang, state, approved, recipient, purpose, selected, shareView, reason, onRecipient, onPurpose, onFields, onGrant,
  onSupport, onView, onExport,
}: {
  lang: Language; state: PlanState; approved: boolean; recipient: Recipient | null; purpose: Purpose; selected: ShareField[];
  shareView: AccessView; reason: string | null; onRecipient: (role: ViewerRole | null) => void; onPurpose: (v: Purpose) => void;
  onFields: (v: ShareField[]) => void; onGrant: (status: 'approved' | 'revoked') => void;
  onSupport: (choices: Support[], reason: string | null) => void; onView: (role: ViewerRole) => void;
  onExport: (format: 'json' | 'markdown') => void;
}) {
  const ja = lang === 'ja';
  const [supportReason, setSupportReason] = useState('');
  return <div className="inspector-stack">
    <div className="chips"><h3>{ja ? '選択型フォローアップ' : 'Choose follow-up support'}</h3><span className="badge" data-demo-target="share-version" data-testid="sharing-revision">v{state.proposal.version}</span></div>
    <p className="muted">{ja ? '支援の変更は新しい計画版に記録します。指標の値や本人の目標には加算しません。' :
      'Support changes version the plan. They leave goal priorities and index values intact.'}</p>
    <label className="field">{ja ? '変更理由（任意）' : 'Reason for changes (optional)'}
      <input value={supportReason} onChange={event => setSupportReason(event.target.value)} maxLength={120} />
    </label>
    <div className="checkbox-grid">{(Object.keys(supportCatalog) as Support[]).map(id => <label key={id}>
      <input type="checkbox" data-demo-target={`support-${id}`} checked={state.supports.includes(id)} onChange={() =>
        onSupport(state.supports.includes(id) ? state.supports.filter(support => support !== id) : [...state.supports, id],
          supportReason || null)} />{supportCatalog[id].label[lang]}
    </label>)}</div>
    <button type="button" className="quiet" onClick={() => onSupport([], supportReason || null)}>
      {ja ? '追加支援を使わない' : 'Decline additional support'}
    </button>
    {state.supports.map(support => <div className="well" key={support} data-demo-target={`support-card-${support}`}>
      <strong>{supportCatalog[support].label[lang]}</strong><p>{supportCatalog[support].work[lang]}</p>
      <p className="muted">{supportCatalog[support].resource[lang]}</p>
    </div>)}
    <h3 data-demo-target="sharing-heading">{ja ? '同意と共有のプレビュー' : 'Consent and share preview'}</h3>
    <p className="muted">{ja ? '宛先・利用目的・計画版・選んだ項目で共有を制限します。健康相談データは対象外です。' :
      'Sharing is scoped to a recipient, purpose, version and selected fields. Health consultation data is outside this workspace.'}</p>
    <label className="field">{ja ? '共有相手' : 'Recipient'}
      <select data-demo-target="share-recipient" value={recipient?.role ?? ''} onChange={event => onRecipient(event.target.value as ViewerRole || null)}>
        <option value="">{ja ? '宛先未選択' : 'No recipient selected'}</option>
        {(Object.keys(recipientLabels) as ViewerRole[]).filter(role => role !== 'worker').map(role =>
          <option key={role} value={role}>{recipientLabels[role][lang]}</option>)}
      </select>
    </label>
    <label className="field">{ja ? '目的' : 'Purpose'}
      <select data-demo-target="share-purpose" value={purpose} onChange={event => onPurpose(event.target.value as Purpose)}>
        <option value="development">{ja ? '育成計画' : 'Development plan'}</option>
        <option value="follow_up">{ja ? 'フォローアップ' : 'Follow-up'}</option>
      </select>
    </label>
    <div data-demo-target="share-fields" data-selected={selected.join(',')} className="checkbox-grid" role="group" aria-label={ja ? '共有項目' : 'Share fields'}>{shareFields.map(field =>
      <label key={field}><input type="checkbox" checked={selected.includes(field)} onChange={() =>
        onFields(selected.includes(field) ? selected.filter(item => item !== field) : [...selected, field])} />{fieldLabels[field][ja ? 0 : 1]}</label>
    )}</div>
    <div className="actions">
      <button type="button" data-demo-target="grant-share" disabled={!approved || !recipient || selected.length === 0} onClick={() => onGrant('approved')}>
        {ja ? 'この項目の共有に同意' : 'Grant consent for selected fields'}
      </button>
      <button type="button" disabled={!recipient} onClick={() => onGrant('revoked')}>{ja ? '共有を撤回' : 'Revoke sharing'}</button>
    </div>
    <div className="well" data-demo-target="share-json" data-fields={Object.keys(shareView.fields).join(',')} aria-label={ja ? '共有JSONの確認' : 'Share JSON preview'}>
      {reason ? <p>{!recipient ? (ja ? '共有相手を選んでください。' : 'Choose a recipient.') :
        (ja ? '要件を満たす共有承認がありません。' : 'There is no sharing authorization for these fields.')}</p>
        : <pre>{JSON.stringify(shareView.fields, null, 2)}</pre>}
    </div>
    <div className="actions">
      <button type="button" data-demo-target="download-json" disabled={!!reason} onClick={() => onExport('json')}>JSON</button>
      <button type="button" data-demo-target="download-markdown" disabled={!!reason} onClick={() => onExport('markdown')}>Markdown</button>
      <button type="button" data-demo-target="open-role-preview" disabled={!recipient} onClick={() => recipient && onView(recipient.role)}>
        {ja ? '権限プレビューを開く' : 'Open role preview'}
      </button>
    </div>
    {state.supportHistory.length > 0 && <details><summary>{ja ? '支援の変更履歴' : 'Support change history'}</summary>
      <ul>{state.supportHistory.map((entry, index) => <li key={index}>{entry.at.slice(0, 10)} · v{entry.before} → v{entry.after} ·
        {' '}{entry.choices.map(support => supportCatalog[support].label[lang]).join(', ') || '—'}{entry.reason ? ` · ${entry.reason}` : ''}</li>)}</ul></details>}
  </div>;
}

export function RoleWorkspace({ lang, role, fields, proposal, approved, onRole, onApprove, onEdit, canApprove }: {
  lang: Language; role: ViewerRole; fields: AccessView['fields']; proposal: (OrganizationEdit & { version: number }) | null; approved: boolean; canApprove: boolean;
  onRole: (role: ViewerRole) => void; onApprove: () => void;
  onEdit: (change: OrganizationEdit) => void;
}) {
  const ja = lang === 'ja';
  return <div className="inspector-stack">
    <div className="inspector-stack" data-demo-target="role-capture">
    <label className="field">{ja ? '権限プレビュー' : 'Role preview'}
      <select data-demo-target="role-select" value={role} onChange={event => onRole(event.target.value as ViewerRole)}>
        {(Object.keys(recipientLabels) as ViewerRole[]).map(id => <option value={id} key={id}>{recipientLabels[id][lang]}</option>)}
      </select>
    </label>
    <p className="muted">{ja ? '架空ケースで許可された項目を表示しています。' : 'This fictional view presents authorized fields.'}</p>
    <button type="button" className="quiet" data-demo-target="return-worker" onClick={() => onRole('worker')}>{ja ? '本人に戻る' : 'Return to worker'}</button>
    <div data-demo-target="role-fields" data-fields={Object.keys(fields).join(',')}>
      {Object.keys(fields).length > 0 ? <pre className="well" aria-label={ja ? '許可済みフィールド' : 'Authorized fields'}>{JSON.stringify(fields, null, 2)}</pre> :
        <p className="well" data-demo-target="role-no-fields">{ja ? '閲覧できる共有項目はありません。' : 'No shared fields are available.'}</p>}
    </div>
    </div>
    {proposal && role === 'manager' && <>
      <div className="chips"><h3>{ja ? '部署の折衝' : 'Department negotiation'}</h3><span data-demo-target="role-revision" className="badge">v{proposal.version}</span></div>
      <form className="well" key={proposal.version} onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        onEdit({ organizationGoal: String(data.get('organizationGoal')), deliverable: String(data.get('deliverable')),
          deadline: String(data.get('deadline')), reviewAt: String(data.get('reviewAt')), requirement: String(data.get('requirement')),
          hours: Number(data.get('hours')), confirmsTime: data.has('confirmsTime'), outsideWorkHours: data.has('outsideWorkHours') });
      }}>
        <label className="field">{ja ? '部署の期待' : 'Department aim'}<input name="organizationGoal" defaultValue={proposal.organizationGoal} maxLength={160} required /></label>
        <label className="field">{ja ? '成果物' : 'Deliverable'}<input name="deliverable" defaultValue={proposal.deliverable} maxLength={160} required /></label>
        <label className="field">{ja ? '期限' : 'Deadline'}<input type="date" name="deadline" defaultValue={proposal.deadline} required /></label>
        <label className="field">{ja ? '振り返り日' : 'Review date'}<input type="date" name="reviewAt" defaultValue={proposal.reviewAt} required /></label>
        <label className="field">{ja ? '必要な能力・学習内容' : 'Skills or learning required'}
          <input name="requirement" defaultValue={proposal.requirement} maxLength={160} required /></label>
        <label className="field">{ja ? '学習枠・週あたり時間' : 'Learning time per week'}
          <input type="number" name="hours" min={0.25} max={40} step={0.25} defaultValue={proposal.hours} required /></label>
        <label className="check-line"><input type="checkbox" name="confirmsTime" defaultChecked={proposal.confirmsTime} />
          {ja ? '部署が学習枠を確約する' : 'Department confirms the allocation'}</label>
        <label className="check-line"><input type="checkbox" name="outsideWorkHours" defaultChecked={proposal.outsideWorkHours} />
          {ja ? '勤務時間外の活動を求める' : 'Participation outside work hours is required'}</label>
        <button type="submit">{ja ? '新しい提案版に保存' : 'Save as new revision'}</button>
      </form>
      <button className="primary" type="button" data-demo-target="organization-approve" disabled={approved || !canApprove} onClick={onApprove}>
        {approved ? (ja ? '部署承認済み' : 'Department approved') : (ja ? '部署としてこの版を承認' : 'Approve this revision as department')}
      </button>
    </>}
  </div>;
}
