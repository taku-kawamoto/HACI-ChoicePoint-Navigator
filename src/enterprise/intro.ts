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
        '集中する時間を決めても、代わりに対応する人が必要です。職場は当番と、後に回せる仕事を確認します。',
        'A calendar block alone leaves calls unanswered. The manager checks cover and which tasks can wait.',
      ),
      t('担当と例外を確認', 'Check cover and exceptions'),
      t(
        '引き受ける余裕がない日は保留し、別の日を相談できます。',
        'If there is no cover, they can defer and agree on another day.',
      ),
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
        'Bさんは共有先、目的、期間、項目を確認します。勤務の調整に必要な内容だけを職場に伝えます。',
        'B checks the recipient, purpose, dates and wording. The workplace gets only the agreed work request.',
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
        '本人が縮小を選び、次の目標は双方の再確認を経て変わります。',
        'C chooses a smaller goal. Both review it before it takes effect.',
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
        '当番と余力を事前に確認し、使えた手順を残します。個人の採点は行いません。',
        'Check cover and capacity. Record useful steps.',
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
        '3人の例とは独立した架空集計です。少人数の内訳は表示しません。',
        'This separate fictional cohort excludes the three stories. Small cells are withheld.',
      ),
    ),
    subject(
      'hr',
      t('支援の手順を他の職場にも生かす', 'Can another team use the process?'),
      t(
        '人事は調整の成立と、その手順が別のケースで使われたかを分けて確認します。手順を試すことと効果を示すことは別です。',
        'HR checks revised agreements and use in other cases separately. Trying a process does not establish effectiveness.',
      ),
      t('人事が次に検討すること', 'What can HR decide?'),
      t(
        '業務の引継ぎ方法や、勤務内研修を支える制度を見直します。',
        'Review handovers and policies that make training possible during work hours.',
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
