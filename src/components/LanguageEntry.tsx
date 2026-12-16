import type { Language, Localized } from '../services/questions';

export function DemoBrand({ version = 'v0.5' }: { version?: string }) {
  return <div className="welcome-brand brand">
    <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
    <span><strong>HACI</strong><small>Choice Point Navigator · {version}</small></span>
  </div>;
}

export function LanguageEntry({ onLanguage, descriptions, version }: {
  onLanguage: (lang: Language) => void; descriptions: Localized; version?: string;
}) {
  return <main className="welcome" data-stage="language" data-testid="language-selection">
    <DemoBrand version={version} />
    <h1><span lang="ja">言語を選択</span><span className="welcome-en-title" lang="en">Choose your language</span></h1>
    <div className="welcome-choices welcome-languages">
      {(['ja', 'en'] as const).map(lang => <section className="surface mode-card" key={lang} lang={lang}>
        <p>{descriptions[lang]}</p>
        <button type="button" onClick={() => onLanguage(lang)}>{lang === 'ja' ? '日本語' : 'English'}</button>
      </section>)}
    </div>
  </main>;
}
