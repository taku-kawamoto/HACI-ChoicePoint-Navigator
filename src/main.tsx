import { StrictMode, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Language } from './services/questions';
import { Workspace, type RememberedWorkspace } from './Workspace';
import { AutoDemo } from './components/AutoDemo';
import { Welcome, type WorkMode } from './components/Welcome';
import './styles.css';
import './onboarding.css';

function App() {
  const [lang, setLang] = useState<Language | null>(null);
  const [mode, setMode] = useState<WorkMode | null>(null);
  const handsOn = useRef<RememberedWorkspace | undefined>(undefined);

  useLayoutEffect(() => { document.documentElement.lang = lang ?? 'ja'; }, [lang]);

  function changeMode(next: WorkMode | null) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setMode(next);
  }

  if (lang === null || mode === null) {
    return <Welcome lang={lang} onLanguage={setLang} onMode={changeMode} />;
  }
  const onModes = () => changeMode(null);

  return mode === 'auto'
    ? <AutoDemo lang={lang} onLanguage={setLang} onModes={onModes} onHandsOn={() => changeMode('hands-on')} />
    : <Workspace lang={lang} onLanguage={setLang} onModes={onModes} remember={handsOn} />;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
