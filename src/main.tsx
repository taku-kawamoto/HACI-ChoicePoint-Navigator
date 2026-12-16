import { lazy, StrictMode, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Language } from './services/questions';
import { Workspace, type RememberedWorkspace } from './Workspace';
import { AutoDemo } from './components/AutoDemo';
import { CaseEntry, DemoBrand, LanguageEntry, WhyEntry, type WorkMode } from './components/Welcome';
import { CaseRecap } from './components/CaseRecap';
import { FollowUpWhy } from './components/FollowUpWhy';
import type { CaseSession } from './demo/caseRecap';
import './styles.css';
import './onboarding.css';
import './components/golden-circle.css';

const Enterprise = lazy(() => import('./enterprise/Enterprise'));
const CircleApp = lazy(() => import('./circle/CircleApp'));

const CandidateGallery = lazy(async () => {
  const { CandidateGallery: Gallery } = await import('./components/CandidateGallery');
  return { default: Gallery };
});

type Stage = 'language' | 'why' | 'intro' | 'case' | 'recap' | 'gallery' | 'follow-up';

function App() {
  const [lang, setLang] = useState<Language>('ja');
  const [stage, setStage] = useState<Stage>('language');
  const [mode, setMode] = useState<WorkMode | null>(null);
  const [recap, setRecap] = useState<CaseSession | null>(null);
  const handsOn = useRef<RememberedWorkspace | undefined>(undefined);
  const handsSession = useRef<CaseSession | null>(null);
  const guideSession = useRef<CaseSession | null>(null);
  const main = useRef<HTMLDivElement>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const returningToCase = useRef(false);

  useLayoutEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useLayoutEffect(() => {
    if (stage === 'case' && returningToCase.current) {
      returningToCase.current = false;
      const reviewButton = workspace.current?.querySelector<HTMLButtonElement>('[data-testid="case-recap"]');
      reviewButton?.focus();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (stage === 'case') return;
    const heading = main.current?.querySelector<HTMLElement>('h1') ?? main.current?.querySelector<HTMLElement>('main');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  }, [stage]);

  function chooseLanguage(language: Language) {
    setLang(language);
    setStage('why');
  }

  function changeMode(next: WorkMode) {
    setRecap(null);
    setMode(next);
    setStage('case');
  }

  function backToModes() {
    setRecap(null);
    setMode(null);
    setStage('intro');
  }

  function restartCase() {
    handsOn.current = undefined;
    handsSession.current = null;
    guideSession.current = null;
    backToModes();
  }

  function openRecap() {
    const snapshot = (mode === 'auto' ? guideSession : handsSession).current;
    if (!snapshot) return;
    setRecap(snapshot);
    setStage('recap');
  }

  const ja = lang === 'ja';
  const content = {
    recap: ja ? 'このケースの振り返り' : 'Case review',
    gallery: ja ? 'ケースを見る' : 'Browse the cases',
    toCase: ja ? '操作に戻る' : 'Return to the case',
    retry: ja ? '代表ケースをもう一度' : 'Try the representative case again',
    end: ja ? '言語選択に戻る' : 'Back to language selection',
  };

  return <>
    {mode && <div ref={workspace} hidden={stage !== 'case'} className="case-workspace" data-stage="case">
      {mode === 'auto'
        ? <AutoDemo lang={lang} onLanguage={setLang} onModes={backToModes} onHandsOn={() => changeMode('hands-on')}
          captureSession={guideSession} onRecap={openRecap} />
        : <Workspace lang={lang} onLanguage={setLang} onModes={backToModes} remember={handsOn}
          captureSession={handsSession} onRecap={openRecap} />}
    </div>}
    {stage !== 'case' && <div ref={main}>
      {stage === 'language' && <LanguageEntry onLanguage={chooseLanguage} />}
      {stage === 'why' && <WhyEntry lang={lang} onNext={() => setStage('intro')} onBack={() => setStage('language')} />}
      {stage === 'intro' && <CaseEntry lang={lang} onMode={changeMode} onBack={() => setStage('why')} onLanguage={() => setStage('language')} />}
      {stage === 'recap' && recap && <main className="stage-page" data-stage="recap">
        <DemoBrand />
        <CaseRecap lang={lang} session={recap} />
        <div className="stage-actions">
          <button className="primary" type="button" data-testid="view-candidates" onClick={() => setStage('gallery')}>{content.gallery}</button>
          <button type="button" data-testid="return-to-case" onClick={() => { returningToCase.current = true; setStage('case'); }}>{content.toCase}</button>
        </div>
      </main>}
      {stage === 'gallery' && <main className="stage-page" data-stage="gallery">
        <DemoBrand />
        <Suspense fallback={<p role="status">{ja ? 'ケースを読み込み中' : 'Loading cases'}</p>}>
          <CandidateGallery locale={lang} onContinue={() => setStage('follow-up')} />
        </Suspense>
        {recap && <div className="stage-actions">
          <button type="button" onClick={() => setStage('recap')}>{content.recap}</button>
        </div>}
      </main>}
      {stage === 'follow-up' && <main className="stage-page" data-stage="follow-up">
        <DemoBrand />
        <FollowUpWhy locale={lang} />
        <div className="stage-actions">
          <button className="primary" type="button" data-testid="retry-case" onClick={restartCase}>{content.retry}</button>
          <button type="button" data-testid="view-candidates" onClick={() => setStage('gallery')}>{content.gallery}</button>
          {recap && <button type="button" onClick={() => setStage('recap')}>{content.recap}</button>}
          <button className="quiet" type="button" onClick={() => { restartCase(); setStage('language'); }}>{content.end}</button>
        </div>
      </main>}
    </div>}
  </>;
}

const model = new URLSearchParams(window.location.search).get('model');
createRoot(document.getElementById('root')!).render(<StrictMode>
  {model === 'enterprise' || model === 'circle' ? <Suspense fallback={<p role="status">読み込み中 / Loading</p>}>
    {model === 'enterprise' ? <Enterprise /> : <CircleApp />}
  </Suspense> : <App />}
</StrictMode>);
