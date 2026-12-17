import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import { scenario, templates } from './scenarios';

export const journey = [
  ['働き方について相談する', 'Talk about your working conditions'],
  ['自分の希望を整理する', 'Explore what matters to you'],
  ['次の行動と共有範囲を選ぶ', 'Choose your next step and what to share'],
  ['職場で整えられる条件を考える', 'Explore what the workplace can offer'],
  ['目的と調整のポイントを確認する', 'Find common ground'],
  ['話し合い、条件をすり合わせる', 'Agree on a way forward'],
  ['行動と支援の計画をつくる', 'Plan actions and support'],
  ['取り組みを振り返り、条件を見直す', 'Reflect and review the arrangements'],
  ['経過から学びを整理する', 'Capture learning over time'],
  ['学びを持ち帰る', 'Take your learning forward'],
] as const;

export const journeyGuidance = [
  ['今できていることと、働くうえで気になっていることを、産業保健の専門職と一緒に整理します。', 'Explore what is working well and what feels difficult with an occupational health professional.'],
  ['今の状況を振り返り、変えたいことや続けたいことを選びます。まだ決まっていなくても構いません。', 'Reflect on your situation and choose what you would like to keep or change. It is fine to be unsure.'],
  ['調整を希望するか、誰にどの内容を伝えるかは、ご自身で決められます。', 'You decide whether to request an adjustment, what to share and with whom.'],
  ['職場の業務や支援資源を確認し、対応できることと確認が必要なことを整理します。', 'Review workload and available support. Identify what the workplace can offer and what needs checking.'],
  ['本人と職場の目的を見比べ、話し合う条件や確認事項を整理します。', 'Compare the two perspectives and identify the conditions and questions to discuss.'],
  ['一致した点と、引き続き検討する点を確認します。面談を行わずに進めることもできます。', 'Review what is agreed and what still needs discussion. A meeting is not required for every decision.'],
  ['ご自身の取り組みと、職場が整える条件を別々に確認します。', 'Set out your actions and the conditions the workplace will provide, as separate commitments.'],
  ['実施したことと支援の状況を振り返ります。続ける、変える、保留する、終了することを選べます。', 'Review actions and support. Choose whether to continue, adjust, pause or close the plan.'],
  ['目標や働く条件がどう変わったか、次の調整に活用できることを確認します。', 'Look back at changes in goals and working conditions. Identify learning that may be useful next time.'],
  ['確認した調整と学びを、各自の記録として1枚にまとめます。', 'Review your adjustments and learning, and keep a one-page record for future use.'],
] as const;

const featured = ['UC-007', 'UC-035', 'UC-013'];
// Only the worker can search the catalog. Never use workerOrder for case keys or authorization.
export const workerOrder = [...featured, ...templates.filter((id) => !featured.includes(id))];
export function caseLabel(id: string, lang: Language) {
  const t = translation(lang);
  const i = workerOrder.indexOf(id);
  if (i < 0) return t('調整の事例', 'Adjustment');
  const name = ['A', 'B', 'C'][i];
  return name
    ? t(name + 'さん', 'Person ' + name)
    : t('事例 ' + String(i + 1).padStart(2, '0'), 'Case ' + String(i + 1).padStart(2, '0'));
}
export function matchesCase(id: string, filter: string, lang: Language) {
  const p = scenario(id, lang);
  const q = filter.normalize('NFKC').trim().toLowerCase();
  return [caseLabel(id, lang), p.title, p.sourceTitle, p.before, id, p.pair ?? ''].some((x) => x.toLowerCase().includes(q));
}
export function moveScene(index: number, delta: number, count: number) {
  return Math.max(0, Math.min(index + delta, count - 1));
}
export type Topic = 'overview' | 'A' | 'B' | 'C' | 'manager' | 'hr' | 'start';
type Scene = { subject: Topic; actor: string; title: string; text: string; prompt: string; answer: string };
export function introduction(lang: Language): Scene[] {
  const t = translation(lang);
  const subject = (topic: Topic, title: string, text: string, prompt: string, answer: string): Scene => ({
    subject: topic,
    actor: {
      overview: t('HACI Circleの使い方', 'How HACI Circle works'),
      A: t('Aさん · 業務調整', 'A · Workload'),
      B: t('Bさん · ウェルビーイング', 'B · Wellbeing'),
      C: t('Cさん · 研修機会', 'C · Training'),
      manager: t('管理職 · 職場の支援', 'Manager · Support'),
      hr: t('人事 · 組織改善', 'HR · Operations'),
      start: t('次のステップ', 'Next steps'),
    }[topic],
    title,
    text,
    prompt,
    answer,
  });
  return [
    subject(
      'overview',
      t('本人と職場で、働く条件を整える', 'Adjust work together'),
      t(
        '任意の予防保健面談から、希望する場合は職場との調整へ。双方が支援の実施を確認し、各自の学びをシートに残します。',
        'Begin with an optional consultation. If the worker wishes, both sides negotiate support, check what was provided and keep their own learning sheets.',
      ),
      t('3人の例を見ていきましょう', 'Meet three workers'),
      t('操作は練習用です。選択や同意は記録されません。', 'This tour saves no decisions or consent.'),
    ),
    subject(
      'A',
      scenario('UC-007', lang).title,
      t(
        'Aさんは、問い合わせへの対応と本来の業務を両立したいと考えています。集中する時間と緊急時の担当を、職場と一緒に検討します。', 'A wants to balance incoming requests with their core work. They explore protected focus time and cover for urgent enquiries with the workplace.',
      ),
      t('どの業務を調整する？', 'Which work needs to change?'),
      t('① 任意相談でAさんが困り事を整理し、共有範囲を決めます。', '01 · A can use the consultation to clarify the difficulty and decide what to share.'),
    ),
    subject(
      'A',
      t('急ぎの連絡は誰が受ける？', 'Who takes urgent calls?'),
      t(
        '集中する時間を決めても、代わりに対応する人が必要です。職場は当番と、後に回せる仕事を面談議題にします。',
        'A calendar block alone leaves calls unanswered. They put cover and work that can wait on the meeting agenda.',
      ),
      t('担当と例外を確認', 'Check cover and exceptions'),
      t(
        '引き受ける余裕がない日は保留し、別の日を相談できます。',
        'If there is no cover, they can defer and agree on another day.',
      ),
    ),
    subject(
      'A',
      t('集中枠の次に、当番の実施を確認', 'Did cover actually happen?'),
      t('合意した当番と、その日の提供報告・本人の観測を別々に確認します。代替担当の余力が不明なら、その日の枠は保留できます。',
        'Compare the agreed rota, delivery report and worker observation separately. Defer the block when backup capacity is unknown.'),
      t('次回の枠をどう決める？', 'How should the next block be arranged?'),
      t('⑩ 次回の当番・余力の確認方法は、双方がそれぞれのシートで振り返れます。', '10 · Each side can review how to check cover and capacity in its own sheet.'),
    ),
    subject(
      'B',
      scenario('UC-035', lang).title,
      t(
        'Bさんは、勤務時間と連絡への対応範囲を見直したいと考えています。私的な理由を話さずに、必要な仕事上の条件だけを相談できます。', 'B would like clearer working hours and boundaries for responding to messages. They can discuss the work arrangements they need without disclosing personal reasons.',
      ),
      t('職場に必要な情報は？', 'What does the workplace need?'),
      t(
        '① Bさんは任意相談で私的な理由を伏せ、仕事の条件だけを整理できます。',
        '01 · B can explore work hours in a consultation and keep personal reasons private.',
      ),
    ),
    subject(
      'B',
      t('共有する前に、宛先と内容を確認', 'Check what others will see'),
      t(
        'Bさんは共有先、目的、期間、項目を確認します。勤務時間だけを共有し、承認端末・当番が用意できなければ別担当または保留を相談します。',
        'B checks the recipient, purpose, dates and wording. Share work hours only. If an approved device or cover is unavailable, try a different contact or defer.',
      ),
      t('共有は本人が決める', 'B controls sharing'),
      t(
        '⑩ 共有を見送っても、自分のシートで選択を振り返れます。共有の撤回も可能です。',
        '10 · B can keep a personal sheet, decline sharing or withdraw later.',
      ),
    ),
    subject(
      'C',
      scenario('UC-013', lang).title,
      t(
        'Cさんには受講したい研修がありますが、通常業務と重なって時間を確保できません。職場と学習時間、代替担当、業務の再配分を検討します。', 'C needs to complete training but finds it difficult to make time alongside daily work. They explore protected learning time, cover and workload adjustments with the workplace.',
      ),
      t('許可の後に必要なこと', 'What comes after permission?'),
      t(
        '① Cさんは、相談するか、ご自身で希望を整理するかを選べます。職場は学習時間、代替担当、業務の再配分をそれぞれ確認します。',
        '01 · C can choose a consultation or reflect privately. The workplace reviews learning time, cover and workload separately.',
      ),
    ),
    subject(
      'C',
      t('実際に取り組めたのは何回？', 'How many sessions happened?'),
      t(
        '6週目の振り返りで、Cさんの報告と目標を見比べます。実施数だけで、何が原因だったかは決められません。',
        'At week six, compare the goal with C’s report. Counts alone cannot explain what happened.',
      ),
      t('6週目から次の条件へ', 'From week six to the next goal'),
      t(
        '6週目（Day42）の後は3枠に変更します。8週目（Day56）の報告の違いを残し、12週目（Day84）にCさんは終了を選びます。⑩で各自が学びを確認します。',
        'After week six (Day42), the target changes to three slots. Both reports from week eight (Day56) are kept. C chooses to finish at week twelve (Day84). In step 10 each side reviews its learning.',
      ),
    ),
    subject(
      'manager',
      t('約束した支援は届いたか', 'Did the promised support arrive?'),
      t(
        '支援を約束するだけでなく、実際に整えられた条件を確認し、次の調整につなげます。', 'Move from agreed support to reviewing what was actually provided, and use that experience to inform the next adjustment.',
      ),
      t('支援の手順を見直す', 'Review the support process'),
      t(
        '担当・期日・決裁権を確認し、未提供なら障壁を記録。手順候補は試行を経て再利用を確認します。',
        'Check owner, deadline and authority. Record obstacles and test a proposed procedure before confirming reuse.',
      ),
    ),
    subject(
      'hr',
      t('支援が滞る場所を探す', 'Where does support stall?'),
      t(
        '許可された組織の学びから、支援の仕組みや資源配分を見直すための手がかりを得ます。', 'Use authorized organizational learning to identify opportunities to improve policies, support practices and resource allocation.',
      ),
      t('個人の記録は表示しない', 'No individual records'),
      t(
        '3人の例とは独立した架空集計です。少人数は秘匿し、審査済みの支援手順を制度改善に生かします。',
        'This separate fictional cohort excludes the three stories. Small cells are withheld. HR can review approved support procedures.',
      ),
    ),
    subject(
      'start',
      t('誰の立場から試しますか？', 'Ready to try a case?'),
      t(
        'ここからが選択の体験です。手動操作では本人と職場の役割を切り替えられます。詳細デモではCさんの12週間を追えます。',
        'Start a new case and switch roles, or watch C’s twelve weeks unfold in the detailed demo.',
      ),
      t('ここまでの例は架空です。手動体験では、新しい記録から始めます。', 'These are fictional examples. The hands-on experience starts with a new record.'),
      t(
        '架空の情報だけで試してください。録音・外部送信はありません。',
        'Use fictional data only. Nothing is recorded or sent externally.',
      ),
    ),
  ];
}
