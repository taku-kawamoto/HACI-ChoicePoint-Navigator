import { useState, type ReactNode } from 'react';
import type { Language } from '../services/questions';
import {
  candidateCounts, gallery, galleryParticipants, reviewVerdicts, sourceRelations, sourceScopes,
  type GalleryCandidate,
} from '../demo/gallery';
import './CandidateGallery.css';

type Props = { locale: Language; onContinue: () => void };

function Entry({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt>{label}</dt><dd>{children}</dd></div>;
}

function CandidateExplanation({ candidate, locale }: { candidate: GalleryCandidate; locale: Language }) {
  const ja = locale === 'ja';
  return <div className="candidate-explanation">
    <ol className="candidate-circle">
      <li><h4>WHY <span>{ja ? '両者が大切にしたいこと' : 'Priorities on both sides'}</span></h4>
        <p>{candidate.workerPriority[locale]}</p><p>{candidate.departmentPriority[locale]}</p></li>
      <li><h4>HOW <span>{ja ? '検討する支援と必要な資源' : 'Proposed support and resources'}</span></h4>
        <p>{candidate.intervention[locale]}</p><p>{candidate.resources[locale]}</p></li>
      <li><h4>WHAT <span>{ja ? '計画と振り返りの対象' : 'Plan and what to review'}</span></h4>
        <p>{candidate.artifact[locale]}</p><p>{candidate.followupCheck[locale]}</p></li>
    </ol>

    <section className="candidate-block" aria-labelledby={`${candidate.caseId}-dialogue`}>
      <h4 id={`${candidate.caseId}-dialogue`}>{ja ? '架空会話' : 'Fictional dialogue'}</h4>
      <p className="candidate-note">{ja
        ? '説明用に書いた固定の会話です。ここでの発言は、項目の得点・同意・実施結果に変換されません。'
        : 'Fixed dialogue written for this example. It supplies no item scores, consent or observed outcomes.'}</p>
      <ol className="candidate-dialogue" data-testid="candidate-dialogue">
        {candidate.dialogue.map(turn => <li key={turn.speaker}>
          <strong>{galleryParticipants[turn.speaker][locale]}</strong>
          <p>{turn.text[locale]}</p>
        </li>)}
      </ol>
    </section>

    <section className="candidate-block">
      <h4>{ja ? '次に確かめること・決めること' : 'What each person can check and decide next'}</h4>
      <p className="candidate-note">{ja ? '以下は未実施の案です。' : 'Proposed actions, pending implementation.'}</p>
      <dl>
        <Entry label={galleryParticipants.worker[locale]}>{candidate.actions.worker[locale]}</Entry>
        <Entry label={galleryParticipants.supervisor[locale]}>{candidate.actions.supervisor[locale]}</Entry>
        <Entry label={ja ? '部署' : 'Department'}>{candidate.actions.department[locale]}</Entry>
        <Entry label={ja ? '保留・辞退・条件の変更' : 'Hold, decline or change course'}>{candidate.holdOrDecline[locale]}</Entry>
      </dl>
    </section>

    <section className="candidate-block candidate-hold" data-testid="coordinate-hold">
      <h4>{ja ? '座標保留' : 'Coordinates on hold'}</h4>
      <p>{ja
        ? '参照枠0.3.0への適合、面談・計画・観測のノード、採点項目に対応する架空原文と確認主体が未整備です。'
        : 'Compatibility with Reference Frame 0.3.0 is unreviewed. Case nodes, item-level synthetic evidence and confirming roles are pending.'}</p>
      <dl className="candidate-axis-status" aria-label={ja ? '未確認の項目' : 'Unconfirmed items'}>
        <Entry label={ja ? 'X 学習資産' : 'X Learning assets'}>{ja ? '不明' : 'Unknown'}</Entry>
        <Entry label={ja ? 'Y 持続可能性' : 'Y Sustainability'}>{ja ? '不明' : 'Unknown'}</Entry>
        <Entry label={ja ? 'Z 機会接続' : 'Z Opportunity access'}>{ja ? '不明' : 'Unknown'}</Entry>
      </dl>
      <p>{candidate.plot.nextCheck[locale]}</p>
    </section>

    <section className="candidate-block" data-testid="candidate-sources">
      <h4>{ja ? '研究の範囲と未確認事項' : 'Research scope and open questions'}</h4>
      <p>{candidate.research.scope[locale]}</p>
      <dl><Entry label={ja ? '次の調査' : 'Next research check'}>{candidate.research.unanswered[locale]}</Entry></dl>
      <p className="candidate-note">{ja
        ? '出典は着想と構成の参照です。この架空ケースの根拠や、HACIの効果の確認には使いません。'
        : 'Sources inform the setting or design. Individual evidence and HACI effectiveness still require separate verification.'}</p>
      <ul className="candidate-source-list">
        {candidate.research.links.map(link => {
          const source = gallery.sources[link.sourceId];
          return <li key={`${link.sourceId}-${link.locator}`}>
            <a href={source.url} target="_blank" rel="noreferrer" lang="en">{link.sourceId} · {source.title} ({source.year})</a>
            <p>{sourceRelations[link.relation][locale]} · {sourceScopes[link.scope][locale]}</p>
            <p lang="en">{link.locator}</p>
            {link.checkedUrl && link.checkedUrl !== source.url && <a href={link.checkedUrl} target="_blank" rel="noreferrer">
              {ja ? '確認に使用した公開資料' : 'Public version consulted'}
            </a>}
            {source.correctionUrl && <a href={source.correctionUrl} target="_blank" rel="noreferrer">
              {ja ? '訂正記事' : 'Published correction'}
            </a>}
          </li>;
        })}
      </ul>
    </section>
  </div>;
}

function CandidateCard({ locale, candidate }: { locale: Language; candidate: GalleryCandidate }) {
  const [open, setOpen] = useState(false);
  const ja = locale === 'ja';
  return <article className="candidate-card" data-testid="candidate-card" data-case-id={candidate.caseId}>
    <header>
      <p className="candidate-id">{candidate.caseId}</p>
      <h3>{candidate.title[locale]}</h3>
      <p className="candidate-context">{candidate.context[locale]}</p>
    </header>
    <dl className="candidate-card-facts">
      <Entry label={ja ? '本人が大切にしたいこと' : 'Worker priority'}>{candidate.workerPriority[locale]}</Entry>
      <Entry label={ja ? '部署の課題と資源案' : 'Department priority and resources'}>{candidate.departmentPriority[locale]} {candidate.resources[locale]}</Entry>
      <Entry label={ja ? '支援・フォロー案' : 'Proposed support and follow-up'}>{candidate.intervention[locale]}</Entry>
    </dl>
    <footer className="candidate-status">
      <span data-testid="candidate-review">{reviewVerdicts[candidate.research.verdict][locale]}</span>
      <span>{ja ? '座標保留' : 'Coordinates on hold'}</span>
    </footer>
    <details name="haci-case-explanations" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>{ja ? 'ケースの説明を読む' : 'Read case explanation'}</summary>
      {open && <CandidateExplanation candidate={candidate} locale={locale} />}
    </details>
  </article>;
}

export function CandidateGallery({ locale, onContinue }: Props) {
  const [category, setCategory] = useState('');
  const [verdict, setVerdict] = useState('');
  const ja = locale === 'ja';
  const cases = gallery.cases.filter(candidate =>
    candidate.explanationStatus === 'explanation_reviewed' &&
    (category === '' || candidate.category === category) &&
    (verdict === '' || candidate.research.verdict === verdict)
  );
  const metrics = [
    [ja ? '調査候補' : 'Research candidates', candidateCounts.candidates],
    [ja ? '説明閲覧可能' : 'Readable explanations', candidateCounts.readable],
    [ja ? '一次文献照合済み' : 'First-pass source reviews', candidateCounts.reviewed],
    [ja ? '完全ケースゲート通過' : 'Full case gates passed', candidateCounts.complete],
    [ja ? '座標表示可能' : 'Ready to plot', candidateCounts.plotReady],
    [ja ? '座標保留' : 'Coordinates on hold', candidateCounts.held],
  ];

  return <section className="candidate-gallery" data-testid="candidate-gallery" aria-labelledby="candidate-gallery-title">
    <header className="candidate-gallery-head">
      <div>
        <h1 id="candidate-gallery-title" tabIndex={-1}>{ja ? 'ケースギャラリー' : 'Case gallery'}</h1>
        <p>{ja
          ? '研究から着想した架空の調査候補です。職場や希望が異なると、何を確かめ、誰が条件を整えるかも変わります。'
          : 'Fictional research candidates inspired by published work. See how each setting changes what to check and who can act.'}</p>
      </div>
      <button className="primary" type="button" data-testid="followup-why" onClick={onContinue}>
        {ja ? '介入・フォローのWHYへ' : 'Why intervention and follow-up'}
      </button>
    </header>
    <dl className="candidate-metrics">
      {metrics.map(([label, count]) => <Entry key={label} label={String(label)}>{count}</Entry>)}
    </dl>
    <p className="candidate-note">{ja
      ? `文献台帳 ${candidateCounts.sources} 資料・主張と出典の対応 ${candidateCounts.sourceLinks} 件・検索記録 ${candidateCounts.searches} 件。一次照合には、支持が不足・非有意だった結果も含みます。`
      : `${candidateCounts.sources} source records, ${candidateCounts.sourceLinks} reviewed source links and ${candidateCounts.searches} search records. First-pass review includes evidence gaps and nonsignificant findings.`}</p>
    <div className="candidate-filters">
      <label className="field">{ja ? '対象文脈' : 'Work context'}
        <select value={category} onChange={event => setCategory(event.target.value)}>
          <option value="">{ja ? 'すべての対象文脈' : 'All contexts'}</option>
          {gallery.categories.map(item => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}
        </select>
      </label>
      <label className="field">{ja ? '研究判定' : 'Research verdict'}
        <select value={verdict} onChange={event => setVerdict(event.target.value)}>
          <option value="">{ja ? 'すべての研究判定' : 'All verdicts'}</option>
          {Object.entries(reviewVerdicts).map(([id, title]) => <option key={id} value={id}>{title[locale]}</option>)}
        </select>
      </label>
      <p role="status">{ja ? `${cases.length}件表示` : `Showing ${cases.length} cases`}</p>
    </div>
    <div className="candidate-grid">
      {cases.map(candidate => <CandidateCard locale={locale} candidate={candidate} key={candidate.caseId} />)}
    </div>
  </section>;
}
