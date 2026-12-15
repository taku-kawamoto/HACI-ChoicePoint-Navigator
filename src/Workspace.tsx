import { useLayoutEffect, useMemo, useState, type ReactNode, type RefObject } from 'react';
import { WorkspaceChrome, type InspectorTab } from './components/WorkspaceChrome';
import { GoalPanel } from './components/GoalPanel';
import { MapPanel } from './components/MapPanel';
import { ComparisonPanel, EvidencePanel } from './components/EvidencePanels';
import { FootholdPanel, RoleWorkspace, SharingPanel } from './components/DecisionPanels';
import { buildSharePreview, resetRoleState, serializeSharePreview,
  type Purpose, type Recipient, type ShareField, type ViewerRole } from './domain/access';
import { approveVersion, proposeFoothold } from './domain/foothold';
import { buildQuestionSet, defaultGoals, type Goal, type Language, type ScenarioRole } from './services/questions';
import { scenarioTrajectory, stageLabels, type Horizon } from './demo/trajectoryModel';
import { scenarioRoles, scenarios, workerId } from './demo/scenarios';
import { accessRecords, editOrganization, newPlan, recipientIds, recordDecision, recordGrant, setConditions, setSupport, updatePlan,
  type PlanState } from './demo/plan';
import { RoleGuide } from './components/RoleGuide';
import { HandsOnCoach } from './components/HandsOnCoach';
import { decisionLabels } from './components/CaseRecap';
import { checkComparable } from './domain/axis';
import type { CaseSession, ShareSelection } from './demo/caseRecap';

const defaultFields: ShareField[] = ['goal', 'milestone', 'reviewDate'];
const initialPlans = () => ({ nurse: newPlan('nurse'), hrbp: newPlan('hrbp'), development: newPlan('development') });
const person: Recipient = { id: workerId, role: 'worker' };

function saveFile(text: string, format: 'json' | 'markdown') {
  const blob = new Blob([text], { type: format === 'json' ? 'application/json' : 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = format === 'json' ? 'haci-share.json' : 'haci-share.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type RememberedWorkspace = {
  sessionId: string;
  active: ScenarioRole;
  goals: Goal[];
  plans: ReturnType<typeof initialPlans>;
  selection: ShareSelection;
};

export interface WorkspaceProps {
  lang: Language;
  onLanguage: (lang: Language) => void;
  onModes: () => void;
  guided?: boolean;
  remember?: RefObject<RememberedWorkspace | undefined>;
  captureSession: RefObject<CaseSession | null>;
  onRecap?: () => void;
}

export function Workspace({ lang, onLanguage, onModes, guided = false, remember, captureSession, onRecap }: WorkspaceProps) {
  const [sessionId, setSessionId] = useState(() => remember?.current?.sessionId ?? crypto.randomUUID());
  const [viewer, setViewer] = useState<ViewerRole>('worker');
  const [active, setActive] = useState<ScenarioRole>(() => remember?.current?.active ?? 'nurse');
  const [visibleRoles, setVisibleRoles] = useState<ScenarioRole[]>(['nurse', 'hrbp', 'development']);
  const [goals, setGoals] = useState<Goal[]>(() => remember?.current?.goals ?? defaultGoals);
  const [plans, setPlans] = useState(() => remember?.current?.plans ?? initialPlans());
  const [horizon, setHorizon] = useState<Horizon>('3m');
  const [selected, setSelected] = useState<string | null>('before');
  const [compareA, setCompareA] = useState('');
  const [compareB, setCompareB] = useState('');
  const [webgl, setWebgl] = useState(true);
  const [tab, setTab] = useState<InspectorTab>('evidence');
  const [recipient, setRecipient] = useState<Recipient | null>(() => remember?.current?.selection.recipient ?? null);
  const [purpose, setPurpose] = useState<Purpose>(() => remember?.current?.selection.purpose ?? 'development');
  const [viewPurpose, setViewPurpose] = useState<Purpose>('development');
  const [selectedFields, setSelectedFields] = useState(() => remember?.current?.selection.selectedFields ?? defaultFields);
  const [workspaceKey, setWorkspaceKey] = useState(0);

  useLayoutEffect(() => {
    if (remember) remember.current = { sessionId, active, goals, plans, selection: { recipient, purpose, selectedFields } };
  }, [sessionId, active, goals, plans, remember, recipient, purpose, selectedFields]);

  const state = plans[active];
  const proposal = state.proposal;

  useLayoutEffect(() => {
    captureSession.current = {
      sessionId, mode: guided ? 'auto' : 'hands-on', role: active, state, goals, webgl,
      selection: { recipient, purpose, selectedFields },
    };
  }, [sessionId, captureSession, guided, active, state, goals, webgl, recipient, purpose, selectedFields]);
  const scenario = scenarios[active];
  const gate = proposeFoothold(proposal);
  const approval = approveVersion(proposal, state.events);
  const approved = approval.status === 'approved';
  const plan = { caseId: proposal.caseId, workerId: proposal.policy.workerId, version: proposal.version, approved };
  const records = accessRecords(state, active, lang);
  const query = { plan, recipient, purpose, grants: state.grants, selectedFields };
  const preview = buildSharePreview(records, query);
  const questions = useMemo(() => buildQuestionSet(goals, active), [goals, active]);
  const allTracks = useMemo(() => Object.fromEntries(scenarioRoles.map(role => {
    const track = plans[role];
    const status = approveVersion(track.proposal, track.events).status;
    return [role, scenarioTrajectory(role, {
      approved: status === 'approved', ready: ['approved', 'ready_for_approval'].includes(status),
      personalCurrent: track.proposal.personalGoal === scenarios[role].personal.ja,
      organizationCurrent: track.proposal.organizationGoal === scenarios[role].organization.ja &&
        track.proposal.deliverable === scenarios[role].deliverable.ja && track.proposal.deadline === '2027-03-15' &&
        track.departmentRequirement === null,
      webgl,
    })];
  })) as Record<ScenarioRole, ReturnType<typeof scenarioTrajectory>>, [plans, webgl]);
  const trajectory = allTracks[active];
  const displayedTracks = [trajectory[0], ...visibleRoles.flatMap(role => allTracks[role].slice(1))];
  const evidence = trajectory.find(node => node.id === selected) ?? trajectory[0];
  const comparisonA = trajectory.find(node => node.id === compareA) ?? trajectory[2];
  const comparisonB = trajectory.find(node => node.id === compareB) ?? trajectory[3];

  function changePlan(transform: (current: PlanState) => PlanState) {
    setPlans(current => ({ ...current, [active]: transform(current[active]) }));
  }

  function selectScenario(role: ScenarioRole) {
    setActive(role);
    setVisibleRoles(current => current.includes(role) ? current : [...current, role]);
    setSelected('before');
    setCompareA('');
    setCompareB('');
    setRecipient(null);
  }

  function selectNode(id: string) {
    const node = displayedTracks.find(row => row.id === id) ?? trajectory.find(row => row.id === id);
    if (node && node.id !== 'before' && node.role !== active) selectScenario(node.role);
    setSelected(id);
    setTab('evidence');
  }

  function switchRole(role: ViewerRole) {
    setViewPurpose(viewer === 'worker' ? purpose : viewPurpose);
    setSelected(null);
    setCompareA('');
    setCompareB('');
    setRecipient(null);
    setPurpose('development');
    setSelectedFields(defaultFields);
    setWorkspaceKey(key => key + 1);
    setViewer(role);
    if (role === 'worker') setTab('foothold');
  }

  function reset() {
    setSessionId(crypto.randomUUID());
    setViewer('worker');
    setActive('nurse');
    setVisibleRoles(['nurse', 'hrbp', 'development']);
    setGoals(defaultGoals);
    setPlans(initialPlans());
    setSelected('before');
    setTab('evidence');
    setCompareA('');
    setCompareB('');
    setHorizon('3m');
    setRecipient(null);
    setPurpose('development');
    setViewPurpose('development');
    setSelectedFields(defaultFields);
    setWorkspaceKey(key => key + 1);
  }

  if (viewer !== 'worker') {
    const scope = { plan, recipient: { id: recipientIds[viewer], role: viewer }, purpose: viewPurpose, grants: state.grants };
    const { view } = resetRoleState(records, scope);
    const time = proposal.resources.find(resource => resource.id === 'time');
    const orgProposal = viewer !== 'manager' ? null : {
      version: proposal.version, organizationGoal: proposal.organizationGoal === scenario.organization.ja ? scenario.organization[lang] : proposal.organizationGoal,
      deliverable: proposal.deliverable === scenario.deliverable.ja ? scenario.deliverable[lang] : proposal.deliverable,
      deadline: proposal.deadline, reviewAt: proposal.reviewAt, requirement: state.departmentRequirement ?? scenario.requirement[lang],
      hours: time?.quantity ?? 0, confirmsTime: Boolean(time?.confirmedBy), outsideWorkHours: state.variant === 'conflict',
    };
    return <WorkspaceChrome lang={lang} onLanguage={onLanguage} onModes={onModes} guided={guided} onReset={reset} mode="preview" tab={tab} onTab={setTab}
      left={null} graph={null} comparison={null} guide={<RoleGuide lang={lang} />}
      inspector={<RoleWorkspace lang={lang} role={viewer} fields={view.fields} proposal={orgProposal}
        approved={approval.organizationApproved} canApprove={approval.status === 'ready_for_approval'} onRole={switchRole}
        onApprove={() => changePlan(current => recordDecision(current, 'organization', 'approve'))}
        onEdit={fields => changePlan(current => editOrganization(current, {
          ...fields, organizationGoal: fields.organizationGoal === scenario.organization[lang] ? scenario.organization.ja : fields.organizationGoal,
          deliverable: fields.deliverable === scenario.deliverable[lang] ? scenario.deliverable.ja : fields.deliverable,
        }))} />}
    />;
  }

  const personal = proposal.personalGoal === scenario.personal.ja ? scenario.personal[lang] : proposal.personalGoal;
  const organizational = proposal.organizationGoal === scenario.organization.ja ? scenario.organization[lang] : proposal.organizationGoal;
  const deliverable = proposal.deliverable === scenario.deliverable.ja ? scenario.deliverable[lang] : proposal.deliverable;
  const languageIsJapanese = lang === 'ja';
  const inspector = tab === 'evidence' ?
    <EvidencePanel key={evidence.id} lang={lang} node={evidence} aspiration={personal}
      demand={state.departmentRequirement ?? scenario.requirement[lang]} onBefore={() => setSelected('before')} />
    : tab === 'foothold' ?
      <FootholdPanel lang={lang} state={state} gate={gate} approval={approval} choice={scenario.choice[lang]}
        personal={personal} organizational={organizational} personalValue={scenario.personalValue[lang]}
        organizationalValue={scenario.organizationValue[lang]} deliverable={deliverable} beyond={scenario.beyond[lang]}
        onConditions={variant => changePlan(current => setConditions(current, active, variant))}
        onDecision={action => changePlan(current => recordDecision(current, 'worker', action))}
        onNewVersion={() => changePlan(current => updatePlan(current, {}))} onViewOrg={() => switchRole('manager')} />
      : <SharingPanel key={workspaceKey} lang={lang} state={state} approved={approved} recipient={recipient} purpose={purpose}
        selected={selectedFields} shareView={preview} reason={preview.reason} onRecipient={role =>
          setRecipient(role ? { id: recipientIds[role], role } : null)} onPurpose={setPurpose}
        onFields={setSelectedFields} onGrant={status => {
          if (recipient && (status === 'revoked' || approved)) {
            changePlan(current => recordGrant(current, recipient, purpose, selectedFields, status));
          }
        }} onSupport={(choices, reason) => changePlan(current => setSupport(current, choices, new Date().toISOString(), reason))}
        onView={switchRole} onExport={format => {
          const exportText = serializeSharePreview(records, query, format);
          if (!guided && exportText) saveFile(exportText, format);
        }} />;

  const workbench = (preface?: ReactNode) => <WorkspaceChrome preface={preface} lang={lang} onLanguage={onLanguage} onModes={onModes} guided={guided} onReset={reset} onRecap={onRecap} tab={tab} onTab={setTab}
    left={<GoalPanel key={workspaceKey} lang={lang} goals={goals} questions={questions} updateGoals={updated => {
      setGoals(updated);
      setPlans(current => ({
        nurse: updatePlan(current.nurse, {}),
        hrbp: updatePlan(current.hrbp, {}),
        development: updatePlan(current.development, {}),
      }));
    }} />}
    graph={<MapPanel lang={lang} roles={visibleRoles} active={active} selectRole={selectScenario}
      filter={role => setVisibleRoles(current => current.includes(role) ? current.filter(item => item !== role) : [...current, role])}
      nodes={displayedTracks} horizon={horizon} selectHorizon={setHorizon} selected={selected ?? 'before'}
      selectNode={selectNode} availability={setWebgl} />}
    inspector={<>
      <label className="field">{languageIsJapanese ? '権限プレビュー' : 'Role preview'}
        <select data-demo-target="worker-role-select" value={person.role} onChange={event => switchRole(event.target.value as ViewerRole)}>
          <option value="worker">{languageIsJapanese ? '本人' : 'Worker'}</option><option value="manager">{languageIsJapanese ? '直属上司' : 'Direct manager'}</option>
          <option value="hr">HR</option><option value="nurse">{languageIsJapanese ? '産業保健師' : 'Occupational health nurse'}</option>
          <option value="internal_ai">{languageIsJapanese ? '社内AI' : 'Internal AI'}</option><option value="personal_ai">Personal AI</option>
        </select>
      </label>
      {inspector}
    </>}
    guide={<RoleGuide lang={lang} />}
    comparison={<ComparisonPanel lang={lang} rows={trajectory} a={comparisonA} b={comparisonB} selectA={setCompareA}
      selectB={setCompareB} onInspect={selectNode} webgl={webgl} />}
  />;
  if (guided) return workbench();
  const allowDelta = checkComparable(comparisonA.context, comparisonB.context).allowDelta;
  return <HandsOnCoach lang={lang} onTab={setTab} results={[
    questions[0].prompt[lang],
    `v${proposal.version} · ${decisionLabels[approval.status][lang]}`,
    preview.status === 'ready' ? Object.keys(preview.fields).join(', ') : (languageIsJapanese ? '共有項目なし' : 'No shared fields'),
    `${horizon} · ${stageLabels[evidence.context.stage][lang]}`,
    allowDelta ? (languageIsJapanese ? '段階を比較可能' : 'Comparable stages') : (languageIsJapanese ? '並置のみ' : 'Side by side only'),
  ]}>{workbench}</HandsOnCoach>;
}
