import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import { scenario, templates } from './scenarios';

export const journey = [
  ['予防保健面談', 'Preventive health consultation'],
  ['本人の現状と希望', 'Worker situation and wishes'],
  ['選択行動・共有', 'Personal choice and sharing'],
  ['職場の状況と提供条件', 'Workplace situation and terms'],
  ['事前折衝・共通目的', 'Negotiation and shared aim'],
  ['双方の協議と再合意', 'Discussion and renewed agreement'],
  ['実行計画と双方の行動', 'Plan and actions by each party'],
  ['双方の評価と再調整', 'Bilateral review and adjustment'],
  ['経時変化と学習資産', 'Trends and learning assets'],
  ['学習成果物の引渡し', 'Learning sheets and handover'],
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
  return [caseLabel(id, lang), p.title, p.before, id, p.pair ?? ''].some((x) => x.toLowerCase().includes(q));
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
      overview: t('HACIの使い方', 'How HACI works'),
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
      t('集中する時間がほしい', 'A needs time to focus'),
      t(
        '問い合わせで作業がたびたび止まります。Aさんは、集中したい時間と緊急時の連絡方法を職場に相談します。',
        'Calls keep interrupting a task. A wants a protected block of time with a route for urgent calls.',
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
      t('仕事と生活に区切りをつけたい', 'B needs time offline'),
      t(
        '柔軟に働けても、夕方の連絡にいつまで応じるかが曖昧です。Bさんは対応時間を決めたいと考えています。',
        'Flexible work has blurred the end of the day. B would like clear hours for responding to messages.',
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
      t('受講できる時間をつくりたい', 'C needs time for training'),
      t(
        '① 任意相談で、問い合わせで途切れる研修について話せます。Cさんが希望すれば勤務内の学習枠を調整します。',
        '01 · C can discuss how calls interrupt required training. C chooses whether to ask for protected study time.',
      ),
      t('許可の後に必要なこと', 'What comes after permission?'),
      t(
        '職場は時間枠、代替担当、通常業務の再配分をそれぞれ確認します。',
        'The manager checks time, cover and workload separately.',
      ),
    ),
    subject(
      'C',
      t('実際に取り組めたのは何回？', 'How many sessions happened?'),
      t(
        '6週目の振り返りで、Cさんの報告と目標を見比べます。実施数だけで、何が原因だったかは決められません。',
        'At week six, compare the goal with C’s report. Counts alone cannot explain what happened.',
      ),
      t('D42から次の条件へ', 'From day 42 to the next goal'),
      t(
        'D42後は3枠。D56の報告差を保ち、D84で終了を選択。⑩で各自が学びを確認します。',
        'Three slots after D42. Reports differ on D56. C finishes on D84. In step 10 each side reviews its learning.',
      ),
    ),
    subject(
      'manager',
      t('約束した支援は届いたか', 'Did the promised support arrive?'),
      t(
        '管理職は共有を許された記録と自分の報告を見比べ、食い違いがあれば次の面談で確かめます。',
        'Managers check their report against shared observations and discuss differences.',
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
        '人事は⑩から審査済みの組織手順と集計を読み、資源や制度を見直します。',
        'HR starts at step 10 with reviewed procedures and aggregates to improve resources and policies.',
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
      t('ここまでの例は引き継ぎません', 'Start with a clean session'),
      t(
        '架空の情報だけで試してください。録音・外部送信はありません。',
        'Use fictional data only. Nothing is recorded or sent externally.',
      ),
    ),
  ];
}
