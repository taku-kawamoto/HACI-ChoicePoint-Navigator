import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';

type Reviewer = 'person' | 'artifact' | 'authorized-org';
const kinds = [
  'observed', 'aspiration', 'conditional', 'negated', 'other_actor', 'unconfirmed_resource',
  'resource', 'negated_alignment', 'alignment', 'negated_start', 'quoted', 'insufficient', 'skipped',
  'restricted', 'edited',
] as const;
type Kind = typeof kinds[number];
type Annotation = readonly [itemId: string | null, stage: number | null, claim: Kind, rangeStart?: number];

// Synthetic strings used only by this deterministic mock; no inference on free text.
const annotations = new Map<string, Annotation>([
  ['自分で手順を整理し、毎月の集計を仕上げた。', ['X-META-01', 3, 'observed']],
  ['いつか自分で集計を仕上げたい。', ['X-META-01', null, 'aspiration']],
  ['集計を一人でできたわけではない。', ['X-META-01', null, 'negated']],
  ['先輩が私の代わりに集計を仕上げた。', ['X-META-01', null, 'other_actor']],
  ['先輩の助言を受けながら集計した。', ['X-META-02', 2, 'observed']],
  ['手順を整えた。同じ部署でまた使った。', ['X-META-03', 3, 'observed']],
  ['手順を別部署の集計にも転用し、担当者が使用した。', ['X-META-03', 4, 'observed']],
  ['都合がつけば部署の検証会に参加したい。', ['Z-OPP-01', null, 'conditional']],
  ['同僚が「利用できそう」と話していた。', ['Z-OPP-01', null, 'unconfirmed_resource']],
  ['部署責任者が会議枠と担当者を確約した。', ['Z-OPP-01', 3, 'resource']],
  ['実際に少人数の検証会に参加して役割を担当した。', ['Z-OPP-01', 4, 'observed']],
  ['週内に学習時間を取りたい。', ['Y-COND-01', null, 'aspiration']],
  ['私には週内の学習枠が合っていない。', ['Y-COND-01', 0, 'negated_alignment']],
  ['私は週内に学べる今の環境が希望に合うと確認した。', ['Y-COND-01', 4, 'alignment']],
  ['上司は本人の希望に合うと言っている。', ['Y-COND-01', null, 'other_actor']],
  ['素材が提供された場合に限り、分析練習を進めたい。', ['Z-OPP-02', null, 'conditional']],
  ['社内の講習を知った。', ['Z-OPP-02', 1, 'observed']],
  ['講習担当者に開催条件を問い合わせた。', ['Z-OPP-02', 2, 'observed']],
  ['この部署では担当者の相談支援は一部利用できる。', ['Y-COND-02', 2, 'alignment']],
  ['本人は説明を聞いたと上司が話していた。', ['X-META-02', null, 'other_actor']],
  ['まだ設計レビューに取り組んでいない。', ['X-META-04', 0, 'negated_start']],
  ['設計レビューの手順と判断理由を口頭で説明できた。', ['X-META-04', 1, 'observed']],
  ['来期はレビューを進行できるようになりたい。', ['X-META-04', null, 'aspiration']],
  ['「業務を自走できたらいいね」と言われた。', ['X-META-04', null, 'quoted']],
  ['部署の調整担当に相談したが担当の確約はまだない。', ['Z-OPP-03', 2, 'unconfirmed_resource']],
  ['権限を持つ責任者が担当枠と利用期間を確定した。', ['Z-OPP-03', 3, 'resource']],
  ['私は担当方法を自分で決められる働き方を希望する。', ['Y-COND-03', null, 'aspiration']],
  ['私は裁量の条件が概ね希望どおりだと確認した。', ['Y-COND-03', 3, 'alignment']],
  ['裁量があるという架空の想定のもとで進める。', ['Y-COND-03', null, 'conditional']],
  ['研修動画を視聴した。説明できるかは未確認。', ['X-META-02', null, 'insufficient']],
  ['📘 手順を同僚に自分の言葉で説明できた。', ['X-META-02', 1, 'observed', 2]],
  ['来年実務にかかわる想定だが、現在は接点がない。', ['Z-OPP-03', 0, 'negated_start']],
  ['日程の相談をしたのは同僚で、私はまだしていない。', ['Z-OPP-02', null, 'other_actor']],
  ['回答は見送ります。', [null, null, 'skipped']],
]);

export const sampleResponse = '📘 手順を同僚に自分の言葉で説明できた。';
export const hashText = (text: string) => bytesToHex(sha256(new TextEncoder().encode(text)));

export interface MockSpan {
  readonly sourceHash: string;
  readonly sourceVersion: string;
  readonly annotationVersion: string;
  readonly start: number;
  readonly end: number;
  readonly itemId: string | null;
  readonly candidateStage: number | null;
  readonly claim: Kind;
}

type MockProfile = ReadonlyMap<string, MockSpan>;
const profileKey = (version: string, sourceHash: string) => `${version}:${sourceHash}`;
const itemPattern = /^(X-META-0[1-4]|Y-COND-0[1-3]|Z-OPP-0[1-3])$/u;
const stageKinds: readonly Kind[] = ['observed', 'resource', 'alignment', 'negated_alignment', 'negated_start', 'unconfirmed_resource'];

function validEntry(entry: MockSpan): boolean {
  const { sourceVersion, sourceHash, annotationVersion, itemId, candidateStage, start, end, claim } = entry;
  return typeof sourceVersion === 'string' && sourceVersion.length > 0 &&
    typeof annotationVersion === 'string' && annotationVersion.length > 0 &&
    /^[0-9a-f]{64}$/u.test(sourceHash) && kinds.includes(claim) &&
    Number.isSafeInteger(start) && Number.isSafeInteger(end) && start >= 0 && end > start &&
    (itemId === null || itemPattern.test(itemId)) &&
    (candidateStage === null || (itemId !== null && stageKinds.includes(claim) &&
      Number.isInteger(candidateStage) && candidateStage >= 0 && candidateStage <= 4 &&
      (claim !== 'unconfirmed_resource' || candidateStage < 3)));
}

// The supplied profile is a pre-reviewed deterministic catalog for a synthetic corpus.
// It identifies complete input by original UTF-8 bytes, without sending or inferring content.
export function createMockProfile(entries: readonly MockSpan[]): MockProfile {
  const profile = new Map<string, MockSpan>();
  for (const entry of entries) {
    const key = profileKey(entry.sourceVersion, entry.sourceHash);
    if (profile.has(key) || !validEntry(entry)) throw new Error('Invalid mock evidence catalog');
    profile.set(key, { ...entry });
  }
  return profile;
}

export function analyzeResponse(text: string, sourceVersion: string, profile?: MockProfile) {
  const sourceHash = hashText(text);
  const codepoints = [...text];
  const registered = profile?.get(profileKey(sourceVersion, sourceHash));
  const profileEntry = registered && registered.end <= codepoints.length ? registered : undefined;
  const entry = !profile && sourceVersion === '1' ? annotations.get(text) : undefined;
  const start = profileEntry?.start ?? entry?.[3] ?? 0;
  const end = profileEntry?.end ?? codepoints.length;
  return {
    sourceVersion, annotationVersion: profileEntry?.annotationVersion ?? '1', sourceHash, start, end,
    quote: codepoints.slice(start, end).join(''),
    itemId: profileEntry?.itemId ?? entry?.[0] ?? null,
    candidateStage: profileEntry?.candidateStage ?? entry?.[1] ?? null,
    claim: profileEntry?.claim ?? entry?.[2] ?? 'unclassified' as const,
    confirmedStage: null,
  };
}

export function confirmResponse(
  candidate: ReturnType<typeof analyzeResponse>,
  confirmation: {
    sourceHash: string; sourceVersion?: string; annotationVersion?: string;
    itemId: string | null; stage: number | null; reviewer: Reviewer;
  },
) {
  const { itemId, candidateStage, sourceHash } = candidate;
  if (itemId === null || candidateStage === null || itemId !== confirmation.itemId ||
      candidateStage !== confirmation.stage || sourceHash !== confirmation.sourceHash ||
      (confirmation.sourceVersion !== undefined && confirmation.sourceVersion !== candidate.sourceVersion) ||
      (confirmation.annotationVersion !== undefined && confirmation.annotationVersion !== candidate.annotationVersion)) return null;
  const axis = itemId[0];
  if (axis === 'Y' && confirmation.reviewer !== 'person') return null;
  if (axis === 'Z' && candidateStage >= 3 && confirmation.reviewer !== 'authorized-org') return null;
  if (axis === 'X' && confirmation.reviewer === 'authorized-org') return null;
  return candidateStage;
}
