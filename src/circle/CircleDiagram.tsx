import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type TouchEvent } from 'react';
import { circleReading, type DiagramProps, type Pair, type Side } from './circleReading';
import { translation } from './text';
import './circle-diagram.css';

const sides = ['worker', 'organization'] as const;

export function CircleDiagram(props: DiagramProps & { initialSide?: Side }) {
  const { item, lang, state, preview = false, printable = false } = props;
  const t = translation(lang);
  const version = item.id + ' · ' + (preview ? t('依頼案', 'Request') : t('計画', 'Plan')) + ' v' +
    (preview ? state.requestRevision : state.revision);
  const { whyNote, whatNote } = state.draft;
  return <NumberedCircle view={circleReading(props)} lang={lang} version={version} preview={preview} printable={printable}
    whyNote={whyNote} whatNote={whatNote} initialSide={props.initialSide} />;
}

// Phase B passes a projected view. The renderer never reads a private case.
type Overview = Pick<ReturnType<typeof circleReading>, 'pairs' | 'planStatus' | 'outstanding' | 'purposeStatus' |
  'sharedPurpose' | 'shortPurpose' | 'approved' | 'nextAction'> & {
    initial: { id:string; label:Record<'ja'|'en',string> }[];
    specified: { request:{id:string}; reply:{owner:string;startDate:string;reviewDate:string} }[];
  };
export function NumberedCircle({ view, lang, version, preview=false, printable=false, whyNote='', whatNote='', initialSide, illustration }: {
  view:Overview; lang:DiagramProps['lang']; version:string; preview?:boolean; printable?:boolean;
  whyNote?:string; whatNote?:string; initialSide?:Side; illustration?: { title: string; rings: ReactNode };
}) {
  const t = translation(lang);
  const names = { worker: t('本人', 'Worker'), organization: t('組織', 'Department') };
  const [side, setSide] = useState<Side>(initialSide ?? 'worker');
  const [detail, inspect] = useState<{ number: string; side: Side } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const figure = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const pair = view.pairs.find(row => row.number === detail?.number);
  useLayoutEffect(() => {
    if (detail && !dialog.current?.open) dialog.current?.showModal();
  }, [detail]);

  function turn(next: Side, focus = false) {
    setSide(next);
    if (focus) figure.current?.querySelector<HTMLButtonElement>(`[data-testid="circle-half-${next}"]`)?.focus({ preventScroll: true });
  }
  function onKey(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey || !figure.current?.querySelector('.circle-pages')?.getClientRects().length) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turn(event.key === 'ArrowLeft' ? 'worker' : 'organization', true);
    }
  }
  function finishSwipe(event: TouchEvent) {
    const origin = touch.current;
    touch.current = null;
    if (!origin || event.touches.length || !event.changedTouches.length) return;
    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - origin.x;
    if (Math.abs(dx) < 44 || Math.abs(dx) < 1.6 * Math.abs(clientY - origin.y)) return;
    const next = dx < 0 ? 'organization' : 'worker';
    if (next !== side) turn(next, figure.current?.contains(document.activeElement));
  }

  function evidence(row: Pair, actor: Side) {
    const cell = row[actor];
    return <section key={actor} className="circle-evidence" data-testid={`circle-evidence-${row.number}-${actor}`}>
      <h3>{row.number} · {row.ring} / {names[actor]} · {cell.label}</h3>
      <div>{cell.detail}</div>
      <p className="circle-source">{t('出所', 'Source')} · {cell.source} / {version}</p>
    </section>;
  }
  function itemButton(row: Pair, actor: Side) {
    const cell = row[actor];
    return <button type="button" className="circle-cell" data-side={actor} data-testid={`circle-detail-${row.number}-${actor}`}
      aria-haspopup="dialog" onClick={() => inspect({ number: row.number, side: actor })}>
      <span className="circle-sequence">{row.number}</span>
      <span className="circle-cell-copy" data-testid={row.number === '05' ? `circle-${actor}-next` : undefined}>
        <span className="circle-caption"><span className="circle-sr">{names[actor]} · </span>{cell.label}
          <span className="circle-mobile-ring"> · {row.ring}</span></span>
        {cell.words.map((word, index) => <strong key={index}>{word}</strong>)}
      </span>
      <span aria-hidden="true" className="circle-open">↗</span>
    </button>;
  }

  const purpose = <div className="circle-core" data-testid="circle-purpose" data-confirmed={view.sharedPurpose}>
    <span>WHY · {view.purposeStatus}</span><strong>{view.shortPurpose}</strong>
  </div>;

  return <div className="circle-diagram" data-testid="circle-diagram" data-unconfirmed={view.outstanding.length > 0}
    data-phase={preview ? 'proposal' : 'final'} data-printable={printable}>
    <figure ref={figure} className="circle-figure" data-testid="circle-figure" data-side={side}
      aria-label={illustration?.title ?? t('本人と組織の調整サークル', 'Worker and department circle')} onKeyDown={onKey}>
      <figcaption>
        {illustration && <h2 className="circle-figure-title">{illustration.title}</h2>}
        <span>{t('01から順に読み、番号で詳細を開きます。', 'Read from 01. Select a number for details.')}</span>
        <strong>{view.planStatus} · {t('架空', 'Fictional')}</strong>
      </figcaption>
      <div className="circle-pages" role="group" aria-label={t('半円の切替', 'Switch halves')}>
        <button type="button" data-testid="circle-half-worker" aria-pressed={side === 'worker'} onClick={() => turn('worker')}>
          <span aria-hidden="true">← </span>{names.worker}
        </button>
        <span role="status" aria-atomic="true"><span className="circle-sr">{names[side]}</span>{side === 'worker' ? '1' : '2'} / 2</span>
        <button type="button" data-testid="circle-half-organization" aria-pressed={side === 'organization'} onClick={() => turn('organization')}>
          {names.organization}<span aria-hidden="true"> →</span>
        </button>
      </div>
      <p className="circle-swipe-help">{t('左右にスワイプ、または矢印キーで切替', 'Swipe or use the left and right arrow keys')}</p>
      <div className="circle-actors" aria-hidden="true"><span>{names.worker}</span><span>{names.organization}</span></div>
      <div className="circle-rings" data-testid="circle-rings"
        onTouchStart={event => {
          const point = event.touches[0];
          touch.current = event.touches.length === 1 && figure.current?.querySelector('.circle-pages')?.getClientRects().length
            ? { x: point.clientX, y: point.clientY } : null;
        }} onTouchCancel={() => { touch.current = null; }} onTouchEnd={finishSwipe}>
        {illustration?.rings ?? <div className="circle-orbits" aria-hidden="true"><i/><i/><i/></div>}
        {view.pairs.map(row => <div key={row.number} className="circle-pair" data-number={row.number}>
          {itemButton(row, 'worker')}
          {row.ring === 'WHY' ? purpose : <div className="circle-axis" aria-hidden="true">{row.ring}<span>↓</span></div>}
          {itemButton(row, 'organization')}
        </div>)}
      </div>
      <details className="circle-overview" data-testid="circle-overview">
        <summary>{t('全体をキーワードで見る', 'See all keywords together')}</summary>
        {view.pairs.map(row => <div key={row.number}><strong>{row.number} · {row.ring}</strong>
          {sides.map(actor => <p key={actor}>{names[actor]} · {row[actor].words.join(' / ')}</p>)}</div>)}
      </details>
    </figure>
    <section className="circle-action-summary" data-testid="circle-action-summary" data-number="06">
      <span className="circle-sequence">06</span>
      <div>
        <h3>{t('次の一手', 'Next action')} · {view.nextAction}</h3>
        <p>{view.planStatus}{view.approved && t(' · 実施は別途確認', ' · Delivery checked separately')}</p>
        {view.outstanding.map((text, index) => <p key={index}>{text}</p>)}
      </div>
      {view.specified.length > 0 && <div className="circle-owners">{view.specified.map(({ request, reply }) =>
        <p key={request.id}><strong>{reply.owner}</strong> <span>{t('開始', 'Start')} {reply.startDate} / {t('再確認', 'Review')} {reply.reviewDate}</span></p>
      )}</div>}
    </section>
    <dialog className="circle-detail" data-testid="circle-detail" aria-labelledby="circle-detail-heading" ref={dialog}
      onClose={() => inspect(null)}>
      <header><h2 id="circle-detail-heading">{t('原文と条件', 'Wording and conditions')}</h2>
        <button type="button" onClick={() => dialog.current?.close()}>{t('閉じる', 'Close')} ×</button></header>
      {pair && detail && evidence(pair, detail.side)}
    </dialog>
    {printable && <div className="circle-print-actions">
      <button type="button" className="circle-link-button" data-testid="circle-print" onClick={() => window.print()}>
        {t('図と詳細を印刷・PDF保存', 'Print diagram and details or save as PDF')}
      </button>
    </div>}
    {printable && <div className="circle-paper">
      {view.pairs.map(row => <div key={row.number}>{sides.map(actor => evidence(row, actor))}</div>)}
    </div>}
    {(whyNote.trim() || whatNote.trim() || (!preview && view.initial.length > 0)) &&
      <details className="circle-note circle-initial-intent" data-testid="circle-initial-intent">
        <summary>{preview ? t('本人だけの補足', 'Worker’s private notes')
          : t('再選択前の行動候補と補足', 'Initial action candidates and notes')}</summary>
        {!preview && <p>{t('再選択前の希望です。今回の選択は05で確認できます。', 'Initial wishes. See 05 for the current choice.')}</p>}
        {!preview && view.initial.map(option => <p key={option.id}>{option.label[lang]}</p>)}
        {whyNote && <p>{t('目的への補足', 'Note on purpose')} · {whyNote}</p>}
        {whatNote && <p>{t('行動への補足', 'Note on actions')} · {whatNote}</p>}
      </details>}
  </div>;
}
