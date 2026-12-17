import type { Copy } from '../circle/text';
import type { Account } from './case';

type Prompt = { watch: Copy; think: Copy };
const prompt = (watchJa: string, watchEn: string, thinkJa: string, thinkEn: string): Prompt =>
  ({ watch: [watchJa, watchEn], think: [thinkJa, thinkEn] });

const screens: Record<string, Prompt> = {
  board: prompt('この立場で開ける事例の一覧。', 'Cases available in this role.', 'どの事例で調整を試しますか？', 'Which case would you like to explore?'),
  consult: prompt('専門職に相談する方法と、相談を見送る選択肢。', 'Options for consulting a professional or moving on.', '今、相談して整理したいことはありますか？', 'Would a conversation help you clarify what matters?'),
  clinical: prompt('担当する相談の記録。', 'The assigned consultation record.', '次の相談で何を確かめますか？', 'What would you clarify at the next consultation?'),
  context: prompt('ご自身が選んだ働き方と希望。', 'Your description of work and your priorities.', 'この言葉で希望が伝わりますか？', 'Do these words reflect what matters to you?'),
  choice: prompt('職場に相談する、保留するなどの選択肢。', 'The available routes, including discussion and deferral.', '今、自分に合う進み方はどれですか？', 'Which route suits you now?'),
  share: prompt('共有する相手・項目・目的・期間。', 'The recipient, fields, purpose and dates.', '相手が調整するのに必要な範囲ですか？', 'Which details does the recipient need for the adjustment?'),
  outcome: prompt('前の画面で記録した選択。', 'The decision recorded on the previous screen.', 'この選択を維持しますか？', 'Would you keep this choice or revisit it?'),
  offers: prompt('依頼ごとの支援条件と担当。', 'Support terms and owners for each request.', '職場で引き受けられる範囲はどこまでですか？', 'Which terms can the workplace offer?'),
  circle: prompt('本人と職場の目的・方法・行動。', 'The two perspectives on purpose, approach and actions.', '目的を共有できる点と、相談が必要な点は？', 'Where is there common ground, and what still needs discussion?'),
  agenda: prompt('依頼に結び付いた議題と確認事項。', 'The topics and open questions for each request.', '誰と何を話し合う必要がありますか？', 'What needs discussion, and with whom?'),
  diff: prompt('変更した条件と、今の版の承認状況。', 'Terms that changed and approvals for the current version.', 'この条件で進めるか、何を保留しますか？', 'Can these terms go ahead, or does something need to wait?'),
  plan: prompt('本人の目標と職場が整える条件。', 'Employee goals and workplace support commitments.', '今の期間で確かめられる目標ですか？', 'Can these goals be checked within this period?'),
  rate: prompt('対象期間の目標・実績・観測の状態。', 'The target, actual value and observation status for the period.', '実際に確認できたことは何ですか？', 'What could you actually observe?'),
  reframe: prompt('この期間の報告と次の条件案。', 'Reports from this period and proposed next steps.', '続ける・変える・保留するうち、どれが合いますか？', 'Would continuing, revising or pausing fit best?'),
  timeline: prompt('グラフの日付と、同じ期間の目標・実績。', 'A date on the chart and its target and reports.', '同じ時点・単位の記録を比べていますか？', 'Are you comparing the same period and unit?'),
  assets: prompt('学びの候補と確認済みの記録。', 'Learning candidates and the evidence available for each.', '実際に試したことを次にどう活かせますか？', 'What did you try that might help next time?'),
  hr: prompt('独立した架空集計の対象数と未確認数。', 'The denominators and missing counts in the separate fictional cohort.', '見直したい支援手順はどれですか？', 'Which support procedure deserves a closer look?'),
  audit: prompt('この立場で確認できる操作とアクセス履歴。', 'The permitted operational events and access log.', '確認や対応が必要な操作はありますか？', 'Which event, if any, calls for review?'),
  decision: prompt('決裁に必要な支援条件と担当。', 'Support terms and responsibility for this decision.', 'この権限の範囲で対応できますか？', 'Does this decision fall within your authority?'),
  report: prompt('今の立場から見える判断と経過。', 'Decisions and progress visible to this role.', '次の調整で何を確かめますか？', 'What needs checking at the next review?'),
  export: prompt('手元に保存する項目のプレビュー。', 'The fields in the local-copy preview.', 'どの記録を残したいですか？', 'Which entries do you want to keep?'),
  future: prompt('今後の構想として紹介されている項目。', 'The proposed ideas for future development.', '今回の体験で実際に試せた範囲はどこですか？', 'Which parts could you actually try here?'),
  finish: prompt('今回の選択、保留、手元に残せる記録。', 'Your decisions, deferred items and available records.', 'あとで見直したい記録はありますか？', 'Is there a record you want to keep for later?'),
};

export function screenPrompt(page: string, role: Account): Prompt {
  if (page === 'context' && role === 'O') return prompt('職場の業務と支援に使える条件。', 'Workplace demands and available support.',
    '担当・時間・資源のどれを確認する必要がありますか？', 'Which owners, time slots or resources still need checking?');
  if (page === 'reframe' && role === 'O') return prompt('この期間の結果と本人が選んだ次の条件。', 'The period’s results and any next steps the employee chose.',
    '次の話し合いで職場のどの条件を確かめますか？', 'Which workplace terms need checking at the next discussion?');
  return screens[page];
}

// These cues describe only the fixed, fictional walkthrough. Hands-on cases use their own authorized controls.
const demoScreens: Record<string, Prompt> = {
  board: screens.consult, worker: screens.context, org: screenPrompt('context', 'O'), circle: screens.circle,
  agenda: screens.agenda, diff: screens.diff, agreement: screens.diff, plan: screens.plan, rate: screens.rate,
  reframe: screens.reframe, cycle2: screens.rate, cycle3: screens.reframe, cycle4: screens.rate,
  cycle5: screens.reframe, cycle6: screens.rate, timeline: screens.timeline, assets: screens.assets,
  hr: screens.hr, report: screens.report, export: screens.export, future: screens.finish,
};
const demoActions: Record<string, Copy> = {
  board: ['Cさんが職場に伝えたい条件を見つけます。', 'Identify the work condition C wants to discuss.'],
  worker: ['希望の中から、共有候補の仕事上の条件を確かめます。', 'Find the work arrangements C considers sharing.'],
  org: ['問い合わせ窓口を維持する条件を読みます。', 'Check what the workplace needs to keep enquiries covered.'],
  circle: ['サークルの「目的」で両者の希望を見比べます。', 'Compare both perspectives in the purpose section.'],
  agenda: ['議題から、担当者に確認したい条件を一つ選んで考えます。', 'Pick one agenda item you would ask the coordinator about.'],
  diff: ['当番と確認日がどう変わったか見比べます。', 'Compare the cover arrangement and review date across revisions.'],
  agreement: ['双方がどの版を承認したか確かめます。', 'Check which version both parties approved.'],
  plan: ['本人の取り組みと職場の支援を一つずつ確認します。', 'Identify one employee action and one workplace commitment.'],
  rate: ['本人の報告をこの期間の目標と見比べます。', 'Compare the employee report with this period’s target.'],
  reframe: ['Cさんが初回の記録から選んだ次の条件を読みます。', 'Read the next arrangement C chose after the first review.'],
  cycle2: ['提供した時間枠と、これから確認する項目を見分けます。', 'Distinguish reported slots from the items awaiting a check.'],
  cycle3: ['次の周期で目標が何回に変わるか確かめます。', 'Find the change in the next period’s target.'],
  cycle4: ['本人と職場の報告をそれぞれ読みます。', 'Read each participant’s report separately.'],
  cycle5: ['Cさんが継続できる条件に注目します。', 'Identify the conditions C wants to continue.'],
  cycle6: ['記録で確認できた項目と未観測の項目を見分けます。', 'Identify what was observed and what remains unknown.'],
  timeline: ['グラフまたは表の「6週目」を選び、次の目標を確認します。', 'Choose week six on the chart or table and check the next target.'],
  assets: ['手順を試した証拠と次回に向けた候補を確かめます。', 'Find the evidence for a trial and the candidate to revisit.'],
  hr: ['母数と未確認数を読み、見直したい支援手順を考えます。', 'Check the denominator and missing counts before reviewing the procedure.'],
  report: ['記録から、その選択に至った経過をたどります。', 'Trace the entries that led to the decision.'],
  export: ['選択した項目がプレビューに含まれるかを確かめます。', 'Check which selected fields appear in the preview.'],
  future: ['シートの立場を選び、内容をプレビューします。', 'Choose a role for the learning sheet and preview its contents.'],
};
export function demoPrompt(stage: string) {
  return { ...demoScreens[stage], action: demoActions[stage] };
}
