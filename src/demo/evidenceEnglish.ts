import type { EvidenceRecord } from '../domain/types';
import { scenarios } from './scenarios';
import type { DemoNode } from './trajectoryModel';

const evidenceActions: Record<EvidenceRecord['kind'], string> = {
  'conditional-hypothesis': 'Stage to try if the necessary conditions remain in place',
  resource: 'Stage recorded after the department lead confirmed availability and ownership',
  observed: 'Stage confirmed in the observed record',
  'self-report': 'Stage confirmed in the worker’s record',
  'org-proposal': 'Stage proposed by the department for the milestone',
  'person-goal': 'Stage the worker wants to reach at the milestone',
  requirement: 'Stage required by the proposal',
};

export const sampleResponseSummaryEN = 'I was able to explain the procedure to my colleague in my own words.';

export function evidenceSummaryEN(evidence: EvidenceRecord, node: DemoNode): string {
  const { axes } = node.context.frame;
  const itemId = evidence.sourceId.match(/(?:X-META|Y-COND|Z-OPP)-\d{2}$/u)?.[0];
  const item = [...axes.X, ...axes.Y, ...axes.Z].find(current => current.itemId === itemId);
  const stage = item?.anchorsJa.findIndex(label => evidence.span.endsWith(`：${label}。`)) ?? -1;
  if (!item || stage < 0) return 'See the original source for the wording of this item.';
  const context = node.context.stage === 'before' ? 'Initial fictional review' : scenarios[node.role].title.en;
  return `${context}. ${item.label}. ${evidenceActions[evidence.kind]}: ${item.anchors[stage]}.`;
}
