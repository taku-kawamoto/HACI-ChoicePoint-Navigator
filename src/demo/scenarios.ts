import type { FootholdInput } from '../domain/foothold';
import type { Localized, ScenarioRole } from '../services/questions';

const t = (ja: string, en: string): Localized => ({ ja, en });
export const caseId = 'development-demo-01';
export const workerId = 'case-worker';
export const managerId = 'department-lead';
export const scenarioRoles = ['nurse', 'hrbp', 'development'] as const;
export const roleColors: Record<ScenarioRole, string> = {
  nurse: '#62d8bf', hrbp: '#82b7ff', development: '#bd98f6',
};

export const scenarios = {
  nurse: {
    title: t('月次集計の見える化', 'Make monthly reporting visible'),
    setting: t('産業保健チーム', 'Occupational health team'),
    choice: t('非機密サンプルを使った集計の可視化を、小さく試す。', 'Pilot a reporting view using a non-sensitive sample.'),
    personal: t('データ分析を学び、他の業務でも再利用できる形にする。', 'Practice data analysis and make the work reusable.'),
    organization: t('月次集計の手順を明確にし、引き継げる状態にする。', 'Make the monthly reporting process easier to hand over.'),
    personalValue: t('分析の実務経験と再利用できる学習資産', 'Hands-on analysis and reusable learning assets'),
    organizationValue: t('月次報告の引き継ぎ用テンプレート', 'A reusable monthly reporting template'),
    deliverable: t('架空データによる集計テンプレートと作業メモ', 'A reporting template and process note using fictional data'),
    beyond: t('レビューで利用可能と判断されれば、別チームの集計に展開する機会を検討する。', 'If review supports reuse, explore applying the template to another team.'),
    requirement: t('集計設計、可視化、成果物レビュー', 'Report design, visualization and artifact review'),
    observed: t('架空の作業メモと初回レビューの記録を確認した。', 'The fictional work note and initial review were recorded.'),
    milestone: t('3か月でテンプレート試作、6か月で再利用を検討', 'Prototype at 3 months and consider reuse at 6 months'),
  },
  hrbp: {
    title: t('育成面談の進行を試す', 'Pilot a development conversation'),
    setting: t('HRビジネスパートナー部門', 'HR business partner team'),
    choice: t('架空の職務ケースで、育成面談の進行表を試す。', 'Pilot a development conversation guide with a synthetic job case.'),
    personal: t('現場と目標をすり合わせる面談技術を学ぶ。', 'Learn to align development goals with a business team.'),
    organization: t('育成面談の進行を引き継ぎやすくする。', 'Make development conversations easier to repeat and hand over.'),
    personalValue: t('対話設計の実践とレビュー機会', 'Practice in conversation design with review'),
    organizationValue: t('社内で検討できる育成面談の進行表', 'A reusable development conversation guide'),
    deliverable: t('架空ケースの面談進行表と振り返りメモ', 'A conversation guide and reflection for one synthetic case'),
    beyond: t('本人と部署の双方が希望すれば、別部門でも試す。', 'If both sides choose to continue, explore a second department.'),
    requirement: t('対話設計、現場との調整、育成制度の理解', 'Conversation design, stakeholder alignment and development policy literacy'),
    observed: t('架空ケースで進行表を一度だけレビューした。', 'One review of the guide was recorded for a synthetic case.'),
    milestone: t('3か月で進行表を試作、6か月で試行の選択を確認', 'Draft a guide at 3 months and review pilot options at 6 months'),
  },
  development: {
    title: t('学習ワークショップを組み立てる', 'Design a learning workshop'),
    setting: t('組織・人材開発チーム', 'Organization and talent development team'),
    choice: t('短いワークを組み立て、架空ケースの参加者役で試す。', 'Build a short workshop and try it with a synthetic participant case.'),
    personal: t('ワークショップ設計と進行の経験を得たい。', 'Gain experience designing and facilitating a workshop.'),
    organization: t('学習セッションに再利用できる教材を用意する。', 'Create material that can be reused in learning sessions.'),
    personalValue: t('ファシリテーション設計の学習とフィードバック', 'Practice and feedback on facilitation design'),
    organizationValue: t('再利用可能なワークの試作', 'A reusable workshop pilot'),
    deliverable: t('ワークシート試作と進行ノート', 'A draft worksheet and facilitation notes'),
    beyond: t('実施枠と運営責任者が確定すれば、次の学習会を検討する。', 'If a session and owner are confirmed, explore a subsequent workshop.'),
    requirement: t('学習設計、進行、成果物の再利用', 'Learning design, facilitation and material reuse'),
    observed: t('架空のワークシートを実演し、進行ノートを作成した。', 'The fictional worksheet was demonstrated and facilitation notes were prepared.'),
    milestone: t('3か月で教材試作、6か月でレビュー', 'Prototype materials at 3 months and review at 6 months'),
  },
} satisfies Record<ScenarioRole, Record<string, Localized>>;

export const supportCatalog = {
  self: { label: t('自己管理', 'Self-management'), work: t('勤務内の振り返り時間に試作メモを読み返し、次の工夫を1点記録。', 'Review the pilot notes during protected work time and record one next adjustment.'), resource: t('本人用の振り返りテンプレート', 'Private reflection checklist') },
  personal_ai: { label: t('Personal AI', 'Personal AI'), work: t('本人が選んだ承認済みマイルストーンで質問を整理する想定。', 'Simulate organizing questions using a selected, approved milestone.'), resource: t('持出可能と確認された計画項目', 'Plan fields verified for portability') },
  internal_ai: { label: t('社内・部署AI', 'Internal / Department AI'), work: t('部署のサンプル教材・手順を整理し、学習候補を示す。', 'Organize sample department materials and suggest learning options.'), resource: t('社内教材と非機密の業務手順', 'Internal training and non-sensitive process notes') },
  nurse: { label: t('産業保健師', 'Occupational health nurse'), work: t('本人の希望に沿い、任意の面談で作業負荷の条件を見直す。', 'Review workload conditions in a voluntary conversation if the worker chooses.'), resource: t('任意の振り返り面談枠', 'Optional follow-up slot') },
  manager: { label: t('直属上司', 'Direct manager'), work: t('勤務時間内の試作枠と成果物のレビュー担当を割り当てる。', 'Schedule pilot time during work hours and assign an artifact reviewer.'), resource: t('勤務時間内の枠とレビュー担当', 'Protected work time and a reviewer') },
  hr: { label: t('HR・メンター', 'HR / Mentor'), work: t('成果物のレビュー後に、メンタリングや社内公募の候補を案内する。', 'After artifact review, suggest mentoring or internal assignments.'), resource: t('メンターと社内の育成制度案内', 'Mentor access and internal program guidance') },
};
export type Support = keyof typeof supportCatalog;
export type Conditions = 'ready' | 'missing' | 'conflict';

export function sampleProposal(role: ScenarioRole, version: number, variant: Conditions): FootholdInput {
  const scenario = scenarios[role];
  return {
    caseId, version, personalGoal: scenario.personal.ja, organizationGoal: scenario.organization.ja,
    personalValue: scenario.personalValue.ja, organizationalValue: scenario.organizationValue.ja,
    deadline: '2027-03-15', reviewAt: '2027-03-29', deliverable: scenario.deliverable.ja,
    policy: { workerId, organizationApproverIds: [managerId], requiredResourceIds: ['time', 'material', 'reviewer'],
      requiredConstraintIds: ['within-work-hours'] },
    constraints: [{
      id: 'within-work-hours', status: variant === 'conflict' ? 'conflict' : 'satisfied', confirmedBy: workerId,
    }],
    resources: [
      { id: 'time', label: 'Protected time', ownerId: managerId, quantity: 2, unit: 'hours/week',
        confirmedBy: variant === 'missing' ? undefined : managerId },
      { id: 'material', label: 'Synthetic sample or training material', ownerId: managerId, quantity: 1,
        unit: 'set', confirmedBy: managerId },
      { id: 'reviewer', label: 'Department reviewer', ownerId: managerId, quantity: 1,
        unit: 'person', confirmedBy: managerId },
    ],
  };
}
