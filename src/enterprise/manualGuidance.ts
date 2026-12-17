import type { Copy } from '../circle/text';
import type { Account } from './case';

// Ordered cues refer only to controls and status already displayed for the active role.
// No case, transcript, grant history or observation is passed into the guide.
interface Cue {
  target: string;
  instruction: Copy;
  when?: string;
  role?: Account;
}
interface PageGuide {
  purpose: Copy;
  complete: Copy;
  cues: Cue[];
}
const id = (name: string) => '[data-testid="pb-' + name + '"]';
const account = id('account');
const view = id('view');
const finish = id('finish');

function cue(target: string, ja: string, en: string, when?: string, role?: Account): Cue {
  return { target, instruction: [ja, en], when, role };
}
function switchRole(when: string | undefined, role: Account | undefined, ja: string, en: string): Cue {
  return cue(account, ja, en, when, role);
}
const periodGuide = cue('.pb-periods', '確認したい周期を選びます。保留の周期は前の周期の計画と見直しを確認してください。',
  'Select the period to review. For a pending period, check the preceding plan and review.');
const reviewPlan = cue(view, '「表示する画面」から「取り組みと支援の計画を確認する」を開き、参加の選択と対象周期の計画を確認します。',
  'Use View to open Review the actions and support plan and check participation and the plan for the period.');

const sheetCues = [
  cue('[data-testid="sheet-preview"]', '必要なら、自分の役割で掲載できる項目を開きます。', 'Open the contents available to your role if you want a sheet.'),
  cue('[data-testid="sheet-confirm"]', '掲載内容を読み、この役割として確認します。', 'Read the entries and confirm them in this role.'),
  cue('[data-testid="sheet-generate"]', '確認した内容でPDFを作成できます。', 'Generate the PDF from the entries you confirmed.'),
  cue('[data-testid="sheet-download"]', '端末に残したい場合だけダウンロードしてください。', 'Download only if you want to keep a local copy.'),
];
export const manualGuidance: Record<string, PageGuide> = {
  consult: {
    purpose: ['専門職との相談を試すか、ご自身で次の行動を決めます。', 'Choose whether to try a consultation.'],
    complete: ['本人が次の進み方を選ぶ。共有には別の同意が必要。', 'The employee selects the next step. Sharing requires separate consent.'],
    cues: [cue(id('consult-confirm'), '自分の希望だけ選び、確認して②へ進みます。', 'Choose your own wishes and confirm to open step 02.'),
      cue('[data-consult-routes]', '相談する、相談済み、省略などから選びます。', 'Choose a rehearsal, a prior consultation, or another route.')],
  },
  clinical: {
    purpose: ['担当相談の専門職記録を確認します。', 'Review the professional record for the assigned consultation.'],
    complete: ['担当範囲の記録を確認する。', 'The assigned record has been reviewed.'],
    cues: [cue(id('professional-note'), '本人相談の記録を読みます。', 'Read the assigned consultation record.')],
  },
  board: {
    purpose: ['担当するケースを開きます。', 'Open a case available to your role.'],
    complete: ['選んだケースの画面が開く。', 'The selected case opens.'],
    cues: [
      cue('.pb-list-row', '一覧で確認したいケースを選んでください。', 'Choose the case you want to review.'),
      cue('.pb-board-meta input', '検索条件を変えてください。', 'Change the search terms.', '.pb-board-meta input:not(:placeholder-shown)'),
      cue(account, 'この役割で開けるケースはありません。別の立場を試すときは「体験する立場」を選びます。',
        'There are no cases available here. To explore another role, use Demo role.'),
    ],
  },
  context: {
    purpose: ['自分の現状と希望を整理します。', 'Describe the situation from your own perspective.'],
    complete: ['自分で内容を確認し、次の画面が開く。共有は別の手順です。', 'Review your own answers and continue. Sharing is a separate step.'],
    cues: [
      cue(id('confirm'), '整理した内容を読み、必要なら修正します。自分の内容でよければ確認して次へ進みます。',
        'Read the draft and make any corrections. Confirm when it reflects your own situation.'),
      cue(id('edit-current'), '今の状況、調整したいこと、希望する条件を自分の言葉で補えます。', 'Describe your situation, what you would like to address and what you would like to change.'),
      cue(id('pick-next'), 'この質問の回答を確かめて「次へ」または「選んだ内容を確認する」を選びます。',
        'Review this answer, then choose Next or Review my selections.'),
      cue('.pb-pick-group:not(:has([aria-pressed="true"]))', '当てはまる項目を選んでください。決めていない場合も、そのまま選べます。',
        'Choose what applies to you. You can also indicate that you are undecided.'),
      cue(id('prepare'), '編集した原文から整理案を作り直します。', 'Prepare a new draft from the edited account.'),
      cue(id('original'), '元の文章を確認するか、選択式に戻ってください。', 'Review the original text or return to the choices.'),
    ],
  },
  choice: {
    purpose: ['今回の行動を本人が決めます。', 'Decide what you want to do next.'],
    complete: ['本人が選んだ行動が記録される。', 'The employee’s own choice is recorded.'],
    cues: [
      cue('.pb-grid:has([data-testid^="pb-choice-"]:enabled)', '選択肢を読み、自分に合う行動を選んでください。保留・相談・終了も選べます。',
        'Read the options and choose what suits you, including deferring, consulting or stopping.'),
      cue('.pb-panel textarea', '選択の理由を確認してください。', 'Review your reason for this choice.'),
    ],
  },
  share: {
    purpose: ['本人が宛先・目的・項目・期間を決めます。', 'Decide who may see which fields, for what purpose and for how long.'],
    complete: ['同意した範囲、撤回、または非共有を本人が確認する。', 'Check the scope you consented to, withdrew, or chose to keep private.'],
    cues: [
      switchRole('[data-guide-recipient="O"]', undefined,
        'この条件の確認は職場の調整担当が行います。体験版では、その立場に切り替えて確認できます。', 'The workplace coordinator reviews these terms. In the demo, switch to that role to explore the next step.'),
      cue(account, '相談の共有内容を読むのは担当保健師です。「体験する立場」で担当保健師に切り替えます。',
        'The assigned nurse reviews the consultation material. Select Assigned occupational health nurse in Demo role.', '[data-guide-recipient="H"]'),
      cue(account, '資源を確認するのは決裁者です。「体験する立場」で資源・条件の決裁担当に切り替えます。',
        'The resource approver reviews these terms. Select Resource approver in Demo role.', '[data-guide-recipient="A"]'),
      cue(id('recipient'), '宛先、用途、項目、期限を確認します。共有を希望する場合だけ同意してください。',
        'Check recipient, purpose, fields and expiry. Consent only if you want to share.'),
    ],
  },
  outcome: {
    purpose: ['本人が実際に選んだ行動を振り返ります。', 'Review the choice the employee actually made.'],
    complete: ['選択を維持するか、選び直すかを決める。', 'Decide whether to keep or revisit the choice.'],
    cues: [cue(id('outcome') + ' .pb-actions', '次に進む項目を選んでください。ここで終えることもできます。',
      'Choose a next step, or finish the session here.')],
  },
  offers: {
    purpose: ['職場が依頼ごとの引受条件を提案します。', 'Propose the conditions the workplace could offer for each request.'],
    complete: ['職場案を保存し、調整サークルが開く。', 'Save the workplace proposal and open its circle.'],
    cues: [
      cue(id('freeze'), '本人と確認する職場案として保存するかを決めます。', 'Decide whether to save these terms as a proposal for review.'),
      cue('[data-guide-offer-aim]', '職場の目的と共通目的の候補を入力し、依頼ごとの回答を見直します。',
        'Enter the workplace aim and proposed shared aim, then review each response.'),
    ],
  },
  circle: {
    purpose: ['本人の希望と職場が提示した条件を見比べます。', 'Compare what the employee wants with the terms the workplace offered.'],
    complete: ['両者の条件を見て、議題または変更点を確認する。', 'Review both perspectives and open the agenda or the changes.'],
    cues: [cue(id('circle-continue'), '気になる項目を開いてから、サークル下のボタンで次の確認へ進みます。',
      'Inspect the relevant circle items, then continue with the button below the circle.')],
  },
  agenda: {
    purpose: ['面談で確認する論点と、実際の相談経路を整理します。', 'Review the discussion topics and record the route actually taken.'],
    complete: ['本人が経路・変更理由を記録するか、見送りを選ぶ。', 'The employee records the route and reason for changes, or defers.'],
    cues: [
      cue(id('record'), '内容を確かめて、今回の経路と理由を記録します。', 'Check and record the route and reason.'),
      cue(id('meeting-state'), 'どの相談経路を取るかを選び、分かった範囲で理由と議題を記入します。',
        'Choose the consultation route and document the reasons and topics you can confirm.'),
      switchRole('[data-guide-agenda="pre"]', 'O',
        '相談経路を決めるのは本人です。「体験する立場」で本人に切り替え、議題画面で経路を選びます。',
        'The employee chooses the consultation route. In Demo role, select Employee and open the agenda.'),
      cue(id('agenda'), '表示された議題と確認事項を読んでください。', 'Read the topics and checks visible in the agenda.'),
    ],
  },
  diff: {
    purpose: ['変更後の目的と計画を、各当事者が確認します。', 'Each party reviews the purpose and plan after a change.'],
    complete: ['同じ版を双方が承認するか、決められない条件を残す。', 'Both parties approve the same revision, or leave unresolved terms open.'],
    cues: [
      cue(id('purpose'), '差分を読み、この版の目的に納得したら確認してください。', 'Read the changes and confirm this revision’s aim if you agree.'),
      cue(id('approve'), '引受条件を読み、この版を承認するかを決めます。', 'Check the commitments and decide whether to approve this revision.'),
      switchRole('[data-guide-peer="pending"]', 'W',
        '同じ版を職場の調整担当が確認する番です。「体験する立場」で職場の調整担当に切り替え、変更点の画面を開きます。',
        'This revision also needs the other party’s review. In Demo role, select Workplace coordinator and open the changes view.'),
      switchRole('[data-guide-peer="pending"]', 'O',
        '同じ版を本人が確認する番です。「体験する立場」で本人に切り替え、変更点の画面を開きます。',
        'This revision also needs the other party’s review. In Demo role, select Employee and open the changes view.'),
      cue(account, '資源条件はこの版の決裁者が確認します。「体験する立場」で資源・条件の決裁担当に切り替えてください。',
        'The resource approver can now review this revision. In Demo role, select Resource approver.',
        '[data-guide-external="granted"]', 'W'),
      cue(view, '別途決裁が必要です。決裁者に条件を示したい場合は「共有」画面で宛先・目的と範囲を確認してください。',
        'These terms require a resource approver. If you want to share them, open the sharing view and check the recipient and scope.',
        '[data-guide-external="pending"]', 'W'),
      cue(account, '別途決裁の条件を共有するかは本人が決めます。「体験する立場」で本人に切り替え、共有の希望を確認します。',
        'The employee decides whether to share the terms for separate authorization. In Demo role, select Employee to review that choice.',
        '[data-guide-external="pending"]', 'O'),
      cue(id('approval') + ' button.primary', '承認された計画で振り返りを希望する場合は、フォロー設定を開きます。',
        'If you want follow-up on the approved plan, open its setup.'),
      cue(view, '未解決の条件を「表示する画面」から見直します。決裁が必要な場合は、本人の共有同意を経て決裁者が資源を確認します。',
        'Use View to revisit open terms. Where separate authorization is needed, the resource approver acts after worker consent.'),
    ],
  },
  plan: {
    purpose: ['フォローへの参加と、周期ごとの目標・提供条件を決めます。', 'Decide on follow-up and review the goals and resources for each period.'],
    complete: ['参加しない選択を記録するか、参加する人が同じ計画版を確認する。', 'Record a choice to decline, or have the participants confirm the same plan.'],
    cues: [
      cue(id('cycle-approve'), '担当する目標と見直し日を読み、この周期の版を承認するかを決めます。',
        'Read the goals you own and the review date before deciding whether to approve the period plan.'),
      switchRole('[data-guide-cycle-peer="pending"]', 'W',
        '同じ版を職場の調整担当が確認する番です。「体験する立場」で職場の調整担当に切り替え、フォロー設定を開きます。',
        'This revision also needs the other party’s review. In Demo role, select Workplace coordinator and open the follow-up setup.'),
      switchRole('[data-guide-cycle-peer="pending"]', 'O',
        '同じ版を本人が確認する番です。「体験する立場」で本人に切り替え、フォロー設定を開きます。',
        'This revision also needs the other party’s review. In Demo role, select Employee and open the follow-up setup.'),
      cue(view, '計画を確認できました。「今回の取り組みを振り返る」で自分の観測を記録できます。',
        'The plan is confirmed. Open Review this period to enter your own observations.', '[data-guide-cycle-approved="yes"]'),
      { ...periodGuide, when: '[data-guide-period-locked="yes"]' },
      cue(id('track'), '記録は停止中です。過去の記録を読むか、参加方法を変更するかを本人が選べます。',
        'Tracking is paused. You can review existing records or decide to change participation.', '[data-guide-track-paused="yes"]', 'W'),
      cue(id('track'), '記録する内容を選んでください。参加を見送ることもできます。',
        'Choose what you want to track. You can decline follow-up.'),
      periodGuide,
      switchRole(undefined, 'O', 'フォローに参加するかは本人が決めます。「体験する立場」で本人に切り替え、フォロー設定を確認します。',
        'The employee chooses whether to participate. In Demo role, select Employee and open follow-up setup.'),
    ],
  },
  rate: {
    purpose: ['この周期に自分が確認できた事実を記録します。', 'Record what you could observe during this period.'],
    complete: ['自分の実績や未観測の状態を確認する。', 'Check your own recorded value or observation status.'],
    cues: [
      cue(id('rating-confirm'), '状態・実数・日時を確認してから、自分の観測を保存します。', 'Review the status, value and date before saving your own observation.'),
      cue(id('stage'), '観測できた段階を選び、根拠を確かめます。', 'Select the stage you observed and check the supporting details.'),
      cue(id('actual'), '観測できた回数や時間を入力します。確認できなかった場合は状態から「実施状況は未確認です」を選べます。', 'Enter the count or hours you observed. If you could not observe the activity, choose “Not observed”.'),
      cue(id('rating-state'), '目標を選び、自分が観測できた状態を入力します。', 'Choose a goal and enter what you were able to observe.'),
      cue(id('counterpart'), '相手が共有した範囲を確認します。', 'Review the information the other party shared.'),
      cue('[data-testid^="pb-goal-"]', '確認する目標を選んでください。', 'Select the goal you want to review.'),
      reviewPlan,
    ],
  },
  reframe: {
    purpose: ['今回の取り組みを振り返り、次の条件を選びます。', 'Review the current period and choose the conditions to try next.'],
    complete: ['本人の次の選択、または保留・終了を記録する。', 'Record the employee’s next choice, including a pause or an end.'],
    cues: [
      cue(id('reframe-confirm'), '選んだ内容と理由を確認して記録します。', 'Check and record your choice and reason.'),
      cue(id('decision'), '本人が次の条件を選び、理由を記入します。', 'Choose the next conditions and enter your reason.'),
      cue(id('next-cycle'), '次の周期を開き、案を確認します。', 'Open the next period to review its proposal.'),
      switchRole(id('reframe-trend'), 'O', '次の条件を選ぶのは本人です。その選択を操作する場合は「体験する立場」で本人に切り替え、見直し画面を開きます。',
        'The employee chooses the next conditions. To explore that choice, switch Demo role to Employee and open the review view.'),
      cue(id('reframe-trend'), '今回の観測と選択を時系列で確認します。', 'Review the observations and decision for this period in the timeline.'),
      reviewPlan,
    ],
  },
  timeline: {
    purpose: ['目標、報告された実績、資源の提供を周期ごとに比較します。', 'Compare targets, reported activity and resource delivery by period.'],
    complete: ['選んだ周期の実績と次の提案を確認する。', 'Read the results and next proposal for the selected period.'],
    cues: [
      cue('[data-testid^="pb-trend-tab-"][aria-pressed="true"]', '周期を切り替えると、グラフ・表・行動履歴が同じ周期を表示します。',
        'Select a period to see the corresponding chart, table and activity history.'),
      reviewPlan,
    ],
  },
  assets: {
    purpose: ['今回の学びと、次に再利用できる支援手順を整理します。', 'Review what you learned and possible support procedures for future use.'],
    complete: ['残したい学びを保存するか、記録を見送る。', 'Save the learning you want to keep or leave it unrecorded.'],
    cues: [
      cue(id('learning-save'), '自分用の学びとして残したいときに保存します。', 'Save this learning when you want to keep it for yourself.'),
      cue(id('learning-review'), '手元の候補を確認し、学びとして残すかを決めます。', 'Review the candidate and decide whether to keep it.'),
      cue(id('learning'), '残したいことがあれば自分のメモに記入します。', 'Enter a personal note if there is something to retain.'),
      cue(id('assets'), '保存した自分の学びを確認します。', 'Review your saved learning.'),
    ],
  },
  hr: {
    purpose: ['架空の集計から、職場の支援手順を見直します。', 'Review workplace support procedures using a fictional cohort.'],
    complete: ['母数・欠測・集計条件を確かめる。', 'Check the denominators, missing data and reporting conditions.'],
    cues: [...sheetCues, cue(id('hr') + ' summary', '集計の定義と、少数の集団が秘匿される条件を確認します。',
      'Read the metric definitions and when small groups are suppressed.')],
  },
  audit: {
    purpose: ['運用上の操作履歴とアクセス状態を点検します。', 'Inspect the operational history and access status.'],
    complete: ['対象の操作を確認し、必要な場合だけ管理対応を記録する。', 'Review the event and record an administrative response only when needed.'],
    cues: [cue('[data-guide-audit]', '操作履歴を読み、対応する場合は対象ケースの操作を選びます。',
      'Read the log, then use the controls for the relevant case if action is needed.')],
  },
  decision: {
    purpose: ['決裁者が共有された資源の条件を確認します。', 'Review the resource terms shared with the approver.'],
    complete: ['許可された現行版の条件を確認するか、判断を保留する。', 'Review the authorized terms for the current revision or defer the decision.'],
    cues: [
      cue('[data-guide-authorize]', '内容を確認できたら、この版の資源を決裁するか決めます。',
        'After checking the terms, decide whether to authorize this revision.'),
      cue(view, '「表示する画面」で閲覧可能な記録を確認できます。', 'Use View to review the records available to you.'),
    ],
  },
  report: {
    purpose: ['今の役割で閲覧できる経過を振り返ります。', 'Review the history available to the current role.'],
    complete: ['必要な記録を画面で確認する。', 'Locate and review the relevant visible entries.'],
    cues: [cue(id('search'), 'キーワードや周期で、表示できる記録を絞ります。', 'Filter the available records by keyword or period.')],
  },
  export: {
    purpose: ['自分で選んだ項目を手元に残すか決めます。', 'Decide whether to keep a personal copy of selected fields.'],
    complete: ['プレビューに同意して保存するか、保存せずに終了する。', 'Consent to the preview and download it, or finish without saving.'],
    cues: [
      cue(id('download'), '内容と宛先が合っていれば、自分の端末に保存できます。', 'Download the file to your device if the fields and destination are correct.'),
      cue(id('export-consent'), '表示内容と宛先を読み、保存への同意を選びます。', 'Read the preview and destination and decide whether to consent to the download.'),
      cue(id('preview'), '選んだ項目のプレビューを確認します。', 'Preview the fields you selected.'),
      cue(id('export-goal'), '保存したい項目だけを選んでください。', 'Select only the fields you wish to save.'),
      cue(id('destination'), '希望する場合に、保存先を選びます。', 'Choose a destination if you want a copy.'),
      cue(view, '持ち出せる項目がない場合は「調整の記録」を画面で確認できます。', 'When no items are available for export, open Case report to review on screen.'),
    ],
  },
  future: {
    purpose: ['将来の支援構想と、その前提を読みます。', 'Explore the proposed future assistance and its assumptions.'],
    complete: ['説明を読み、今回の体験を振り返る。', 'Read the explanation and review the session.'],
    cues: [cue(finish, '今回の結果を確認するときは、終了画面を開きます。', 'Open the finish screen to review the session.')],
  },
  finish: {
    purpose: ['今回の体験で実際に記録された内容を振り返ります。', 'Review what was actually recorded in this session.'],
    complete: ['記録を見直すか、入口・再体験を選ぶ。', 'Revisit the records, return home or start a new session.'],
    cues: [...sheetCues, cue('[data-manual-finish-action], ' + id('end-home'), '表示された結果を確認し、次に進む項目を選んでください。', 'Review the summary and choose where to go next.')],
  },
};
