import { DemoReadingGuide } from './DemoReadingGuide';
import { Fragment } from 'react';
import { PlaybackDock, PlaybackSurface } from './PlaybackDock';
import { Brand } from './Brand';
import { OperationButton, OperationStatus } from './OperationState';
import { useLayoutEffect, useMemo, useState, useEffect, useRef, type CSSProperties } from 'react';
import { CirclePalette, tones } from '../circle/Appearance';
import { translation, type Copy } from '../circle/text';
import type { Language } from '../services/questions';
import {
  externalTerms,
  audit,
  authorize,
  context,
  current,
  demoCase,
  joint,
  lastChoice,
  newCase,
  projection,
  ready,
  visibleCases,
  type Account,
  type Case,
} from './case';
import { templates, scenario } from './scenarios';
import { createTimeline, dayLabel, demoTimeline, portableCounts, type Timeline } from './cycles';
import { createAssets, demoAssets, effectEvidence, type AssetsState } from './assets';
import { Assets, Future, Portable } from './AssetViews';
import { Cycles } from './CycleViews';
import { R3Timeline } from './R3Timeline';
import { Consultation, ConsultationDialogue } from './ConsultationView';
import { consultationLabels, ownConsultation, professionalNote, reviewConsultation, type ConsultationPath } from './consultation';
import { SheetDelivery, type SheetEvent } from './SheetDelivery';
import { FinishView } from './FinishView';
import { finishSummary } from './finish';
import { ManualGuide } from './ManualGuide';
import { choices, ChoiceView, ContextView, Offers, Sharing } from './Negotiation';
import { AgendaView, CircleView, DiffView } from './Meeting';
import { report, type Row } from './report';
import { frames, guideSelector, visibleGuideTarget } from './guide';
import '../circle/circle.css';
import './enterprise.css';
import { caseLabel, journey, journeyGuidance, matchesCase, workerOrder } from './intro';
import { IntroductionMap, Tutorial } from './Tutorial';
import { WatchThinkDo } from './WatchThinkDo';
import './enterprise-visual.css';

const actors: Record<Account, Copy> = {
  W: ["本人", "Employee"],
  O: ["職場の調整担当", "Workplace coordinator"],
  H: ["担当保健師", "Assigned occupational health nurse"],
  A: ["資源・条件の決裁担当", "Resource approver"],
  R: ["人事・組織改善担当", "HR and organizational learning"],
  X: ["運用監査担当", "Access and audit administrator"],
  outside: ['別の担当者（割当なし）', 'Other coordinator · unassigned'],
};
const names: Record<string, Copy> = {
  finish: ["⑩ 学びを持ち帰る", "10 · Take your learning forward"],
  consult: ["01　働き方について相談する", "01 · Talk about your working conditions"],
  clinical: ["担当する相談の記録", "Assigned consultation record"],
  board: ["体験する事例を選ぶ", "Choose an example"],
  context: ["今の働き方を振り返る", "Reflect on your working conditions"],
  choice: ["次はどのように進めますか？", "How would you like to proceed?"],
  share: ["職場に伝える内容を選ぶ", "Choose what to share"],
  outcome: ['今回の選択', 'Current choice'],
  offers: ["職場で整えられる条件を考える", "Explore available workplace support"],
  circle: ["本人と職場の目的を見比べる", "Compare both perspectives"],
  agenda: ["話し合いで確認したいこと", "Prepare for the discussion"],
  diff: ["話し合いの前後で変わったこと", "What changed after the discussion"],
  plan: ["取り組みと支援の計画を確認する", "Review the actions and support plan"],
  rate: ["今回の取り組みを振り返る", "Review this period"],
  reframe: ["次の条件を考える", "Consider the next arrangement"],
  timeline: ["取り組みと支援の経過", "Progress and workplace support over time"],
  assets: ["次の調整に活かせる学び", "Learning to carry forward"],
  hr: ["組織の学びと職場改善", "Organizational learning and workplace improvement"],
  report: ['調整の記録', 'Case report'],
  export: ["自分用の記録を保存する", "Save a personal copy"],
  future: ['将来のAIアシスト', 'Future AI assistance'],
  decision: ['資源の決裁', 'Resource approval'],
  audit: ['アクセスと変更の記録', 'Access and change log'],
};
const auditLabels: Record<string, Copy> = {
  choice: ['本人の選択を記録', 'Worker choice recorded'],
  grant: ['共有同意を記録', 'Sharing consent recorded'], withdraw: ['共有同意を撤回', 'Sharing consent withdrawn'],
  'context.confirmed': ['現状と課題を確認', 'Context confirmed'], 'context.rejected': ['整理案を却下', 'Draft rejected'],
  'freeze.pre': ['面談前の内容を確定', 'Pre-meeting terms recorded'], 'freeze.post': ['面談後の内容を記録', 'Post-discussion terms recorded'],
  'resource.confirmed': ['資源の決裁を記録', 'Resource authorization recorded'],
  purpose: ['目的を確認', 'Aim confirmed'], approve: ['計画を承認', 'Plan approved'],
  'access.paused': ['担当アクセスを停止', 'Assigned access suspended'], 'access.restored': ['担当アクセスを再開', 'Assigned access restored'],
  complaint: ['苦情を受付', 'Complaint received'], correction: ['訂正依頼を受付', 'Correction request received'],
  'observation.scope': ['観測の共有範囲を更新', 'Observation sharing updated'], 'local.export': ['端末への保存を記録', 'Local download recorded'],
};
function auditLabel(type: string, lang: Language) {
  const t = translation(lang);
  const [action, page] = type.split('.');
  if ((action === 'view' || action === 'followup') && Object.hasOwn(names, page)) {
    return t(...names[page]) + ' · ' + (action === 'view' ? t('閲覧', 'Viewed') : t('更新', 'Updated'));
  }
  return t(...(auditLabels[type] ?? ['操作を記録', 'Action recorded']));
}

const sections: Copy[] = [
  ["今の働き方", "Current working conditions"],
  ["条件のすり合わせと共有", "Arrangements and sharing"],
  ['面談と変更', 'Meeting and changes'],
  ['目標と引受', 'Goals and commitments'],
  ['経過', 'Timeline'],
  ["次の調整に活かせる学び", "Learning to carry forward"],
];

function History({ rows, lang, guided }: { rows: Row[]; lang: Language; guided: boolean }) {
  const t = translation(lang);
  const [q, search] = useState(''),
    [version, select] = useState(''),
    [cycle, period] = useState('');
  const filtered = rows.filter(
    (r) =>
      (!version || r.version === Number(version)) &&
      (!cycle || r.cycle === Number(cycle)) &&
      r.text.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <section data-testid="pb-history">
      {!guided && <OperationStatus t={t} state="readonly">{t('この役割で閲覧できる記録を検索・印刷できます。', 'Search and print the records visible to this role.')}</OperationStatus>}
      <p className="pb-muted">{effectEvidence(lang)}</p>
      <div className="pb-panel pb-tools">
        <label>
          {t('閲覧できる記録を検索', 'Search visible records')}
          <input type="search" data-testid="pb-search" value={q} onChange={(e) => search(e.target.value)} />
        </label>
        <details className="pb-meta">
          <summary>{t('版で絞り込む', 'Filter by version')}{version && ' · ' + t('適用中', 'Active')}</summary>
          <label>
            {t('版', 'Version')}
            <select value={version} onChange={(e) => select(e.target.value)}>
              <option value="">{t('すべて', 'All')}</option>
              {[...new Set(rows.map((r) => r.version).filter(Boolean))].map((k) => (
                <option key={k} value={k}>
                  v{k}
                </option>
              ))}
            </select>
          </label>
        </details>
        <label>
          {t('周期', 'Period')}
          <select value={cycle} onChange={(e) => period(e.target.value)}>
            <option value="">{t('すべて', 'All')}</option>
            {[...new Set(rows.map((r) => r.cycle).filter(Boolean))].map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </label>
        {!guided && <button onClick={() => window.print()}>{t('表示内容を印刷', 'Print visible entries')}</button>}
      </div>
      {!filtered.length && <p>{t("条件に合う記録はありません。検索条件を変更できます。", "No records match this search. You can change the filters.")}</p>}
      {sections.map((title, i) => {
        const visible = filtered.filter((r) => r.section === i + 1);
        return (
          !!visible.length && (
            <article key={i} className="pb-panel">
              <h2>
                <span className="pb-no">0{i + 1}</span>　{t(...title)}
              </h2>
              {visible.map((r, j) => (
                <div className="pb-line" key={j}>
                  {r.text}
                  {r.version !== undefined && (
                    <details className="pb-meta"><summary>{t('記録の版', 'Record version')}</summary>v{r.version}</details>
                  )}
                </div>
              ))}
            </article>
          )
        );
      })}
    </section>
  );
}

interface Bundle {
  s: Case;
  consultation?: ConsultationPath;
  timelines: Timeline[];
  assets: AssetsState;
}
function blank(lang: Language, id: string): Bundle {
  const s = newCase(id, lang);
  return { s, timelines: [], assets: createAssets(s.id) };
}
function example(lang: Language, index: number): Bundle {
  const s = demoCase(
    lang,
    index <= 1 ? 'worker' : index === 2 ? 'organization' : index <= 4 ? 'pre' : index === 5 ? 'post' : 'approved',
  );
  const n = frames[index][5] ?? (index >= 15 ? 6 : 0);
  return {
    s,
    timelines: index >= 7 ? [demoTimeline(s.template, s.id, s.snapshots.length, n)] : [],
    assets: index >= 16 ? demoAssets(s.id) : createAssets(s.id),
  };
}
const chapters = [
  ['consult', 'context', 'choice', 'share', 'outcome'],
  ['offers', 'circle', 'agenda', 'diff', 'decision'],
  ['plan', 'rate', 'reframe'],
  ['timeline', 'assets'],
  ['hr', 'audit', 'report', 'export', 'future'],
];
function pages(s: Case, role: Account) {
  if (role === 'R') return ['hr'];
  if (role === 'X') return ['audit'];
  if (role === 'A') return ['decision', 'report'];
  if (role === 'H') return professionalNote(s, role, 'consult') ? ['report', 'clinical'] : ['report'];
  if (role !== 'W' && role !== 'O') return [];
  const list = ['context'];
  if (role === 'W')
    list.push('consult', 'choice', ...(joint(lastChoice(s)?.kind) ? ['share'] : []), ...(lastChoice(s) ? ['outcome'] : []));
  if (role === 'O' && context(s, 'O')?.status === 'confirmed') list.push('offers');
  if (current(s)) list.push('circle', 'agenda', ...(current(s)?.stage === 'post' ? ['diff'] : []));
  if (ready(s, role)) list.push('plan', 'rate', 'reframe', 'timeline', 'assets');
  list.push('report');
  if (role === 'W' && ready(s, role)) list.push('export', 'future');
  return list;
}

type EnterpriseMode = 'demo' | 'play' | 'hand' | 'tour' | 'r3';

function Start({
  lang,
  start,
  language,
}: {
  lang?: Language;
  start: (mode: EnterpriseMode) => void;
  language: (l?: Language) => void;
}) {
  const t = translation(lang ?? 'ja');
  return (
    <div className="circle-app pb">
      <header className="pb-top">
        <Brand decorative />
        <span className="pb-edition">v2.4 · {t("体験版・架空の事例を使用しています", "Interactive demo · Fictional examples")}</span>
      </header>
      <main className={'pb-intro pb-entry' + (lang ? ' ux-entry' : '')}>
        <div className="pb-lead">
          <p className="pb-tag">{lang ? t("対話と学びで、働き方を整える", "Workplace conversations and learning") : '日本語 / English'}</p>
          <h1><span className="circle-sr">HACI Circle　</span>{t("一人ひとりの希望を、職場の力に。", "Better ways to work, together.")}</h1>
          {!lang && <p className="pb-english" lang="en">Better ways to work, together.</p>}
          <p className="pb-hero-lead">{t("本人の希望と職場が用意できる条件をすり合わせ、実際に何が変わったかを12週間の記録で振り返ります。", "Follow an employee and their workplace as they agree on support and review what changed over 12 weeks.")}</p>
          {!lang && <p className="pb-language-hint" lang="en">Explore a workplace conversation, its agreement and the 12-week record.</p>}
          <WatchThinkDo lang={lang ?? 'ja'}
            watch={lang ? t("サークルで本人の希望と職場の提案を見比べます。", "Compare the employee’s request and the workplace offer in the circle.") : "本人の希望と職場の提案 / Requests and offers"}
            think={lang ? t("どこまで合意し、職場の支援が実際に届いたかを考えます。", "Consider what both sides agreed and which support actually reached the employee.") : "合意と実際の支援 / Agreement and actual support"}
            action={lang ? t("一連の対話を見る、自分で選ぶ、時系列グラフから見る、のいずれかを選びます。", "Watch the walkthrough, make your own choices, or go straight to the timeline.") : "表示言語を選びます / Choose your language"} />
          <div className="pb-actions">
            {lang ? <>
              <button className="primary" data-testid="pb-start-play" onClick={() => start('play')}>{t("デモを連続再生", "Play the walkthrough")} <span>{t("140秒", "140 s")}</span></button>
              <button data-testid="pb-tour-start" onClick={() => start('tour')}>{t("使い方を見る", "Take a guided tour")}</button>
            </> : (['ja','en'] as const).map(l =>
              <button key={l} data-testid={'pb-lang-' + l} lang={l} className={l === 'ja' ? 'primary' : ''} onClick={() => language(l)}>
                {l === 'ja' ? '日本語' : 'English'}
              </button>)}
          </div>
          {lang && <>
            <p className="pb-route-note">{t("連続再生は時系列グラフと学習シートまで進みます。途中で一時停止できます。", "The walkthrough includes the timeline and learning sheets. Pause at any point.")}</p>
            <details className="pb-journey" data-testid="pb-journey">
              <summary>{t("ご相談から学びを持ち帰るまで", "From conversation to lasting learning")}</summary>
              <ol>{journey.map((heading, i) => <li key={heading[1]}><strong>{t(heading[0], heading[1])}</strong><p>{t(journeyGuidance[i][0], journeyGuidance[i][1])}</p></li>)}</ol>
              <p>{t("相談、調整、共有、振り返りへの参加はそれぞれ任意です。", "Consultation, workplace adjustments, sharing and follow-up are each optional.")}</p>
            </details>
            <section className="ux-shortcuts" aria-label={t('体験方法を選ぶ','Choose an experience')}>
              <button className="pb-shortcut-trend" data-testid="pb-start-r3" onClick={() => start('r3')}><span>{t("時系列グラフを見る", "Open the timeline chart")}<small>{t("目標、実施の記録、共有範囲がどう変わったかを確認できます。", "Compare goals, reported progress and sharing permissions over time.")}</small></span></button>
              <button data-testid="pb-start-hand" onClick={() => start('hand')}><span>{t("自分で操作してみる", "Explore a case yourself")}<small>{t("本人と職場、それぞれの立場から調整を体験します。", "Try making adjustments from the employee and workplace perspectives.")}</small></span></button>
              <button data-testid="pb-start-demo" onClick={() => start('demo')}><span>{t("12週間の調整を場面ごとに見る", "Browse the 12-week walkthrough by scene")}<small>{t("研修機会を整える事例で、対話から成果物までをたどります。", "Follow a training example from the first conversation to the learning records.")}</small></span></button>
            </section>
          </>}
        </div>
        {lang ? (
          <IntroductionMap lang={lang} />
        ) : (
          <div className="pb-graphic" aria-hidden="true">
            <div className="pb-track">
              <span>01　{t('希望', 'Intent')}</span>
              <span>02　{t('条件', 'Terms')}</span>
            </div>
            <div className="pb-disc">
              <div>
                <strong>HACI<br />Circle</strong>
              </div>
            </div>
            <div className="pb-track">
              <span>Day0</span>
              <i />
              <span>Day30</span>
              <i />
              <span>Day84</span>
            </div>
          </div>
        )}
      </main>
      <footer className="pb-foot">
        {lang && (
          <button className="quiet" onClick={() => language()}>
            日本語 / English
          </button>
        )}
        {import.meta.env.MODE !== 'external-demo' && <a href="?model=circle">{t("従来のHACI Circleを開く", "Open the original HACI Circle")}</a>}
        <span>{t("実際の健康情報は入力しないでください。録音や外部送信は行いません。", "Use fictional information only. This demo does not record audio or send information externally.")}</span>
      </footer>
    </div>
  );
}
export default function Enterprise() {
  const [lang, language] = useState<Language>(),
    [mode, start] = useState<EnterpriseMode>(),
    [attempt, restart] = useState(0);
  useLayoutEffect(() => {
    document.title = 'HACI Circle · Powered by CAVAM';
    document.documentElement.lang = lang ?? 'ja';
    if (mode !== 'hand') window.scrollTo(0, 0);
  }, [lang, mode]);
  if (lang && mode === 'r3')
    return <R3Timeline lang={lang} origin="home" close={() => start(undefined)} />;
  if (lang && mode === 'tour')
    return (
      <div className="circle-app pb">
        <Tutorial lang={lang} start={start} exit={() => start(undefined)} />
      </div>
    );
  if (!lang || !mode) return <Start lang={lang} language={language} start={start} />;
  return (
    <Session
      key={mode + '/' + attempt}
      replay={() => restart(value => value + 1)}
      lang={lang}
      guided={mode === 'demo' || mode === 'play'}
      continuous={mode === 'play'}
      switchMode={() => start(mode === 'hand' ? 'demo' : 'hand')}
      home={() => start(undefined)}
    />
  );
}

function revealPlaybackTarget(target: HTMLElement) {
  const pane = target.closest<HTMLElement>('[data-playback-scroll]');
  if (!pane) return;
  const rect = target.getBoundingClientRect();
  const bounds = pane.getBoundingClientRect();
  if (rect.top >= bounds.top && rect.bottom <= bounds.bottom) return;
  const zoom = bounds.height / pane.offsetHeight;
  const space = Math.max(0, (bounds.height - rect.height) / 2);
  pane.scrollBy({ top: (rect.top - bounds.top - space) / zoom, behavior: 'instant' });
}

function Session({
  lang,
  guided,
  continuous,
  switchMode,
  replay,
  home,
}: {
  lang: Language;
  guided: boolean;
  continuous: boolean;
  switchMode: () => void;
  replay: () => void;
  home: () => void;
}) {
  const t = translation(lang);
  const [guideVisible, setGuideVisible] = useState(true);
  const [reviewR3, setReviewR3] = useState(false);
  const [records, setRecords] = useState<Record<string, Bundle>>(() =>
    Object.fromEntries(templates.map((id) => [id, blank(lang, id)])),
  );
  const [who, account] = useState<Account>('W'),
    [active, open] = useState('UC-013'),
    [manual, go] = useState('board');
  const [openedCase, setOpenedCase] = useState(false), [pickRecord, setPickRecord] = useState(false);
  const [paused, pause] = useState(!continuous),
    [index, step] = useState(0),
    [period, turn] = useState(1),
    [color, theme] = useState('');
  const [delay, setDelay] = useState(7000);
  const [missing, setMissing] = useState<number>();
  const dirty = useRef(false);
  const timerDestination = useRef<number | undefined>(undefined);
  const [filter, setFilter] = useState('');
  const [stage, actor, ja, en, route, cycle] = frames[index];
  const stopped = index === frames.length - 1;
  const [demoSheetRole, setDemoSheetRole] = useState<'W'|'O'|'R'>('W');
  const [sheetLog, setSheetLog] = useState<SheetEvent[]>([]);
  const recordSheetEvent = (entry: SheetEvent) => setSheetLog(events => [...events, entry]);
  const role = guided ? (stopped ? demoSheetRole : actor) : who;
  const record = useMemo(
    () => (guided ? example(lang, index) : records[active]),
    [guided, index, lang, records, active],
  );
  const { s, timelines, assets } = record;
  const personalRoute = ownConsultation(s, role, record.consultation);
  const company = role === 'R' || role === 'X';
  const authorized = company || visibleCases([s], role).length > 0;
  const available = authorized ? pages(s, role) : [];
  const finishing = guided ? stopped : manual === 'finish';
  const page = finishing ? 'finish' : guided
    ? (route ?? stage)
    : company
      ? available[0]
      : manual === 'board' || !available.includes(manual)
        ? 'board'
        : manual;
  const scopedCase = !company && authorized && (guided || openedCase);
  const showCase = scopedCase && page !== 'board';
  const header = useRef<HTMLHeadingElement>(null);
  const worker = role === 'W';
  const side = worker || role === 'O' ? role : undefined;
  const plan = lastChoice(s)?.kind === 'private' ? -(lastChoice(s)?.rev ?? 1) : (current(s)?.revision ?? 0);
  const timeline = timelines.find((r) => r.planRevision === plan) ?? createTimeline(s.template, s.id, plan, plan < 0);
  const list = visibleCases(
    Object.values(records).map((r) => r.s),
    role,
  );
  const skin = worker ? tones.find((v) => v.id === color) : undefined;
  const screenKey = [role, active, page, index].join('/');
  useEffect(() => {
    if (!guided || paused || stopped) return;
    if (!visibleGuideTarget(header.current?.closest('main') ?? null, guideSelector(stage))) {
      setMissing(index);
      pause(true);
      return;
    }
    const hold = (event?: Event) => {
      if (event?.type === 'touchstart' && event.target instanceof Element && event.target.closest('.playback-dock')) return;
      pause(true);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hold();
    };
    document.addEventListener('visibilitychange', hold);
    document.addEventListener('keydown', escape);
    window.addEventListener('wheel', hold, { passive: true });
    window.addEventListener('touchstart', hold, { passive: true });
    window.addEventListener('scroll', hold, { passive: true });
    return () => {
      document.removeEventListener('visibilitychange', hold);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('wheel', hold);
      window.removeEventListener('touchstart', hold);
      window.removeEventListener('scroll', hold);
    };
  }, [guided, index, paused, stopped, delay, stage]);
  useLayoutEffect(() => {
    if (guided) return;
    header.current?.focus({ preventScroll: true });
  }, [screenKey, guided]);
  // Present the featured diagram or timeline only when the opt-in timer reaches it.
  // Paused reading and manual jumps keep their scroll position.
  useLayoutEffect(() => {
    if (!continuous || paused || timerDestination.current !== index) return;
    timerDestination.current = undefined;
    const root = header.current?.closest('main');
    if (!root) return;
    const featured = stage === 'agreement' ? '[data-testid="circle-figure"]'
      : stage === 'timeline' ? '[data-testid="pb-trend-actions"]' : undefined;
    if (featured) {
      const target = visibleGuideTarget(root, featured);
      if (target) revealPlaybackTarget(target);
    } else if (['agreement', 'timeline'].includes(frames[index - 1]?.[0])) {
      const pane = root.closest('[data-playback-scroll]');
      if (pane) pane.scrollTop = 0;
    }
  }, [continuous, index, paused, stage]);
  function locate() {
    pause(true);
    const target = visibleGuideTarget(header.current?.closest('main') ?? null, guideSelector(stage));
    if (!target) {
      setMissing(index);
      return;
    }
    setMissing(undefined);
    if (!target.matches('button, input, select, textarea, a[href], [tabindex]')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    revealPlaybackTarget(target);
  }
  function leave(action: () => void) {
    if (guided || !dirty.current || window.confirm(action === home ? t("入口に戻ると、この体験中の入力は残りません。戻りますか？", "Returning to the entry will discard the inputs from this demo session. Return to the entry?") : t("画面を移ると、この体験中の入力は残りません。移動しますか？", "Leaving this session will discard the entries you made. Would you like to leave?"))) action();
  }
  function put(patch: Partial<Bundle>) {
    if (guided || !authorized) return;
    dirty.current = true;
    setRecords((prev) => ({ ...prev, [active]: { ...prev[active], ...patch } }));
  }
  const update = (s: Case) => put({ s });
  // A view event contains the authorized role and section, never the body or search text.
  const lastView = useRef('');
  useEffect(() => {
    if (guided || !authorized || company || page === 'board' || page === 'consult' || page === 'clinical' || finishing) {
      lastView.current = '';
      return;
    }
    if (lastView.current === screenKey) return;
    lastView.current = screenKey;
    setRecords((prev) => ({ ...prev, [active]: { ...prev[active], s: audit(prev[active].s, role, 'view.' + page) } }));
  }, [active, authorized, company, finishing, guided, page, role, screenKey]);
  const handle = (person: Account) => {
    account(person);
    turn(1);
    setFilter('');
    setPickRecord(false);
    const keepCase = openedCase && visibleCases([s], person).length > 0 && manual !== 'board';
    setOpenedCase(keepCase);
    go(keepCase ? pages(s, person)[0] : 'board');
  };
  const props = { s, role: side ?? ('W' as const), guided, update, go };
  function display(x: Case) {
    if (role === 'W') return scenario(x.template, lang).title;
    const title = role === 'H' ? t('担当相談', 'Assigned consultation') : t('業務調整', 'Work adjustment');
    const position = list.findIndex(record => record.id === x.id) + 1;
    return position ? title + ' ' + position : title;
  }
  const phase = chapters.findIndex((v) => v.includes(page));
  const consent = lastChoice(s);
  const choices = (worker ? workerOrder : templates).filter(
    (k) =>
      list.some((x) => x.template === k) &&
      (!filter ||
        (worker ? matchesCase(k, filter, lang) : display(records[k].s).toLowerCase().includes(filter.toLowerCase()))),
  );
  function board() {
    return (
      <>
        {guided && <ConsultationDialogue s={s} />}
        {!guided && (
          <div className="pb-tools pb-board-meta">
            <input
              aria-label={t('ケースを検索', 'Search cases')}
              type="search"
              placeholder={t('表示中のケースから検索', 'Search visible cases')}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            <span>
              {choices.length} {t('件', 'visible')}
            </span>
          </div>
        )}
        {!choices.length && (
          <p className="pb-panel" data-testid="pb-empty">
            {t("この表示範囲に該当する記録はありません。", "There are no records available in this view.")}
          </p>
        )}
        <div className="pb-list">
          {(guided ? ['UC-013'] : choices).map((k) => {
            const x = records[k].s,
              p = scenario(k, lang);
            const d = lastChoice(x);
            const due = side ? current(x)?.offers[0]?.due : undefined;
            return (
              <button
                data-testid={worker ? 'pb-open-' + k : 'pb-assigned'}
                className="pb-list-row"
                key={k}
                disabled={guided}
                onClick={() => {
                  open(k);
                  setOpenedCase(true);
                  turn(1);
                  setFilter('');
                  go(pickRecord ? 'report' : worker && !records[k].consultation ? 'consult' : pages(x, role)[0]);
                  setPickRecord(false);
                }}
              >
                <span className="pb-no">{worker ? caseLabel(k, lang) : t('担当', 'Assigned')}</span>
                <span>
                  <strong>{display(x)}</strong>
                  <small>
                    {worker
                      ? d
                        ? t(...choicesCopy(d.kind))
                        : p.before
                      : t('権限内の記録を開く', 'View authorized records')}
                  </small>
                </span>
                <span>
                  {t(...actors[role])}
                  {side && <small>{due || t('期限未設定', 'No due date')}</small>}
                </span>
                <b>↗</b>
              </button>
            );
          })}
        </div>
        <p className="pb-muted">
          {t(
            '本人の選択はいつでも保留・撤回できます。法定手続や健康支援は別の経路で続きます。',
            'A worker can pause or withdraw. Health support and statutory processes continue separately.',
          )}
        </p>
      </>
    );
  }
  function content() {
    if (finishing) {
      const pick = !guided && !company && !scopedCase && list.length > 0;
      const summary = finishSummary(lang, role, scopedCase ? s : undefined, scopedCase ? timeline : undefined,
        scopedCase && ready(s, role) ? assets : undefined);
      if (!guided && scopedCase && personalRoute && personalRoute.status !== 'not_started') {
        const consultation = t(...consultationLabels[personalRoute.status]);
        if (personalRoute.status === 'deferred' || personalRoute.status === 'declined') {
          summary.held.push(consultation);
          if (!consent) summary.reason = consultation;
        } else summary.done.push(consultation);
      }
      if (role === 'R') summary.done.push(t('人事用の架空集計を開きました。', 'Opened the synthetic aggregate for HR.'));
      if (role === 'X') {
        const events = Object.values(records).flatMap(record => record.s.events.filter(e => e.actor === 'X'));
        const labels = [
          ['access.paused', t('担当のアクセスを停止', 'Suspended assigned access')],
          ['access.restored', t('担当のアクセスを再開', 'Restored assigned access')],
          ['complaint', t('苦情を受け付けた', 'Logged a complaint')],
          ['correction', t('訂正依頼を受け付けた', 'Logged a correction request')],
        ];
        for (const [type, label] of labels) {
          const count = events.filter(event => event.type === type).length;
          if (count) summary.done.push(label + ' × ' + count);
        }
      }
      return <>
        <FinishView lang={lang} guided={guided}
          summary={summary}
          recordsLabel={pick ? t('記録を確認するケースを選ぶ', 'Choose a case to review')
            : !company && !scopedCase ? t('閲覧できるケースを確認', 'Check available cases')
            : role === 'R' ? t('組織の集計を確認', 'Review the aggregate')
            : role === 'X' ? t('監査記録を確認', 'Review the audit log') : t("調整の記録を確認する", "View the adjustment record")}
          onRecords={() => {
            if (guided) {
              pause(true);
              const target = role === 'R' ? 'hr' : role === 'O' ? 'assets' : 'report';
              step(frames.findIndex(frame => frame[0] === target));
            }
            else if (company) go(available[0]);
            else if (scopedCase) go('report');
            else { setPickRecord(pick); go('board'); }
          }}
          onReplay={() => { if (guided) { setMissing(undefined); step(0); pause(false); } else leave(replay); }}
          onHome={() => leave(home)}>
          {guided && <label className="sheet-role">{t("学習シートを確認する立場", "Choose whose learning sheet to review")}
            <select data-testid="sheet-demo-role" value={demoSheetRole} onChange={e => setDemoSheetRole(e.target.value as typeof demoSheetRole)}>
              {(['W','O','R'] as const).map(k => <option value={k} key={k}>{t(...actors[k])}</option>)}
            </select>
          </label>}
          {!guided && (scopedCase || role === 'R') && <p className="pb-notice" data-testid="sheet-handoff-scope">
            {role === 'R' ? t('人事は審査済みの組織学習資産と独立集計を制度改善に利用します。', 'HR uses reviewed organizational learning and independent aggregates to improve procedures.')
              : role === 'W' ? t('本人は自分で確認した調整と学びを保存できます。この操作で職場や人事には送信されません。','You can keep your reviewed adjustments and learning. This action sends nothing to the workplace or HR.')
              : role === 'O' ? t('職場は許可された条件と、自ら確認した手順を保存できます。人事への公開には別の審査が必要です。','The workplace can keep authorized terms and its own reviewed procedures. Release to HR requires separate review.')
              : t('この役割では、許可された記録を画面で確認できます。','This role can review its authorized records on screen.')}
          </p>}
          {(role === 'W' || role === 'O' || role === 'R') && <SheetDelivery
            input={role === 'R' ? {role,lang} : {role,lang,demonstrationEnded:guided,s:scopedCase ? s : undefined,
              timeline:scopedCase ? timelines.find(value => value.planRevision === plan) : undefined,
              assets:scopedCase ? assets : undefined,
              consultationExit: scopedCase && (personalRoute?.status === 'declined' || personalRoute?.status === 'deferred')
                ? personalRoute.status : undefined}}
            onEvent={recordSheetEvent} history={sheetLog} />}
        </FinishView>
        {!guided && scopedCase && worker && consent?.kind === 'stop' && (
          <p className="pb-panel" data-testid="pb-outcome">{t(
            '健康支援は引き続き利用できます。別の担当者や専門職への相談も選べます。',
            'Health support remains available. You can still consult another contact or professional.',
          )}</p>
        )}
        {guided && worker && <details className="pb-panel"><summary>{t('補足　将来のAIアシスト','Optional · Future AI assistance')}</summary><Future lang={lang} /></details>}
      </>;
    }
    if (page === 'board') return board();
    if (!authorized) return null;
    if (page === 'consult' && worker && !guided) return <Consultation s={s} path={personalRoute} save={(status, picks, next) => {
      const route = reviewConsultation(s, role, status, picks);
      if (route) { put({ consultation: route }); go(next); }
    }} />;
    if (page === 'clinical' && role === 'H') return <section className="pb-panel" data-testid="pb-professional-note">
      <h2>{t('専門職専用の相談記録', 'Professional consultation record')}</h2>
      <p>{professionalNote(s, role, 'consult')}</p>
      <p className="pb-muted">{t("架空の事例に付属する専門職の参考記録です。今回の体験とは別に管理しています。", "This reference note belongs to the fictional case. It is kept separately from the current session.")}</p>
    </section>;
    if (page === 'hr')
      return <>
        <SheetDelivery input={{ role:'R', lang }} onEvent={recordSheetEvent} history={sheetLog} />
        <Assets role="R" lang={lang} value={createAssets('aggregate')} guided={guided} onChange={() => {}} />
      </>;
    if (page === 'audit')
      return (
        <section className="pb-panel" data-guide-audit onClick={event => {
          if ((event.target as Element).closest('button')) dirty.current = true;
        }}>
          <h2>{t("操作とアクセスの履歴", "Activity and access history")}</h2>
          <OperationStatus t={t} state="readonly">{t('履歴の内容は固定されています。', 'Existing audit entries are fixed.')}</OperationStatus>
          <OperationStatus t={t} state="editable">{t('担当アクセスを停止・再開するか、受付を記録できます。', 'Suspend or restore assigned access, or log a request.')}</OperationStatus>
          {Object.values(records).map(({ s: x }, index) => (
            <div key={x.id} className="pb-line">
              <strong>{t('運用記録', 'Operational record')} {index + 1}</strong>
              <details className="pb-meta"><summary>{t('記録の識別情報', 'Record identifier')}</summary>{x.id}</details>
              <div className="pb-actions">
                <button
                  onClick={() =>
                    setRecords({
                      ...records,
                      [x.template]: {
                        ...records[x.template],
                        s: audit(
                          { ...x, accessPaused: !x.accessPaused },
                          'X',
                          x.accessPaused ? 'access.restored' : 'access.paused',
                        ),
                      },
                    })
                  }
                >
                  {x.accessPaused
                    ? t('担当のアクセスを再開', 'Restore assigned access')
                    : t('担当のアクセスを停止', 'Suspend assigned access')}
                </button>
                {(['complaint', 'correction'] as const).map((k) => (
                  <button
                    key={k}
                    onClick={() =>
                      setRecords({ ...records, [x.template]: { ...records[x.template], s: audit(x, 'X', k) } })
                    }
                  >
                    {k === 'complaint' ? t('苦情受付', 'Log complaint') : t('訂正依頼受付', 'Log correction request')}
                  </button>
                ))}
              </div>
              {x.events.map((e, i) => (
                <div key={i}>
                  <p>{new Date(e.at).toLocaleString(lang)} · {t(...actors[e.actor])} · {auditLabel(e.type, lang)}</p>
                  <details className="pb-meta"><summary>{t('操作の詳細', 'Event details')}</summary>
                    {e.actor} · {e.type} · v{e.revision} · {e.at}
                  </details>
                </div>
              ))}
            </div>
          ))}
        </section>
      );
    if (page === 'report')
      return (
        <>
          <History rows={report(s, role, timelines, assets)} lang={lang} guided={guided} />
          {!guided && worker && ready(s, role) && (
            <button onClick={() => go('export')}>{t('任意の持出しを見る', 'Optional personal copy')} →</button>
          )}
        </>
      );
    if (page === 'decision' && role === 'A')
      return (
        <section className="pb-panel">
          <p>{projection(s, 'A', 'resource').request}</p>
          {externalTerms(s).map((text) => (
            <p key={text}>{text}</p>
          ))}
          <OperationButton t={t} reason={s.authority.includes(s.snapshots.length)
              ? t('現行版の資源確認を記録しました。条件が改版された場合に再確認します。', 'Resource authorization is recorded for this revision. New terms require another check.')
              : t('面談後の版が記録された後、この版で共有された資源条件を確認できます。', 'Review the shared resource terms after the post-meeting revision is recorded.')} confirmed={s.authority.includes(s.snapshots.length)}
            data-guide-authorize
            disabled={current(s)?.stage !== 'post' || s.authority.includes(s.snapshots.length)}
            onClick={() => update(authorize(s, role, s.snapshots.length))}
          >
            {s.authority.includes(s.snapshots.length)
              ? t('決裁確認済み', 'Authorized')
              : t('この版の資源を確認', 'Authorize this revision’s resources')}
          </OperationButton>
        </section>
      );
    if (!side) return null;
    switch (page) {
      case 'context':
        return <ContextView {...props} initialPicks={personalRoute && personalRoute.contextRevision === (context(s, 'W')?.revision ?? 0) ? personalRoute.functional : undefined} />;
      case 'choice':
        return <ChoiceView {...props} />;
      case 'share':
        return <Sharing {...props} />;
      case 'offers':
        return <Offers {...props} />;
      case 'circle':
        return <CircleView {...props} />;
      case 'agenda':
        return <AgendaView {...props} />;
      case 'diff':
        return <DiffView {...props} />;
      case 'outcome':
        return (
          <section className="pb-panel" data-testid="pb-outcome">
            <h2>{consent && t(...choicesCopy(consent.kind))}</h2>
            <p>
              {t(
                '健康支援は引き続き利用できます。担当者や専門職への相談はいつでも可能です。送信は行っていません。',
                'Health support remains available. Consult another contact or professional at any time. Nothing was sent.',
              )}
            </p>
            <div className="pb-actions">
              {ready(s, role) && (
                <button className="primary" onClick={() => go('plan')}>
                  {t('任意のフォローを設定', 'Set up optional follow-up')}
                </button>
              )}
              <button onClick={() => go('choice')}>{t('選び直す', 'Choose again')}</button>
              <button onClick={() => go('board')}>{t('一覧に戻る', 'Back to cases')}</button>
              <button data-testid="pb-outcome-finish" onClick={() => go('finish')}>{t('終了して振り返る', 'Finish and review')}</button>
            </div>
          </section>
        );
      case 'plan':
      case 'rate':
      case 'reframe':
      case 'timeline':
        return (<>
          {guided && page === 'timeline' && s.template === 'UC-013' && (
            <button data-testid="pb-open-r3" onClick={() => {pause(true);setReviewR3(true);}}>
              {t('R3の12週間と比較する', 'Explore the R3 twelve-week example')} →
            </button>
          )}
          <Cycles
            value={timeline}
            onChange={(v) => {
              if (ready(s, role) && v.caseId === s.id && v.planRevision === plan)
                put({
                  s: audit(
                    s,
                    role,
                    v.grants.length !== timeline.grants.length ? 'observation.scope' : 'followup.' + page,
                  ),
                  timelines: [...timelines.filter((x) => x.planRevision !== plan), v],
                });
            }}
            role={side}
            lang={lang}
            view={page}
            guided={guided}
            cycle={guided ? (cycle ?? 1) : period}
            onCycle={(n) => {
              if (!guided) turn(n);
            }}
            onNavigate={
              guided
                ? undefined
                : (view, n) => {
                    if (available.includes(view)) {
                      turn(n);
                      go(view);
                    }
                  }
            }
            privateOnly={plan < 0}
          />
        </>);
      case 'assets':
        return <Assets role={side} lang={lang} value={assets} onChange={(assets) => put({ assets })} guided={guided} />;
      case 'export':
        return (
          <>
            <Portable
              lang={lang}
              counts={portableCounts(timeline)}
              template={s.template}
              guided={guided}
              onReceipt={() => update(audit(s, 'W', 'local.export'))}
            />
            {!guided && (
              <button onClick={() => go('future')}>
                {t('最後に、将来の構想を見る', 'Finally, explore the future concept')} →
              </button>
            )}
          </>
        );
      case 'future':
        return <Future lang={lang} />;
    }
  }
  if (guided && reviewR3) return <R3Timeline lang={lang} origin="demo" close={() => setReviewR3(false)} />;
  const Surface = guided ? PlaybackSurface : Fragment;
  return (
    <div
      className={'circle-app pb' + (guided ? ' ux-detailed' : '') + (role === 'O' ? ' circle-organization' : '')}
      style={skin ? ({ '--accent': skin.accent, '--tint': skin.tint } as CSSProperties) : undefined}
    >
      <Surface>
      <header className="pb-top">
        <Brand />
        <span className="pb-demo-label">{t("体験版・架空の事例", "Interactive demo · Fictional example")}</span>
        <div className="pb-controls">
          <button onClick={() => leave(switchMode)} data-testid="pb-switch">
            {guided ? t("自分で操作してみる", "Explore a case yourself") : t('自動デモ', 'Guided demo')}
          </button>
          {guided ? <button onClick={() => leave(home)}>{t('入口へ', 'Home')}</button>
            : !finishing && <button data-testid="pb-finish" onClick={() => go('finish')}>{t('終了して振り返る', 'Finish and review')}</button>}
        </div>
      </header>
      {guided ? (
        <aside
          className="pb-guide"
          data-testid="pb-demo"
          data-status={stopped ? 'completed' : paused ? 'paused' : 'running'}
          data-stage={stage}
        >
          <div>
            <div className="pb-tag ux-guide-heading">
              <span>
                {stopped ? t('デモ完了', 'Complete') : t('自動デモ', 'Guided demo')}　{index + 1} / {frames.length}　·　
                {t(...actors[role])}
              </span>

            </div>
            <p aria-live="polite">{t(ja, en)}</p>
            {missing === index && <p role="alert" data-testid="pb-missing-target">{t("案内先を確認できませんでした。画面を確認してから再試行できます。", "The guided section is not available. Review the screen and try again.")}</p>}
          </div>
        </aside>
      ) : (
        <div className="pb-bar">
          <label>
            {t("体験する立場", "Demo role")}
            <select aria-describedby="pb-account-scope" data-testid="pb-account" value={role} onChange={(e) => handle(e.target.value as Account)}>
              {Object.entries(actors).map(([k, v]) => (
                <option value={k} key={k}>
                  {t(...v)}
                </option>
              ))}
            </select>
          </label>
          <small id="pb-account-scope">{t('この立場で確認できる記録のみ表示しています。', 'This view shows only the records available to this role.')}</small>
          {showCase && !finishing && (
            <label>
              {t('表示する画面', 'View')}
              <select data-testid="pb-view" value={page} onChange={(e) => go(e.target.value)}>
                {available.map((k) => (
                  <option value={k} key={k}>
                    {t(...names[k])}
                  </option>
                ))}
              </select>
            </label>
          )}
          {showCase && !finishing && (
            <button
              onClick={() => {
                go('board');
                setFilter('');
              }}
            >
              {t("事例の一覧", "Examples")}
            </button>
          )}
          {worker && (
            <details>
              <summary>{t('配色', 'Color')}</summary>
              <CirclePalette value={color} lang={lang} onChange={theme} />
            </details>
          )}
        </div>
      )}
      <main
        className="pb-main"
        data-testid="pb-screen"
        data-page={page}
        data-guide={guided ? stage : undefined}
        key={screenKey}
        onInputCapture={() => { if (!guided) dirty.current = true; }}
        onFocusCapture={() => {
          if (guided) pause(true);
        }}
        onTouchStartCapture={() => {
          if (guided) pause(true);
        }}
        onClickCapture={(e) => {
          if (guided) pause(true);
          else if ((e.target as Element).closest('[data-testid^="pb-pick-"][aria-pressed]')) dirty.current = true;
        }}
      >
        {!guided && !finishing && page !== 'board' && (
          <ol className="pb-steps">
            {[t('希望', 'Aim'), t("条件の相談", "Discussion"), t('実行', 'Action'), t('経過', 'Review'), t('記録', 'Report')].map(
              (label, i) => (
                <li key={label} aria-current={phase === i ? 'step' : undefined}>
                  {label}
                </li>
              ),
            )}
          </ol>
        )}
        <div className="pb-heading">
          <div>
            <p className="pb-tag">
              {t(...actors[role])}
              {showCase
                ? '　/　' + (worker ? caseLabel(s.template, lang) + ' · ' : '') + display(s)
                : ''}
            </p>
            <h1 tabIndex={-1} ref={header}>
              {t(...names[page])}
            </h1>
          </div>
          {showCase && (
            <span className="pb-muted">
              {t('架空の基準日', 'Simulated date')}　{s.day}
            </span>
          )}
        </div>
        {!guided && <ManualGuide page={page} role={role} lang={lang} visible={guideVisible}
          toggle={() => setGuideVisible(value => !value)} />}
        {guided && <DemoReadingGuide lang={lang} stage={stage} />}
        {content()}
      </main>
      <footer className="pb-foot">
        <span>
          {t(
            'デモ用の役割切替です。実認証・外部送信なし。入口に戻ると記録を消去します。',
            'Simulated roles only. No authentication or dispatch. Returning home clears this session.',
          )}
        </span>
        {import.meta.env.MODE !== 'external-demo' && <a href="?model=circle">{t("従来のHACI Circleを開く", "Open the original HACI Circle")}</a>}
      </footer>
      </Surface>
      {guided && <PlaybackDock lang={lang} onLocate={locate} retryTarget={missing === index} index={index} duration={delay} playing={!paused && !stopped}
        titles={frames.map(([key, actor, , , route, cycle]) => (cycle ? dayLabel(cycle * 14) + ' · ' : '') +
          t(...names[route ?? key]) + ' · ' + t(...actors[actor]))}
        onSpeed={setDelay} onJump={next => { pause(true); step(next); }} onPause={() => pause(true)}
        onPlay={() => { if (stopped) step(0); setMissing(undefined); pause(false); }}
        onAdvance={() => {
          if (visibleGuideTarget(header.current?.closest('main') ?? null, guideSelector(stage))) {
            timerDestination.current = index + 1;
            step(index + 1);
          } else { setMissing(index); pause(true); }
        }} />}
    </div>
  );
}

function choicesCopy(d: keyof typeof choices) {
  return choices[d];
}
