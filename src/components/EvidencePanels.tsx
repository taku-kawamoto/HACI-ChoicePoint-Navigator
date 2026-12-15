import { useState } from 'react';
import { formatProxy, checkComparable } from '../domain/axis';
import { stageLabels, type DemoNode } from '../demo/trajectoryModel';
import type { Language } from '../services/questions';
import { evidenceSummaryEN } from '../demo/evidenceEnglish';
import { referenceFrame } from '../domain/referenceFrame';

const kindLabels = {
  observed: { ja: '観測・確認済み', en: 'Observed / reviewed' },
  planned: { ja: '希望・提案・計画', en: 'Aspiration / proposal / plan' },
  conditional: { ja: '条件付き', en: 'Conditional' },
};

export function EvidencePanel({ lang, node, aspiration, demand, onBefore }: {
  lang: Language; node: DemoNode; aspiration: string; demand: string; onBefore: () => void;
}) {
  const ja = lang === 'ja';
  const [sourceIndex, changeSource] = useState(0);
  const item = node.evidence[sourceIndex] ?? node.evidence[0];
  return <div className="inspector-stack">
    <div className="chips">
      <span className="badge green">{kindLabels[node.context.valueKind][lang]}</span>
      <span className="badge">{ja ? '未校正' : 'Uncalibrated'} · {node.context.frame.version}</span>
    </div>
    <h3 data-demo-target="evidence-stage" data-stage={node.context.stage}>{stageLabels[node.context.stage][lang]}</h3>
    <dl className="well">
      <dt>{ja ? '記録・計画時点' : 'Record / plan date'}</dt><dd>{node.context.horizon === 'beyond' ? '—' : node.context.asOf}</dd>
      <dt>{ja ? '本人の希望' : 'Personal aim'}</dt><dd>{aspiration}</dd>
      <dt>{ja ? '職種の要求例' : 'Example role demands'}</dt><dd>{demand}</dd>
    </dl>
    {node.context.stage !== 'before' && <button type="button" onClick={onBefore}>{ja ? 'Beforeの根拠へ' : 'Inspect Before'}</button>}
    <div className="well">
      <h3>{ja ? '架空データの根拠' : 'Fictional evidence'}</h3>
      {item ? <>
        <label className="field">
          {ja ? '項目・スパンを選択' : 'Select item and span'}
          <select value={sourceIndex} onChange={event => changeSource(Number(event.target.value))}>
            {node.evidence.map((source, index) => <option key={source.id} value={index}>{source.sourceId.split(/(?=[XYZ]-)/).at(-1)}</option>)}
          </select>
        </label>
        {!ja && <p><strong>English summary</strong> · {evidenceSummaryEN(item, node)}</p>}
        {!ja && <small className="muted">Japanese source span</small>}
        <blockquote lang="ja">{item.span}</blockquote>
        <small className="muted">{ja ? '確認主体' : 'Reviewer'} · {item.reviewerRole}</small>
        <details data-demo-target="evidence-source-record">
          <summary data-demo-target="evidence-source">{ja ? '原文と確認情報' : 'Source and verification'}</summary>
          <p lang="ja">{item.sourceText}</p>
          <p className="mono">{item.sourceId} / v{item.sourceVersion} / [{item.start}, {item.end})</p>
          <p className="mono">{item.documentHash}</p>
        </details>
      </> : <p className="muted">{ja ? '確定値として表示できる根拠はありません。' : 'There is no evidence eligible for a confirmed coordinate.'}</p>}
    </div>
    <details className="well">
      <summary>{ja ? '軸別の中央段階・算定内訳' : 'Ordinal profiles and coordinate calculation'}</summary>
      <p className="mono">{referenceFrame.rubricVersion} · {referenceFrame.formulaVersion}</p>
      <div className="detail-table"><table>
        <thead><tr><th>{ja ? '軸' : 'Axis'}</th><th>{ja ? '中央段階' : 'Median stage'}</th>
          <th>{ja ? 'カバレッジ' : 'Coverage'}</th><th>{ja ? '参考値' : 'Proxy'}</th></tr></thead>
        <tbody>{node.view.rows.map(row => <tr key={row.axis}><th>{row.axis}</th><td>{row.medianStage ?? '—'}</td>
          <td>{row.observedWeight}/{row.totalWeight}</td><td>{formatProxy(row.value)} ({row.numerator}/{row.observedWeight})</td></tr>)}</tbody>
      </table></div>
    </details>
  </div>;
}

export function ComparisonPanel({
  lang, rows, a, b, selectA, selectB, onInspect, webgl,
}: {
  lang: Language; rows: DemoNode[]; a: DemoNode; b: DemoNode; selectA: (id: string) => void;
  selectB: (id: string) => void; onInspect: (id: string) => void; webgl: boolean;
}) {
  const ja = lang === 'ja';
  const comparison = checkComparable(a.context, b.context);
  return <>
    <h2>{ja ? '項目別比較・分布' : 'Item comparison and distributions'}</h2>
    {!webgl && <p className="well" role="status">{ja ? '3D表示を利用できないため、比較表と分布を表示します。' : '3D is unavailable. Compare the table and ordinal distribution instead.'}</p>}
    <div className="compare-inputs">
      <label className="field">{ja ? '比較対象 A' : 'Compare A'}<select data-demo-target="compare-a" value={a.id} onChange={event => selectA(event.target.value)}>
        {rows.map(node => <option key={node.id} value={node.id}>{stageLabels[node.context.stage][lang]}</option>)}
      </select></label>
      <label className="field">{ja ? '比較対象 B' : 'Compare B'}<select data-demo-target="compare-b" value={b.id} onChange={event => selectB(event.target.value)}>
        {rows.map(node => <option key={node.id} value={node.id}>{stageLabels[node.context.stage][lang]}</option>)}
      </select></label>
    </div>
    <div className="chips">
      <span data-demo-target="comparison-kind" data-comparable={comparison.allowDelta} className={comparison.allowDelta ? 'badge green' : 'badge amber'}>{comparison.allowDelta
        ? (ja ? '同一時点・値種別のシナリオ比較' : 'Comparable scenario, date and value kind')
        : (ja ? '並置のみ' : 'Side by side only')}</span>
      {!comparison.allowDelta && <span className="muted">{ja ? '値種別・時点・参照枠が一致する場合に段階差を確認できます。' :
        'Stage transitions require matching value kinds, dates and reference frames.'}</span>}
    </div>
    <div className="detail-table"><table aria-label={ja ? '項目別段階' : 'Item stages'}>
      <thead><tr><th>{ja ? '項目' : 'Item'}</th><th>A · {kindLabels[a.context.valueKind][lang]}</th><th data-demo-target="comparison-b-kind" data-kind={b.context.valueKind}>B · {kindLabels[b.context.valueKind][lang]}</th></tr></thead>
      <tbody>{a.view.rows.flatMap((axis, index) => axis.items.map((entry, i) => {
        const item = referenceFrame.axes[axis.axis][i];
        const other = b.view.rows[index].items[i];
        return <tr key={item.itemId}><th scope="row">{item.itemId} · {ja ? item.labelJa : item.label}</th>
          <td>{entry.score ?? '—'}</td><td>{other.score ?? '—'}</td></tr>;
      }))}</tbody>
    </table></div>
    <div className="detail-table"><table aria-label={ja ? '3×5段階分布' : '3 by 5 ordinal distribution'}>
      <thead><tr><th>{ja ? '軸・対象' : 'Axis / target'}</th>{[0, 1, 2, 3, 4].map(i => <th key={i}>{i}</th>)}</tr></thead>
      <tbody>{[a, b].flatMap((row, pointIndex) => row.view.distribution.map(axis =>
        <tr key={`${pointIndex}-${axis.axis}`}><th scope="row">{pointIndex ? 'B' : 'A'} · {axis.axis}</th>
          {axis.values.map((value, index) => <td key={index}>{value === null ? '—' : `${Math.round(value * 100)}%`}</td>)}</tr>
      ))}</tbody>
    </table></div>
    <div className="chips" aria-label={ja ? 'キーボードでノードを選択' : 'Keyboard-accessible node list'}>
      {rows.map(node => <button type="button" key={node.id} data-demo-target={`inspect-${node.id}`} onClick={() => onInspect(node.id)}>{stageLabels[node.context.stage][lang]}</button>)}
    </div>
  </>;
}
