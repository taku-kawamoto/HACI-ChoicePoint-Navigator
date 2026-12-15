import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { InspectorTab } from './WorkspaceChrome';
import type { Language } from '../services/questions';

const steps = [
  {
    pane: ['本人の目標', 'Worker’s goals'],
    target: 'goal-up-wellbeing',
    title: ['いま、何を大切にしたいですか？', 'What matters most right now?'],
    purpose: ['本人の優先事項から、最初に聞く問いを決めます。', 'Start with the worker’s priorities to decide which question to ask first.'],
    action: ['目標を選ぶか、矢印で順番を変えます。', 'Choose priorities or use the arrow buttons to reorder them.'],
    check: ['最初の問い', 'First question'],
  },
  {
    pane: ['根拠と意思決定', 'Evidence & decisions'],
    target: 'conditions',
    title: ['この仕事を、どんな条件なら試せますか？', 'Under what conditions could we try this?'],
    purpose: ['部署が提供できる資源と本人の条件を照合し、同じ計画版を確認します。', 'Check department resources against the worker’s conditions, then review the same plan revision.'],
    action: ['資源の対照例を選び、本人と部署の判断を試します。保留も選べます。', 'Choose a resource example and try the worker and department decisions. You can also hold the plan.'],
    check: ['現在の計画状態', 'Current plan state'],
  },
  {
    pane: ['根拠と意思決定', 'Evidence & decisions'],
    target: 'sharing-heading',
    title: ['どう振り返り、誰に何を共有しますか？', 'How will you review it, and who may see which fields?'],
    purpose: ['支援の選択と共有への同意を分けて確認します。', 'Review the support choice and consent to share as separate decisions.'],
    action: ['支援、宛先、目的、項目を選び、共有プレビューを確かめます。', 'Choose support, a recipient, purpose and fields, then inspect the sharing preview.'],
    check: ['現在の共有プレビュー', 'Current sharing preview'],
  },
  {
    pane: ['キャリア軌道マップ', 'Career trajectory map'],
    target: 'horizon-12m',
    title: ['計画と架空観測の時点を見分ける', 'Distinguish plans and fictional observations'],
    purpose: ['選んだ時点で、架空の根拠と座標の表示条件を確認します。', 'Inspect the fictional evidence and plotting conditions at the selected time.'],
    action: ['時点を変更し、軌道マップか項目表から状態を選びます。', 'Change the time and select a state on the map or in the item table.'],
    check: ['選んだ時点と状態', 'Selected time and state'],
  },
  {
    pane: ['項目別比較・分布', 'Item comparison and distributions'],
    target: 'compare-a',
    title: ['計画と観測を並べて読む', 'Read plans and observations side by side'],
    purpose: ['値の種別と参照枠から、比較できる範囲を確かめます。', 'Check what comparisons the value types and reference frames allow.'],
    action: ['AとBで比較する状態を選び、項目表と不足を見ます。', 'Select states A and B and inspect the item table and gaps.'],
    check: ['現在の比較', 'Current comparison'],
  },
] as const;

const tabs: InspectorTab[] = ['evidence', 'foothold', 'sharing', 'evidence', 'evidence'];

export function HandsOnCoach({ lang, results, onTab, children }: {
  lang: Language; results: string[]; onTab: (tab: InspectorTab) => void; children: (coach: ReactNode) => ReactNode;
}) {
  const ja = lang === 'ja';
  const locale = ja ? 0 : 1;
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(true);
  const [jump, setJump] = useState(0);
  const workspace = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const step = steps[index];

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && workspace.current?.getClientRects().length) {
        setOpen(false);
        setJump(0);
        toggle.current?.focus({ preventScroll: true });
      }
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !jump) return;
    const element = workspace.current?.querySelector<HTMLElement>(`[data-demo-target="${step.target}"]`);
    if (!element) return;
    element.classList.add('hands-on-target');
    element.scrollIntoView({ block: 'center', behavior: 'instant' });
    const hadTabIndex = element.hasAttribute('tabindex');
    if (element.tabIndex < 0 && !hadTabIndex) element.tabIndex = -1;
    element.focus({ preventScroll: true });
    return () => {
      element.classList.remove('hands-on-target');
      if (!hadTabIndex) element.removeAttribute('tabindex');
    };
  }, [index, jump, open, step.target]);

  function move(next: number) {
    setJump(0);
    setIndex(next);
    onTab(tabs[next]);
  }

  function close() {
    setOpen(false);
    setJump(0);
    toggle.current?.focus({ preventScroll: true });
  }

  const coach = <aside className="hands-on-coach" aria-label={ja ? 'ハンズオンの操作案内' : 'Hands-on walkthrough'} data-testid="hands-on-coach">
      <button ref={toggle} className="quiet" type="button" aria-expanded={open} onClick={() => open ? close() : setOpen(true)}>
        {open ? (ja ? '操作案内を閉じる' : 'Close hands-on instructions') : (ja ? '操作案内を再表示' : 'Show hands-on instructions')}
      </button>
      {open && <section className="hands-on-popover surface" aria-label={step.title[locale]}>
        <div><p className="kicker">{step.pane[locale]}</p><h2>{step.title[locale]}</h2></div>
        <dl><dt>{ja ? '目的' : 'Purpose'}</dt><dd>{step.purpose[locale]}</dd>
          <dt>{ja ? '操作' : 'Action'}</dt><dd>{step.action[locale]}</dd>
          <dt>{ja ? '画面の結果' : 'On-screen result'}</dt><dd data-testid="hands-on-result">{step.check[locale]} · {results[index]}</dd>
        </dl>
        <div className="actions">
          <button type="button" disabled={index === 0} onClick={() => move(index - 1)}>{ja ? '前へ' : 'Previous'}</button>
          <button type="button" disabled={index === steps.length - 1} onClick={() => move(index + 1)}>{ja ? '次へ' : 'Next'}</button>
          <button type="button" onClick={() => { onTab(tabs[index]); setJump(count => count + 1); }}>
            <span aria-hidden="true">↓ </span>{ja ? '操作箇所へ' : 'Go to the control'}
          </button>
        </div>
      </section>}
    </aside>;
  return <div ref={workspace}>
    {children(coach)}
  </div>;
}
