import type { ReactNode } from 'react';
import type { Language } from '../services/questions';

export type InspectorTab = 'evidence' | 'foothold' | 'sharing';

const actionLabels = {
  evidence: { ja: '根拠を見る', en: 'Inspect evidence' },
  foothold: { ja: '足場を比較', en: 'Compare footholds' },
  sharing: { ja: '支援・共有プレビュー', en: 'Support & sharing' },
};

export function WorkspaceChrome({
  lang, onLanguage, onReset, onModes, onRecap, preface, guided = false, tab, onTab, left, graph, inspector, comparison, guide, mode = 'workbench',
}: {
  lang: Language; onLanguage: (language: Language) => void; onReset: () => void; onModes: () => void; onRecap?: () => void; guided?: boolean; guide?: ReactNode; preface?: ReactNode;
  tab: InspectorTab; onTab: (tab: InspectorTab) => void; left: ReactNode; graph: ReactNode;
  inspector: ReactNode; comparison: ReactNode; mode?: 'workbench' | 'preview';
}) {
  const ja = lang === 'ja';
  return <>
    <a className="skip" href="#main">{ja ? 'メインへ移動' : 'Skip to main content'}</a>
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
        <span><strong>HACI</strong><small>Choice Point Navigator</small></span>
      </div>
      <div className="header-controls">
        <div className="status-pills" aria-label={ja ? 'デモの利用条件' : 'Demo conditions'}>
          <span className="pill"><span className="signal" aria-hidden="true" />DEMO</span>
          <span className="pill muted-pill">{ja ? '架空データ / 模擬AI' : 'Synthetic data / Mock AI'}</span>
        </div>
        {!guided && <><div className="segmented" aria-label={ja ? '表示言語' : 'Language'}>
          <button type="button" aria-pressed={ja} onClick={() => onLanguage('ja')}>日本語</button>
          <button type="button" aria-pressed={!ja} onClick={() => onLanguage('en')}>EN</button>
        </div>
        {onRecap && <button type="button" className="primary" data-testid="case-recap" onClick={onRecap}>
          {ja ? 'このケースを振り返る' : 'Review this case'}
        </button>}
        <button type="button" className="quiet" onClick={onModes}>{ja ? 'モード選択' : 'Mode selection'}</button>
        <button type="button" className="quiet reset" onClick={onReset}>{ja ? 'デモをリセット' : 'Reset demo'}</button></>}
      </div>
    </header>
    {preface}
    <main id="main" className={'application ' + mode}>
      {mode === 'workbench' ? <>
        <aside className="workspace surface" data-demo-target="goals" aria-label={ja ? '目標と質問' : 'Goals and questions'}>{left}</aside>
        <section className="center" aria-label={ja ? 'キャリア軌道' : 'Career trajectory'}>
          <div className="map-head">
            <div className="kicker">CAREER TRAJECTORY</div>
            <h1>{ja ? 'キャリア軌道マップ' : 'Career trajectory map'}</h1>
            <p>{ja ? '同一架空ケースの3職種を比較し、次の行動につながる条件を探る。' : 'Explore the conditions for a next action in three scenarios for the same fictional case.'}</p>
          </div>
          {graph}
        </section>
      </> : null}
      <section className="inspector surface" data-demo-target="inspector" aria-labelledby="inspector-heading">
        <div className="inspector-head">
          <div className="kicker">INSPECTOR</div>
          <h2 id="inspector-heading">{ja ? '根拠と意思決定' : 'Evidence & decisions'}</h2>
        </div>
        {mode === 'workbench' && <nav className="inspector-tabs" aria-label={ja ? 'デモ操作' : 'Demo steps'}>
          {Object.entries(actionLabels).map(([id, label]) => <button type="button" key={id} aria-pressed={id === tab} data-demo-target={`tab-${id}`}
            onClick={() => onTab(id as InspectorTab)}>{label[lang]}</button>)}
        </nav>}
        <div className="inspector-body">{inspector}</div>
      </section>
      {mode === 'workbench' && <section className="comparison surface" data-demo-target="comparison" aria-label={ja ? '比較と分布' : 'Comparison and distributions'}>{comparison}</section>}
      {guide}
    </main>
    <footer className="app-footer"><span>HACI · Choice Point Navigator v0.5</span><span>
      {ja ? '暫定インデックス・未校正。実在する人物・企業の情報を入力しないでください。' :
        'Provisional, uncalibrated indices. Use fictional people and organizations only.'}
    </span></footer>
  </>;
}
