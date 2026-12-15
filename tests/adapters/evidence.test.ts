import { describe, expect, it } from 'vitest';
import { buildQuestionSet, defaultGoals } from '../../src/services/questions';
import { analyzeResponse, confirmResponse } from '../../src/services/evidence';

const corpus: [string, string | null, number | null, string][] = [
  ['自分で手順を整理し、毎月の集計を仕上げた。', 'X-META-01', 3, 'observed'],
  ['いつか自分で集計を仕上げたい。', 'X-META-01', null, 'aspiration'],
  ['集計を一人でできたわけではない。', 'X-META-01', null, 'negated'],
  ['先輩が私の代わりに集計を仕上げた。', 'X-META-01', null, 'other_actor'],
  ['先輩の助言を受けながら集計した。', 'X-META-02', 2, 'observed'],
  ['手順を整えた。同じ部署でまた使った。', 'X-META-03', 3, 'observed'],
  ['手順を別部署の集計にも転用し、担当者が使用した。', 'X-META-03', 4, 'observed'],
  ['都合がつけば部署の検証会に参加したい。', 'Z-OPP-01', null, 'conditional'],
  ['同僚が「利用できそう」と話していた。', 'Z-OPP-01', null, 'unconfirmed_resource'],
  ['部署責任者が会議枠と担当者を確約した。', 'Z-OPP-01', 3, 'resource'],
  ['実際に少人数の検証会に参加して役割を担当した。', 'Z-OPP-01', 4, 'observed'],
  ['週内に学習時間を取りたい。', 'Y-COND-01', null, 'aspiration'],
  ['私には週内の学習枠が合っていない。', 'Y-COND-01', 0, 'negated_alignment'],
  ['私は週内に学べる今の環境が希望に合うと確認した。', 'Y-COND-01', 4, 'alignment'],
  ['上司は本人の希望に合うと言っている。', 'Y-COND-01', null, 'other_actor'],
  ['素材が提供された場合に限り、分析練習を進めたい。', 'Z-OPP-02', null, 'conditional'],
  ['社内の講習を知った。', 'Z-OPP-02', 1, 'observed'],
  ['講習担当者に開催条件を問い合わせた。', 'Z-OPP-02', 2, 'observed'],
  ['この部署では担当者の相談支援は一部利用できる。', 'Y-COND-02', 2, 'alignment'],
  ['本人は説明を聞いたと上司が話していた。', 'X-META-02', null, 'other_actor'],
  ['まだ設計レビューに取り組んでいない。', 'X-META-04', 0, 'negated_start'],
  ['設計レビューの手順と判断理由を口頭で説明できた。', 'X-META-04', 1, 'observed'],
  ['来期はレビューを進行できるようになりたい。', 'X-META-04', null, 'aspiration'],
  ['「業務を自走できたらいいね」と言われた。', 'X-META-04', null, 'quoted'],
  ['部署の調整担当に相談したが担当の確約はまだない。', 'Z-OPP-03', 2, 'unconfirmed_resource'],
  ['権限を持つ責任者が担当枠と利用期間を確定した。', 'Z-OPP-03', 3, 'resource'],
  ['私は担当方法を自分で決められる働き方を希望する。', 'Y-COND-03', null, 'aspiration'],
  ['私は裁量の条件が概ね希望どおりだと確認した。', 'Y-COND-03', 3, 'alignment'],
  ['裁量があるという架空の想定のもとで進める。', 'Y-COND-03', null, 'conditional'],
  ['研修動画を視聴した。説明できるかは未確認。', 'X-META-02', null, 'insufficient'],
  ['📘 手順を同僚に自分の言葉で説明できた。', 'X-META-02', 1, 'observed'],
  ['来年実務にかかわる想定だが、現在は接点がない。', 'Z-OPP-03', 0, 'negated_start'],
  ['日程の相談をしたのは同僚で、私はまだしていない。', 'Z-OPP-02', null, 'other_actor'],
  ['回答は見送ります。', null, null, 'skipped'],
];

describe('mock adapter, independent fictional regression corpus', () => {
  it.each(corpus)('keeps candidates separate from confirmed values: %s', (text, itemId, stage, claim) => {
    const result = analyzeResponse(text, '1');
    expect({ itemId: result.itemId, stage: result.candidateStage, claim: result.claim }).toEqual({ itemId, stage, claim });
    expect(result.confirmedStage).toBeNull();
    expect(result.sourceHash).toMatch(/^[0-9a-f]{64}$/u);
    const span = [...text].slice(result.start, result.end).join('');
    expect(result.quote).toBe(span);
    expect(result.end).toBeLessThanOrEqual([...text].length);
  });

  it('leaves edits, unsupported versions and unknown input unclassified', () => {
    for (const [text, version] of [[corpus[0][0] + ' ', '1'], [corpus[0][0], '2'], ['📗 例文にない内容', '1']]) {
      expect(analyzeResponse(text, version)).toMatchObject({ itemId: null, candidateStage: null, confirmedStage: null, claim: 'unclassified' });
    }
    const emoji = analyzeResponse(corpus[30][0], '1');
    expect(emoji.start).toBe(2);
    expect(emoji.quote.startsWith('手順')).toBe(true);
  });

  it('asks for an explicit matching human confirmation and distinguishes Y and Z authorities', () => {
    const x = analyzeResponse(corpus[0][0], '1');
    const y = analyzeResponse(corpus[13][0], '1');
    const z = analyzeResponse(corpus[9][0], '1');
    expect(confirmResponse(x, { sourceHash: x.sourceHash, itemId: x.itemId, stage: 3, reviewer: 'person' })).toBe(3);
    expect(confirmResponse(x, { sourceHash: y.sourceHash, itemId: x.itemId, stage: 3, reviewer: 'person' })).toBeNull();
    expect(confirmResponse(y, { sourceHash: y.sourceHash, itemId: y.itemId, stage: 4, reviewer: 'authorized-org' })).toBeNull();
    expect(confirmResponse(z, { sourceHash: z.sourceHash, itemId: z.itemId, stage: 3, reviewer: 'person' })).toBeNull();
    expect(confirmResponse(z, { sourceHash: z.sourceHash, itemId: z.itemId, stage: 3, reviewer: 'authorized-org' })).toBe(3);
  });
});

it('adapts the reflective question order and content to checked goals and the role', () => {
  const initial = buildQuestionSet(defaultGoals, 'nurse');
  const revised = buildQuestionSet([...defaultGoals].reverse(), 'hrbp');
  expect(initial.length).toBeGreaterThanOrEqual(5);
  expect(initial.length).toBeLessThanOrEqual(8);
  expect(initial[0].goalId).not.toBe(revised[0].goalId);
  expect(initial[0].prompt.en).not.toBe(revised[0].prompt.en);
  expect(initial.every(q => q.reason.en && q.goalId)).toBe(true);
});
