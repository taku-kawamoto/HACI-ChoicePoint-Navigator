import type { Language } from '../services/questions';

export type Copy = readonly [ja: string, en: string];
export type Translate = (ja: string, en: string) => string;

export function localizedChoices<Key extends string>(choices: Record<Key, Copy>): Record<Key, Copy> {
  return choices;
}
export const translation = (lang: Language): Translate => (ja, en) => lang === 'ja' ? ja : en;

export const screenTitles = localizedChoices({
  why: ['どんな状態を実現・維持したい？', 'What would you like to change or maintain?'],
  how: ['どの方法・条件が合いそう？', 'Which method and conditions fit?'],
  what: ['今回、何を試す・確認する？', 'What could you try or check?'],
  request: ['誰に、何を整えてほしい？', 'Who could put which conditions in place?'],
  proposal: ['本人の提案を、サークルで確認する', 'Review the worker’s proposed circle'],
  'org-context': ['組織側の現状は？', 'What are the department’s current conditions?'],
  'org-reply': ['組織は何を引き受けられる？', 'What can the department undertake?'],
  choice: ['回答を見て、今回はどうする？', 'Given the reply, what would you choose now?'],
  diagram: ['本人と組織のサークル', 'Worker and department circle'],
  'follow-up': ['実施と本人の変化を振り返る', 'Review delivery and the worker’s experience'],
});

export type Step = keyof typeof screenTitles;

export const choiceCopy = localizedChoices({
  proceed: ['提示条件で進む', 'Proceed under the proposed conditions'],
  change: ['条件変更を求める', 'Request a change to the conditions'],
  alternative: ['別案を選ぶ', 'Choose an alternative'],
  hold: ['保留', 'Hold'],
  stop: ['見送り・終了', 'Decline or stop'],
});
