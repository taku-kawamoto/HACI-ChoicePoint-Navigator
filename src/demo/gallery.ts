import type { Localized } from '../services/questions';
import rawGallery from './galleryData.json';

export type ReviewVerdict = 'evidence_gap' | 'design_requirement' | 'indirect_support' | 'mixed_or_null';
type SourceRelation = 'context_only' | 'indirect_support' | 'null_or_mixed' | 'not_applicable';
type SourceScope = 'abstract' | 'selectedSections' | 'authorManuscript' | 'workingPaper' | 'mirror';
type Participant = 'worker' | 'interviewer' | 'supervisor' | 'department';

type SourceLink = {
  sourceId: string;
  relation: SourceRelation;
  scope: SourceScope;
  locator: string;
  checkedUrl?: string;
};

type ResearchSource = {
  title: string;
  year: number;
  url: string;
  correctionUrl?: string;
};

export type GalleryCandidate = {
  caseId: string;
  category: string;
  title: Localized;
  context: Localized;
  workerPriority: Localized;
  departmentPriority: Localized;
  intervention: Localized;
  resources: Localized;
  artifact: Localized;
  holdOrDecline: Localized;
  actions: Record<'worker' | 'supervisor' | 'department', Localized>;
  followupCheck: Localized;
  explanationStatus: 'explanation_reviewed';
  dialogue: { speaker: Participant; text: Localized }[];
  research: {
    firstPassReviewed: boolean;
    fullCaseClaimGateClosed: false;
    verdict: ReviewVerdict;
    scope: Localized;
    unanswered: Localized;
    links: SourceLink[];
  };
  plot: {
    status: 'held';
    frameCompatibility: 'unmapped';
    plotReady: false;
    x: null;
    y: null;
    z: null;
    nextCheck: Localized;
  };
};

export const gallery = rawGallery as {
  edition: string;
  sourceReviewDate: string;
  searchRecordCount: number;
  categories: { id: string; title: Localized }[];
  sources: Record<string, ResearchSource>;
  cases: GalleryCandidate[];
};

export const candidateCounts = {
  candidates: gallery.cases.length,
  readable: gallery.cases.filter(candidate => candidate.explanationStatus === 'explanation_reviewed').length,
  reviewed: gallery.cases.filter(candidate => candidate.research.firstPassReviewed).length,
  complete: gallery.cases.filter(candidate => candidate.research.fullCaseClaimGateClosed).length,
  plotReady: gallery.cases.filter(candidate => candidate.plot.plotReady).length,
  held: gallery.cases.filter(candidate => candidate.plot.status === 'held').length,
  sources: Object.keys(gallery.sources).length,
  sourceLinks: gallery.cases.reduce((total, candidate) => total + candidate.research.links.length, 0),
  searches: gallery.searchRecordCount,
};

export const reviewVerdicts: Record<ReviewVerdict, Localized> = {
  evidence_gap: { ja: '直接根拠に不足', en: 'Direct evidence gap' },
  design_requirement: { ja: '設計上の要件', en: 'Design requirement' },
  indirect_support: { ja: '間接的な支持', en: 'Indirect support' },
  mixed_or_null: { ja: '混合・非有意の結果', en: 'Mixed or nonsignificant results' },
};

export const sourceRelations: Record<SourceRelation, Localized> = {
  context_only: { ja: '背景のみ', en: 'Context only' },
  indirect_support: { ja: '構成要素に間接的な支持', en: 'Indirect support for a component' },
  null_or_mixed: { ja: '混合・非有意の結果', en: 'Mixed or nonsignificant result' },
  not_applicable: { ja: '当該案への適用外', en: 'Outside the scope of this proposal' },
};

export const sourceScopes: Record<SourceScope, Localized> = {
  abstract: { ja: '要旨を確認', en: 'Abstract checked' },
  selectedSections: { ja: '本文の該当箇所を確認', en: 'Selected full-text sections checked' },
  authorManuscript: { ja: '著者稿の該当箇所を確認', en: 'Selected author-manuscript sections checked' },
  workingPaper: { ja: '刊行要旨とワーキングペーパーの該当箇所を確認', en: 'Published abstract and selected working-paper sections checked' },
  mirror: { ja: '公式要旨と公開ミラーの早期刊行版を確認。最終版本文は未確認', en: 'Official abstract and mirrored online-first sections checked. Final text unverified.' },
};

export const galleryParticipants: Record<Participant, Localized> = {
  worker: { ja: '本人', en: 'Worker' },
  interviewer: { ja: '面談者', en: 'Interviewer' },
  supervisor: { ja: '上司', en: 'Supervisor' },
  department: { ja: '部署の担当者', en: 'Department contact' },
};
