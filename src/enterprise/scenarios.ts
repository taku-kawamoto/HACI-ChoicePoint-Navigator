import { circleCases } from '../circle/catalog';
import { translation, type Copy } from '../circle/text';
import type { Language } from '../services/questions';
import development from '../../docs/circle-model/enterprise-v2/development/scenarios.json';
import original from '../../docs/circle-model/enterprise-v2/fixtures/UC-013-phase-b-12weeks.synthetic.json';
import dialogues from '../../docs/circle-model/enterprise-v2/fixtures/phase-b-dialogue-pairs.synthetic.json';

export const templates = [
  'UC-013',
  'UC-025',
  'UC-007',
  'UC-035',
  'UC-024',
  'UC-005',
  'UC-028',
  'UC-029',
  'UC-003',
  'UC-006',
];
export const restricted = (template: string) => ['UC-025', 'UC-028', 'UC-029'].includes(template);
export const independent = (template: string) => ['UC-003', 'UC-006'].includes(template);

const featuredTitles: Record<string, Copy> = {
  'UC-007': ['集中できる時間をつくりたい', 'Making time to focus'],
  'UC-035': ['仕事と生活の時間を大切にしたい', 'Making space for work and life'],
  'UC-013': ['必要な研修に取り組む機会をつくりたい', 'Making room for essential learning'],
};

export function scenario(template: string, lang: Language) {
  const item = circleCases.find((c) => c.id === template);
  if (!item || !templates.includes(template)) throw new Error('Unknown development scenario');
  const pair = development.cases.find((c) => c.template === template);
  const dialogue = dialogues.pairs.find((c) => c.template_id === template);
  const t = translation(lang);
  const at = (s?: string[]) => s?.[lang === 'ja' ? 0 : 1];
  const worker = at(pair?.worker) ?? item.why[lang];
  const org = at(pair?.org) ?? t('現行の範囲と支援担当を確かめる', 'Check the current scope and support owner');
  const resource = at(pair?.resource) ?? t('担当者の確認枠', 'A review slot with the lead');
  const shared = at(pair?.shared) ?? item.method[lang];
  const workerSample =
    template === 'UC-013' ? original.context.worker[lang] : (dialogue?.context[lang] ?? item.current.what[lang]);
  const orgSample =
    template === 'UC-013'
      ? original.context.organization[lang]
      : t(
          '通常業務を維持するため、担当者の確認が必要です。',
          'Maintaining regular work requires a check with the lead.',
        );
  const sourceTitle = at(pair?.title) ?? item.method[lang];
  const title = featuredTitles[template];
  return {
    item,
    sourceTitle,
    title: title ? t(...title) : sourceTitle,
    pair: pair?.pair,
    worker,
    org,
    resource,
    shared,
    before: at(pair?.before) ?? item.current.what[lang],
    after:
      at(pair?.after) ??
      (independent(template)
        ? t('本人だけで決め、職場に共有しない。', 'Decide privately without workplace sharing.')
        : t(
            '現状維持、縮小、担当者への再相談を比較。決定は保留できる。',
            'Compare maintaining, reducing or seeking another review. The decision can wait.',
          )),
    dialogue,
    workerSample,
    orgSample,
    remove: at(pair?.remove) ?? t('追加の担当を見送る', 'Defer additional duties'),
  };
}
export function requestName(template: string, id: string, lang: Language): string {
  const request = scenario(template, lang).item.requests.find((item) => item.id === id);
  return request?.subject[lang]?.trim() || translation(lang)('依頼名未確認', 'Request name unconfirmed');
}

export type Scenario = ReturnType<typeof scenario>;
export const caseKey = (template: string) => 'demo-co/desk-' + (templates.indexOf(template) + 41);
