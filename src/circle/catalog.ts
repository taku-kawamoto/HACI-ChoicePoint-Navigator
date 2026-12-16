import archive from '../../docs/circle-model/reference/prototype-v07/case_circle_catalog.json';
import { gallery } from '../demo/gallery';
import type { Localized } from '../services/questions';
import english from './catalog.en.json';

const localized = (ja: string, en: string): Localized => ({ ja, en });

export const whyGroups = archive.whyGroups.map((group, index) => ({
  id: group.id,
  label: localized(group.label, english.why[index][0]),
  statement: localized(group.statement, english.why[index][1]),
}));

export const circleCases = archive.cases.map(entry => {
  const [actions, requests, goals] = english.cases[entry.id as keyof typeof english.cases];
  const source = gallery.cases.find(candidate => candidate.caseId === entry.id);
  const group = whyGroups.find(item => item.id === entry.whyGroupId);
  if (!source || !group || actions.length !== entry.whatOptions.length ||
    requests.length !== entry.requests.length || goals.length !== entry.goalOptions.length) {
    throw new Error(`Circle catalog mapping is incomplete for ${entry.id}`);
  }
  return {
    id: entry.id,
    title: source.title,
    whyGroupId: group.id,
    why: group.statement,
    personOnlyRoute: entry.personOnlyRoute,
    current: {
      what: localized(entry.current.what, source.context.en),
      how: localized(entry.current.how, source.workerPriority.en),
      why: localized(entry.current.why, group.statement.en),
    },
    method: localized(entry.how.label, source.title.en),
    description: localized(entry.how.description, source.intervention.en),
    orgValue: localized(entry.how.orgBenefit, source.departmentPriority.en),
    whatOptions: entry.whatOptions.map((option, index) => ({
      ...option, label: localized(option.label, actions[index]),
    })),
    requests: entry.requests.map((request, index) => {
      const [role, subject] = requests[index].split(' | ');
      return {
        ...request,
        role: localized(request.targetRole, role),
        subject: localized(request.targetObject, subject),
        question: localized(request.ask, `Can you specify the arrangement for ${subject.charAt(0).toLowerCase() + subject.slice(1)}?`),
      };
    }),
    goalOptions: entry.goalOptions.map((option, index) => ({
      ...option, label: localized(option.label, goals[index]),
    })),
    currentOptions: [
      localized('既存の手順で個別に調整している', 'Handle each request through the current process'),
      localized(`調整案の一部を試している · ${entry.how.label}`,
        `Trying part of this adjustment · ${source.title.en}`),
    ],
    source,
  };
});

export type CatalogCase = typeof circleCases[number];
