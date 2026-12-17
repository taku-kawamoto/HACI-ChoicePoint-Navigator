import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import { scenario, templates } from './scenarios';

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
        '本人が希望を選び、職場が用意できる条件を返します。合意した後も、実際に届いた支援を両者で確かめます。',
        'The worker chooses what to ask for. The workplace offers support. Both check what was actually provided.',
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
      t('Aさんが相談内容と共有する範囲を決めます。', 'A decides what to ask for and what to share.'),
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
      t('次回は窓口の担当者と余力を事前に確認します。', 'Check the contact person and capacity before the next block.'),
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
        'Bさんは私的な理由を伏せて、仕事の条件だけを相談できます。',
        'B can discuss working hours while keeping personal reasons private.',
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
        '共有を見送る、後で撤回する、自分だけで続けることもできます。',
        'B can decline, withdraw later or continue privately.',
      ),
    ),
    subject(
      'C',
      t('受講できる時間をつくりたい', 'C needs time for training'),
      t(
        '受講の許可は出ましたが、問い合わせが続き、必要な研修に参加できません。勤務内の時間枠と代替当番を相談します。',
        'C has permission for required training, but calls keep coming. C asks for time on duty and backup coverage.',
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
        'D42後の合意目標は3枠。D56は両者の報告に差があり、D84には終了を選びます。',
        'The revised target is three slots after D42. Reports differ on D56. C chooses to finish on D84.',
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
        '人事は共通の障壁や調整にかかる時間を集計から読み取り、配置する資源や研修制度の見直しに使います。',
        'HR uses aggregate information about delays and barriers to review resources and access to training.',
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
