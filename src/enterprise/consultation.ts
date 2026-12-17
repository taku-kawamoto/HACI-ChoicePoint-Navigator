import clinical from '../../docs/circle-model/enterprise-v2/fixtures/UC-013-enterprise.synthetic.json';
import { translation, type Copy } from '../circle/text';
import { context, type Account, type Case, type Use } from './case';
import { caseKey } from './scenarios';
import { fieldOptions, type Picks } from './choices';

export const consultationLabels = {
  not_started: ['選択前', 'No route chosen'],
  simulated_held: ['架空の相談を体験', 'Fictional consultation completed'],
  already_consulted_self_report: ['相談済みとの本人申告', 'Previously consulted · worker report'],
  skipped: ['相談を省略', 'Consultation skipped'],
  deferred: ['今回は保留', 'Deferred for now'],
  declined: ['今回は参加せず', 'Declined this time'],
} satisfies Record<string, Copy>;
export type ConsultationStatus = keyof typeof consultationLabels;
export const statusLabel = consultationLabels;
export const transferFields = ['desired', 'constraints', 'point'] as const;
export type ConsultationPath = { caseId: string; status: ConsultationStatus; contextRevision: number; functional: Picks };

// This is the worker's choice of route and a small set of functional catalog choices.
// The professional note and the illustrative dialogue are never inputs to this projection.
export function reviewConsultation(s: Case, role: Account, status: ConsultationStatus, picks: Picks = {}): ConsultationPath | undefined {
  if (role !== 'W' || s.id !== caseKey(s.template) || !Object.hasOwn(consultationLabels, status)) return;
  const functional: Picks = {};
  if (status === 'simulated_held' || status === 'already_consulted_self_report') {
    for (const field of transferFields) {
      const chosen = picks[field];
      if (chosen?.length === 1 && fieldOptions(s, 'W', field).some(o => o.available && o.id === chosen[0])) {
        functional[field] = [chosen[0]];
      }
    }
  }
  return { caseId: s.id, status, contextRevision: context(s, 'W')?.revision ?? 0, functional };
}

export function ownConsultation(s: Case, role: Account, path?: ConsultationPath) {
  return role === 'W' && path?.caseId === s.id ? path : undefined;
}

// The source documents one assigned consultation on the simulated reference day.
// No authority to read D0 on another date or under a workplace-sharing grant is inferred.
export function professionalNote(s: Case, role: Account, purpose: Use): string {
  const episode = clinical.clinical_episode;
  if (role !== 'H' || purpose !== 'consult' || s.accessPaused || s.template !== clinical.template_id ||
      s.id !== caseKey(clinical.template_id) || s.day !== episode.date) return '';
  return translation(s.lang)(episode.private_context, 'Fictional voluntary consultation about interrupted learning time. No health details.');
}

// New, fixed non-clinical teaching scripts; C uses the existing UC-013 work condition.
// These are examples shown during rehearsal, never a participant's historical D0 record.
export function consultationScript(s: Case): string[] {
  const t = translation(s.lang);
  const stories: Record<string, [Copy, Copy]> = {
    'UC-007': [
      ['問い合わせのたびに作業を切り替えています。急ぎの連絡には今も対応できます。', 'I stop my task whenever a call comes in. I can still answer urgent calls.'],
      ['集中する時間と、急ぎの連絡の受け手を決めたいです。', 'I would like a focus period and someone to take urgent calls.'],
    ],
    'UC-035': [
      ['勤務中の連絡には対応できています。終業後も連絡が続くと、生活との区切りがつきません。', 'I handle messages during work. After-hours messages make it hard to separate work and personal time.'],
      ['返信する時間帯と、例外になる連絡を整理したいです。', 'I would like to agree on contact hours and which messages count as exceptions.'],
    ],
    'UC-013': [
      ['勤務中の研修は許可されています。問い合わせが入ると教材を閉じますが、中断のない時は一単元を試せます。', 'Training is allowed on duty. I close the materials when enquiries come in, but I can try a unit when I have uninterrupted time.'],
      ['生活時間には持ち越さず、勤務内の学習枠と代替担当を相談したいです。', 'I would like a study slot and cover at work so I do not take training into my personal time.'],
    ],
  };
  const story = stories[s.template] ?? [
    ['普段の仕事は続けられます。予定が重なる日に何を優先するか迷います。', 'I can do my usual tasks. When commitments overlap, I am unsure which to prioritize.'],
    ['仕事と生活の時間を守れるよう、優先順位と確認先を整理したいです。', 'I would like clear priorities and a contact so I can keep work within working hours.'],
  ];
  return [
    t('今、仕事でできていることと、気になっていることを教えてください。', 'What is working well for you, and what would you like to discuss?'),
    t(...story[0]),
    t('仕事と生活の両立に向けて、働く条件を一つ変えるなら何を希望しますか。', 'What change in working conditions would help you balance work and everyday life?'),
    t(...story[1]),
    t('調整を希望するか、何を伝えるかはご自身で選べます。今日はどうしますか。', 'You decide whether to seek an adjustment and what to share. What would you like to do today?'),
    t('まず自分の希望を整理します。職場に伝える内容は、別に確認して決めます。', 'I will first put my wishes into words. I will decide separately what to share with work.'),
  ];
}
