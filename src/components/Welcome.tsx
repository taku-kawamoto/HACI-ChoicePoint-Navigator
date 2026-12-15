import type { Language } from '../services/questions';

export type WorkMode = 'auto' | 'hands-on';

const descriptions = {
  ja: {
    purpose: '本人が学びたいことと部署の仕事をつなぎ、試せる育成計画を考えるデモです。条件を確かめ、誰に何を共有するかを選べます。',
    auto: '模擬AIが架空ケースを実演します。4つの画面の役割から、目的 → 操作 → 結果を一手ずつ確認できます。連続再生も選べます。',
    handsOn: '目標、部署との折衝、支援、権限プレビューを自分のペースで試せます。',
    boundaries: '架空データ · 模擬AI · 暫定指標／未校正',
  },
  en: {
    purpose: 'Explore a development plan that connects what a worker wants to learn with what their department needs. Check what makes it feasible and choose what each recipient can see.',
    auto: 'Learn what each pane does, then follow a fictional case one step at a time: purpose → action → result. A mock AI guide performs the controls. Continuous autoplay is also available.',
    handsOn: 'Explore goals, department negotiation, support options, and role previews at your own pace.',
    boundaries: 'Synthetic data · Mock AI · Provisional, uncalibrated indices',
  },
};

export function Welcome({ lang, onLanguage, onMode }: {
  lang: Language | null;
  onLanguage: (lang: Language | null) => void;
  onMode: (mode: WorkMode) => void;
}) {
  const ja = lang === 'ja';
  const copy = lang && descriptions[lang];
  return <main className="welcome" data-testid={lang === null ? 'language-selection' : 'mode-selection'}>
    <div className="welcome-brand brand">
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
      <span><strong>HACI</strong><small>Choice Point Navigator · v0.4</small></span>
    </div>
    {copy ? <>
      <section className="welcome-intro">
        <div className="kicker">{ja ? '架空ケース：データ分析 × 月次集計' : 'FICTIONAL CASE · DATA ANALYSIS & MONTHLY REPORTING'}</div>
        <h1>{ja ? '学びたいことを、試せる仕事に' : 'Turn a learning goal into work you can try'}</h1>
        <p>{copy.purpose}</p>
        <p className="welcome-terms">{ja
          ? 'Choice Pointは選択が生まれる局面です。Footholdは、本人と部署の双方に価値があり、実行条件を確認できる仕事の候補です。'
          : 'A Choice Point is where a decision opens up. A Foothold is a concrete task that can benefit both the worker and the department, with conditions they can check.'}</p>
      </section>
      <div className="welcome-choices">
        <section className="surface mode-card">
          <h2>{ja ? '操作の実演' : 'Guided walkthrough'}</h2>
          <p>{copy.auto}</p>
          <button className="primary" type="button" onClick={() => onMode('auto')}>{ja ? 'AI自動デモを見る' : 'Watch the AI-guided demo'}</button>
        </section>
        <section className="surface mode-card">
          <h2>{ja ? '自分で操作' : 'Hands-on workspace'}</h2>
          <p>{copy.handsOn}</p>
          <button type="button" onClick={() => onMode('hands-on')}>{ja ? 'ハンズオンで操作する' : 'Try it yourself'}</button>
        </section>
      </div>
      <button className="quiet" type="button" onClick={() => onLanguage(null)}>
        {ja ? '言語選択に戻る' : 'Back to language selection'}
      </button>
      <p className="welcome-boundaries">DEMO · {copy.boundaries}</p>
    </> : <>
      <h1><span lang="ja">言語を選択</span><span className="welcome-en-title" lang="en">Choose your language</span></h1>
      <div className="welcome-choices welcome-languages">
        {(['ja', 'en'] as const).map(language => <section className="surface mode-card" key={language} lang={language}>
          <p>{descriptions[language].purpose}</p>
          <button type="button" onClick={() => onLanguage(language)}>{language === 'ja' ? '日本語' : 'English'}</button>
        </section>)}
      </div>
    </>}
  </main>;
}
