import type { Account } from './case';
type Frame = [stage:string, role:Account, ja:string, en:string, view?:string, cycle?:number];
export const frames:Frame[]=[
  ['board','W','① Cさんと担当保健師が、勤務中に研修が中断する場面を振り返ります。職場と条件を相談するかはCさんが決めます。', '01 · C and the occupational health nurse discuss interruptions to training during work. C decides whether to ask the workplace about adjustments.'],
  ['worker','W','Cさんが架空の相談文をもとに希望を確認します。相談の原文は共有せず、職場に伝えたい仕事上の条件を選びます。', 'C reviews their wishes using the example consultation note and chooses which work arrangements to discuss. The original note stays private.','context'],
  ['org','O','窓口の業務を止められない職場の事情を、担当者自身が記録します。','The coordinator independently records the need to keep enquiries covered.','context'],
  ['circle','W','サークル03「目的」を比較。本人は勤務内の学習を希望し、職場は交代要員を調整します。代替担当は未確定です。','Circle 03 · C wants to take training during work hours. The workplace is arranging cover. No backup is confirmed yet.'],
  ['agenda','W','共有した記録から議題を作成。人が面談をするか選び、未解決の条件を話し合います。','Use the permitted records as an agenda. People decide whether to meet and discuss outstanding terms.'],
  ['diff','W','模擬面談で当番と確認日を具体化。変更前と変更後を比較し、人が再確認します。','The simulated discussion adds cover and a review date. Compare both versions before reconfirming.'],
  ['agreement','O','同じ版を双方が承認。ここから先の提供状況は別に確かめます。','Both participants approve the same version. Delivery is checked independently.','circle'],
  ['plan','W','本人が振り返りへの参加を選びます。教材の試行と、職場が整える3条件は別々の目標です。','C opts in to follow-up. One learning goal and three workplace conditions are tracked separately.'],
  ['rate','W','2週目（Day14）。Cさんは教材を4回中3回試したと報告しています。観測の記録がない項目は空欄です。','Week 2 (Day14). C reports trying the materials in three of four sessions. Entries without an observation stay blank.','rate',1],
  ['reframe','W','初回の記録と共有要約を読み、本人が次の条件を選択。新しい版には再承認が必要です。','C reviews their first entries and the shared summary before choosing the next conditions. Changes require fresh approval.','reframe',1],
  ['cycle2','O','4週目（Day28）。職場の担当者が用意した時間枠を記録します。提供状況を確認する予定日はDay30です。','Week 4 (Day28). The coordinator records the slots the workplace provided. The delivery review is scheduled for Day30.','rate',2],
  ['cycle3','W','6週目（Day42）。双方で確認し、次の目標を小さくします。実施数と、その時点の目標を一緒に確認します。','Week 6 (Day42). Both sides review a smaller goal for the next period. Read each count alongside the target for that period.','reframe',3],
  ['cycle4','O','8週目（Day56）。職場の報告と本人が共有した観測に違いがあります。平均せず再調整します。','Week 8 (Day56). Compare the workplace report with C’s shared observation. Keep both accounts.','rate',4],
  ['cycle5','W','10週目（Day70）。負荷を自動で増やさず、今の条件を見直します。','Week 10 (Day70). Revisit current conditions without automatically increasing workload.','reframe',5],
  ['cycle6','O','12週目（Day84）。観測できなかった値を残し、実施したかどうかの推測を避けます。','Week 12 (Day84). Preserve unobserved values without guessing whether work took place.','rate',6],
  ['timeline','W','グラフの6週目（Day42）を選ぶと、取り組みと次の目標を見比べられます。条件の提供と本人の変化の因果関係は推定しません。','Select week 6 (Day42) on the chart to review actions and the next goal. No causal effect is inferred from changes over time.'],
  ['assets','O','担当者の学びと、部署の手順候補を分けます。別ケースでの再利用には証拠が必要です。','Separate the coordinator’s learning from a procedure candidate. Reuse needs evidence.'],
  ['hr','R','人事は別に用意した架空の集計例を確認します。個人や少人数のグループは表示しません。', 'HR reviews a separate fictional aggregate example. Individual records and small groups stay out of view.'],
  ['report','W','本人に見える情報を、調整から次の行動まで時系列で読みます。','Read the records available to C from initial request to next action.'],
  ['export','W','本人が選んだ安全な項目だけをプレビュー。この実演ではファイルを出力しません。','Preview selected safe fields only. The demonstration downloads nothing.'],
  ['future','W','⑩ この体験で各自に残る学びを確認します。本人・職場・人事は、それぞれ許可された成果物を確認して保存できます。','Review the learning each party can keep. The employee, workplace and HR can confirm and save their own authorized sheet.','finish'],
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
