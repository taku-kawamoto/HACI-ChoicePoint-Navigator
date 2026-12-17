import type { Account } from './case';
type Frame = [stage:string, role:Account, ja:string, en:string, view?:string, cycle?:number];
export const frames:Frame[]=[
  ['board','W','① 任意の予防保健面談。Cさんと保健師が、勤務内の学習を妨げる条件と希望を確かめます。次に、本人が調整に進むか決めます。','01 · In a voluntary consultation, C and the nurse discuss interrupted training. C decides whether to pursue workplace adjustments.'],
  ['worker','W','本人が文字起こしの整理案を確認。私的な原文を残したまま、依頼と目的、方法だけを選んで共有します。','The worker reviews a mock transcript and shares only a work request, aim and method.','context'],
  ['org','O','窓口の業務を止められない職場の事情を、担当者自身が記録します。','The coordinator independently records the need to keep enquiries covered.','context'],
  ['circle','W','サークル03「目的」を比較。本人は勤務内の学習を希望し、職場は交代要員を調整します。代替担当は未確定です。','Circle 03 · The worker wants training on duty. The workplace is arranging cover. No backup is confirmed yet.'],
  ['agenda','W','共有した記録から議題を作成。人が面談をするか選び、未解決の条件を話し合います。','Use the permitted records as an agenda. People decide whether to meet and discuss outstanding terms.'],
  ['diff','W','模擬面談で当番と確認日を具体化。変更前と変更後を比較し、人が再確認します。','The simulated discussion adds cover and a review date. Compare both versions before reconfirming.'],
  ['agreement','O','同じ版を双方が承認。ここから先の提供状況は別に確かめます。','Both participants approve the same version. Delivery is checked independently.','circle'],
  ['plan','W','本人が振り返りへの参加を選びます。教材の試行と、職場が整える3条件は別々の目標です。','The worker opts in. One learning goal and three workplace conditions are tracked separately.'],
  ['rate','W','D14。教材を4回中3回試しました。未入力の観測は0に換算しません。','D14. The worker tried three of four sessions. Blank observations remain blank.','rate',1],
  ['reframe','W','初回の記録と共有要約を読み、本人が次の条件を選択。新しい版には再承認が必要です。','The worker reviews their first entries and the shared summary before choosing the next conditions. Changes require fresh approval.','reframe',1],
  ['cycle2','O','D28。担当者が時間枠の実績を記録。D30の履行確認は別の予定です。','D28. The coordinator records available slots. The D30 checkpoint is separate.','rate',2],
  ['cycle3','W','D42。双方の確認を経て目標を縮小。以前の分母で比較しません。','D42. A smaller goal follows joint review. Do not compare percentages across changed targets.','reframe',3],
  ['cycle4','O','D56。職場の報告と本人が共有した観測に違いがあります。平均せず再調整します。','D56. Compare the workplace report with the shared worker observation. Keep both accounts.','rate',4],
  ['cycle5','W','D70。負荷を自動で増やさず、今の条件を見直します。','D70. Revisit current conditions without automatically increasing workload.','reframe',5],
  ['cycle6','O','D84。観測できなかった値を残し、実施したかどうかの推測を避けます。','D84. Preserve unobserved values without guessing whether work took place.','rate',6],
  ['timeline','W','グラフのD42を選ぶと、取り組みと次の目標を見比べられます。条件の提供と本人の変化の因果関係は推定しません。','Select D42 on the chart to review actions and the next goal. No causal effect is inferred from changes over time.'],
  ['assets','O','担当者の学びと、部署の手順候補を分けます。別ケースでの再利用には証拠が必要です。','Separate the coordinator’s learning from a procedure candidate. Reuse needs evidence.'],
  ['hr','R','ここだけは独立した架空の集計です。個人を表示せず、少数の集団は秘匿します。','A separate synthetic cohort illustrates operations. Small cells are suppressed.'],
  ['report','W','本人に見える情報を、調整から次の行動まで時系列で読みます。','Read the worker’s authorized history from initial request to next action.'],
  ['export','W','本人が選んだ安全な項目だけをプレビュー。この実演ではファイルを出力しません。','Preview selected safe fields only. The demonstration downloads nothing.'],
  ['future','W','⑩ この体験で各自に残る学びを確認します。本人・職場・人事は、それぞれ許可された成果物を確認して保存できます。','Review the learning each party can keep. Worker, workplace and HR can confirm and save their own authorized sheet.','finish'],
];

// The same stage key selects the script, visible target and recovery state.
// These targets live in the same role-scoped screens used during hands-on operation.
const guideTargets: Record<string, string> = {
  board: 'pb-consult-dialogue', worker: 'pb-guided-selection', org: 'pb-original',
  agenda: 'pb-agenda', diff: 'pb-diff', plan: 'pb-track',
  rate: 'pb-goal-trial', reframe: 'pb-results-1', cycle2: 'pb-counterpart',
  cycle3: 'pb-results-3', cycle4: 'pb-counterpart', cycle5: 'pb-results-5',
  cycle6: 'pb-goal-trial', assets: 'pb-procedure', hr: 'pb-hr',
  report: 'pb-history', export: 'pb-export-json', future: 'sheet-delivery',
};
export function guideSelector(stage: string): string {
  if (stage === 'circle') return '.circle-pair[data-number="03"] .circle-cell';
  if (stage === 'agreement') return '.circle-pair[data-number="05"] .circle-cell';
  if (stage === 'timeline') return '.pt-plot button[aria-pressed="true"]';
  return '[data-testid="' + guideTargets[stage] + '"]';
}

export function visibleGuideTarget(root: HTMLElement | null, selector: string) {
  return [...(root?.querySelectorAll<HTMLElement>(selector) ?? [])].find(node => node.offsetWidth > 0);
}
