import type { Localized } from '../services/questions';

export type TutorialPaneId = 'goals' | 'trajectory' | 'inspector' | 'comparison';

export type TutorialFlow = {
  input: Localized;
  operation: Localized;
  output: Localized;
};

export type TutorialStepContent = {
  pane: TutorialPaneId;
  purpose: Localized;
  action: Localized;
  before: Localized;
  after: Localized;
  flow: TutorialFlow;
};

const text = (ja: string, en: string): Localized => ({ ja, en });

export const tutorialOverview: {
  title: Localized;
  purpose: Localized;
  flow: TutorialFlow;
  layoutNote: Localized;
} = {
  title: text('この画面で、何を決める？', 'What will you decide here?'),
  purpose: text(
    '本人の「学びたい」と部署の「任せたい」を並べ、試せる仕事と共有する情報を決めます。',
    'Bring a worker’s learning goal and a department’s needs together to choose a task to try and what information to share.',
  ),
  flow: {
    input: text('本人の希望＋部署の条件', 'Worker’s goals + department conditions'),
    operation: text('根拠を確かめ、双方で合意', 'Check evidence and agree together'),
    output: text('試す計画＋共有範囲', 'A plan to try + sharing limits'),
  },
  layoutNote: text(
    '画面を分けて、希望・候補・判断・比較を見比べます。広い画面では左・中央・右・下、スマートフォンでは縦に並びます。',
    'Separate panes keep goals, options, decisions and comparisons in view. They sit left, center, right and below on a wide screen, and stack on a phone.',
  ),
};

export const tutorialPanes: readonly {
  id: TutorialPaneId;
  title: Localized;
  description: Localized;
}[] = [
  {
    id: 'goals',
    title: text('本人の目標', 'Worker goals'),
    description: text(
      '希望と回答を置く欄です。優先順位を変えると、聞く質問が変わります。',
      'Set priorities and enter an answer. Changing the priority order changes the next question.',
    ),
  },
  {
    id: 'trajectory',
    title: text('キャリア軌道マップ', 'Career trajectory map'),
    description: text(
      '架空ケースの現状・希望・計画・観測を並べます。点を選ぶと、その根拠を確認できます。値は未校正です。',
      'Explore the fictional case’s present state, goals, plans and observations. Select a point to inspect its evidence. Values are uncalibrated.',
    ),
  },
  {
    id: 'inspector',
    title: text('根拠と意思決定', 'Evidence & decisions'),
    description: text(
      '選んだ点の根拠を読み、必要な資源・条件・双方の承認・共有先を確認する欄です。',
      'Read the selected point’s evidence, check resources and conditions, then review both parties’ approval and sharing choices.',
    ),
  },
  {
    id: 'comparison',
    title: text('項目別比較・分布', 'Item comparison and distributions'),
    description: text(
      'AとBに選んだ状態を表で並べます。計画と観測を区別し、差を比較できる条件も確認します。',
      'Put states A and B side by side. Distinguish plans from observations and check whether their differences can be compared.',
    ),
  },
];

export const tutorialContent: Readonly<Record<string, TutorialStepContent>> = {
  'goal-priority': {
    pane: 'goals',
    purpose: text('面談で今いちばん話したいことから、質問を始める。', 'Start the conversation with what matters most to the worker now.'),
    action: text(
      '「本人の目標」で「ウェルビーイング」の ↑ を押します。',
      'In Worker goals, press ↑ beside Wellbeing.',
    ),
    before: text('学習資産が先頭。質問は再利用したい知識・手順について。', 'Learning assets comes first. The question asks about reusable knowledge or processes.'),
    after: text('ウェルビーイングが先頭。質問が、続けられる働き方を尋ねる内容に変わる。', 'Wellbeing comes first. The question changes to working conditions that support continued effort.'),
    flow: {
      input: text('本人の優先順位', 'Worker’s priorities'),
      operation: text('順番を上げる', 'Move a goal up'),
      output: text('最初の質問が変わる', 'The first question changes'),
    },
  },
  'evidence-confirmation': {
    pane: 'goals',
    purpose: text('模擬AIの候補が、本人の言葉に合うか確かめる。', 'Check whether the mock AI’s candidate matches the worker’s words.'),
    action: text(
      '「本人の目標」の振り返り欄で「本人として例文を確認」を押します。',
      'In the Reflection area of Worker goals, press Confirm this sample as worker.',
    ),
    before: text('例文の根拠候補とタグを選択済み。本人の確認はまだ。', 'The sample candidate and tag are selected. Worker confirmation is pending.'),
    after: text('例文が「確認済み」になる。この確認では3Dの点は変わらない。', 'The sample is marked confirmed. This confirmation does not change the 3D points.'),
    flow: {
      input: text('例文＋根拠候補', 'Sample + evidence candidate'),
      operation: text('本人として確認', 'Confirm as the worker'),
      output: text('確認済みの例文', 'A confirmed sample'),
    },
  },
  'learning-time': {
    pane: 'inspector',
    purpose: text('試したい仕事に、勤務内の学習時間が用意されているか確かめる。', 'Check whether time to learn is available during scheduled work.'),
    action: text(
      '「根拠と意思決定」→「足場を比較」で「学習枠の確約なし」を選びます。',
      'In Evidence & decisions → Compare footholds, select Learning time unconfirmed.',
    ),
    before: text('必要な資源は確認済み。本人の承認ボタンがある。', 'Required resources are confirmed. The worker can approve.'),
    after: text('学習枠が未確認のため条件付き。本人の承認ボタンが消える。', 'Unconfirmed learning time makes the proposal conditional. Worker approval is no longer offered.'),
    flow: {
      input: text('部署が提供する学習枠', 'Department’s learning time'),
      operation: text('未確約の例に切り替える', 'Select the unconfirmed example'),
      output: text('承認を待つ理由が見える', 'See why approval must wait'),
    },
  },
  'work-hours-conflict': {
    pane: 'inspector',
    purpose: text('「勤務時間内で行う」という本人の条件に、仕事の案が合うか確かめる。', 'Check whether the proposal respects the worker’s requirement to stay within work hours.'),
    action: text(
      '「根拠と意思決定」→「足場を比較」で「勤務時間外の活動と衝突」を選びます。',
      'In Evidence & decisions → Compare footholds, select Conflicts with work-hours condition.',
    ),
    before: text('学習枠が未確約なので、条件付きになっている。', 'The proposal is conditional because learning time is unconfirmed.'),
    after: text('勤務時間の条件が衝突し、未成立になる。承認はできない。', 'The working-hours requirement conflicts with the proposal. Approval remains unavailable.'),
    flow: {
      input: text('本人の必須条件', 'Worker’s requirement'),
      operation: text('勤務時間外の案を照合', 'Check an after-hours proposal'),
      output: text('直すべき条件が見える', 'See which condition must change'),
    },
  },
  'same-revision': {
    pane: 'inspector',
    purpose: text('本人と部署が、同じ成果物と条件に同意しているか確かめる。', 'Make sure the worker and department agree to the same deliverable and conditions.'),
    action: text(
      '「足場を比較」で「組織の折衝画面を開く」から「部署としてこの版を承認」を押します。',
      'In Compare footholds, choose Open organization workspace, then Approve this revision as department.',
    ),
    before: text('本人は現行版を承認済み。部署の承認を待っている。', 'The worker has approved the current revision. Department approval is pending.'),
    after: text('同じ版が双方承認済み。合意した計画を比較表で確認できる。', 'Both parties have approved the same revision. The agreed plan is available in the comparison table.'),
    flow: {
      input: text('本人が承認した計画版', 'The worker-approved revision'),
      operation: text('部署も同じ版を承認', 'Department approves that revision'),
      output: text('双方が合意した計画', 'A plan agreed by both parties'),
    },
  },
  'consent-preview': {
    pane: 'inspector',
    purpose: text('上司に渡す情報を、本人が選んだ項目だけに絞る。', 'Limit what the manager receives to the fields the worker chooses.'),
    action: text(
      '「根拠と意思決定」→「支援・共有プレビュー」で「この項目の共有に同意」を押します。',
      'In Evidence & decisions → Support & sharing, press Grant consent for selected fields.',
    ),
    before: text('上司向けに3項目を選択済み。同意前は出力できない。', 'Three fields are selected for the manager. Export is unavailable before consent.'),
    after: text('目標・マイルストーン・振り返り日だけを出力できる。実演はプレビューまで。', 'Only Goal, Milestone and Review date can be exported. This walkthrough shows the preview.'),
    flow: {
      input: text('宛先・目的・3項目', 'Recipient, purpose and three fields'),
      operation: text('本人として共有に同意', 'Grant the worker’s consent'),
      output: text('選んだ情報だけ表示', 'Only selected fields appear'),
    },
  },
  'role-preview': {
    pane: 'inspector',
    purpose: text('上司だけへの共有が、人事にも広がらないことを確かめる。', 'Check that consent for the manager does not also expose the information to HR.'),
    action: text(
      '「根拠と意思決定」の「権限プレビュー」で「HR」を選びます。',
      'In Evidence & decisions, choose HR in Role preview.',
    ),
    before: text('直属上司には、本人が許可した3項目が見えている。', 'The direct manager can see the three fields the worker authorized.'),
    after: text('人事には共有項目が表示されない。人事向けの同意は別に必要。', 'HR sees no shared fields. Sharing with HR needs separate consent.'),
    flow: {
      input: text('上司だけへの共有同意', 'Manager-only consent'),
      operation: text('閲覧者をHRに切り替える', 'Switch the viewer to HR'),
      output: text('人事への表示は0項目', 'HR sees zero shared fields'),
    },
  },
  'observed-after': {
    pane: 'comparison',
    purpose: text('合意した予定と、後日どうだったかの記録を分けて振り返る。', 'Review the agreed plan separately from the record of what happened later.'),
    action: text(
      '「項目別比較・分布」の「比較対象 B」で「Observed After（架空の実施記録）」を選びます。',
      'In Item comparison and distributions, set Compare B to Observed After.',
    ),
    before: text('Aは開始時点、Bは合意した計画。予定を並べている。', 'A is the baseline and B is the agreed plan. B describes what was planned.'),
    after: text('Bが架空の観測記録に変わる。時点が違うため並置のみで、効果の証明にはならない。', 'B changes to fictional observations. Different dates allow side-by-side review, not proof of an effect.'),
    flow: {
      input: text('開始時点＋合意した計画', 'Baseline + agreed plan'),
      operation: text('Bを架空の観測に切り替える', 'Switch B to fictional observations'),
      output: text('予定と記録を区別できる', 'Distinguish plans from records'),
    },
  },
  'support-revision': {
    pane: 'inspector',
    purpose: text('支援を選び直したら、計画と共有の同意も見直す。', 'Review the plan and sharing consent when support choices change.'),
    action: text(
      '「根拠と意思決定」→「支援・共有プレビュー」で「社内・部署AI」を選びます。',
      'In Evidence & decisions → Support & sharing, select Internal / Department AI.',
    ),
    before: text('支援は自己管理のみ。現行版の同意で共有できる。', 'Self-management is the only support. Consent permits sharing the current revision.'),
    after: text('支援カードが増え、計画が新版になる。旧版の同意では出力できない。', 'A support card is added and the plan gets a new revision. Previous consent no longer permits export.'),
    flow: {
      input: text('今の支援と共有同意', 'Current support and consent'),
      operation: text('社内・部署AIを追加', 'Add Internal / Department AI'),
      output: text('新版で同意を見直す', 'Review consent for the new revision'),
    },
  },
};
