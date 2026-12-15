import type { Language } from '../services/questions';
import { tutorialPanes } from '../demo/tutorialContent';
import { ResearchBackground } from './FollowUpWhy';
import { RepresentativeDialogues } from './CaseRecap';

export type WorkMode = 'auto' | 'hands-on';

const copy = {
  ja: {
    why: '面談で見つけた課題を、実行と再確認につなぐ。',
    whyText: '部署の業務調整と本人との合意が、その後どう実行されたかを確かめます。希望する人には、学びと働き続けられる条件を一緒に整えます。',
    how: '本人・上司・部署の行動を合わせ、約束と実績を確かめる。',
    howText: '本人が選び、上司が調整し、部署が条件を整えます。AIは合意と実績の照合を支えます。支援への参加と情報共有は別に選べます。',
    what: '次の行動、担当、期限、再確認することを残す。',
    whatText: '合意と未実施の理由を整理し、続ける・変える・保留することを選べます。健康、学習、業務への効果は今後検証します。',
    scope: 'このデモの範囲', boundary: '架空ケース・模擬AIによるデモ',
    scopeText: '表示する指標は暫定で未校正です。セッションはブラウザーのメモリ内にあり、再読み込みで初期化されます。録音・実LLM・実データの送信はありません。',
    headline: '分析を学び、月次集計を引き継ぎやすくする',
    caseText: '架空の産業保健チームの担当者が、サンプルデータで集計テンプレートと作業メモを試作します。勤務内の学習枠（週2時間）、教材1組、レビュー担当1人はデモ用の設定です。',
    optional: '健康相談の後でも、育成支援に進むかは本人が選びます。このケースは、任意の支援を別の目的で選んだ場面から始まります。',
    decisions: ['何を大切にするか', 'この条件なら試せるか', 'どう振り返り、何を共有するか'],
    auto: '模擬ガイドが実際の画面を一手ずつ操作します。操作前に目的を読み、結果で止まります。連続再生も選べます。',
    hands: '架空の本人と部署の役で選択します。保留、追加支援なし、共有なしでも振り返りに進めます。',
  },
  en: {
    why: 'Turn issues identified in a consultation into action and review.',
    whyText: 'Check whether department adjustments and agreements with the worker are put into practice. For workers who choose learning, align it with workable conditions.',
    how: 'Coordinate worker, supervisor and department actions, then check commitments against delivery.',
    howText: 'The worker chooses, the supervisor coordinates, and the department provides the conditions. AI supports follow-up checks. Participation and sharing are separate choices.',
    what: 'Record the next action, owner, deadline and review questions.',
    whatText: 'Review agreements and reasons for non-delivery, then choose to continue, revise or hold. Health, learning and work outcomes remain to be evaluated.',
    scope: 'Demo scope', boundary: 'A demonstration with fictional cases and simulated AI',
    scopeText: 'The indicators are provisional and uncalibrated. Sessions live in browser memory and reset on reload. There is no recording, live LLM or transmission of actual data.',
    headline: 'Learn analysis while making monthly reporting easier to hand over',
    caseText: 'A fictional occupational health team member pilots a reporting template and process note on sample data. Two hours per week during work, one set of materials and one reviewer are settings for this demo.',
    optional: 'After a health consultation, the worker chooses whether to enter optional development support. This case starts after that separate choice.',
    decisions: ['What matters most?', 'Under what conditions could we try it?', 'How should we review it, and what can we share?'],
    auto: 'A simulated guide operates the live workspace one step at a time. Read the purpose before the action, then pause at the result. Continuous playback is optional.',
    hands: 'Make choices as the fictional worker and department. You can review a plan on hold, with no additional support, or with no sharing.',
  },
};

export function DemoBrand() {
  return <div className="welcome-brand brand">
    <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
    <span><strong>HACI</strong><small>Choice Point Navigator · v0.5</small></span>
  </div>;
}

export function LanguageEntry({ onLanguage }: { onLanguage: (lang: Language) => void }) {
  return <main className="welcome" data-stage="language" data-testid="language-selection">
    <DemoBrand />
    <h1><span lang="ja">言語を選択</span><span className="welcome-en-title" lang="en">Choose your language</span></h1>
    <div className="welcome-choices welcome-languages">
      {(['ja', 'en'] as const).map(lang => <section className="surface mode-card" key={lang} lang={lang}>
        <p>{copy[lang].why}</p>
        <button type="button" onClick={() => onLanguage(lang)}>{lang === 'ja' ? '日本語' : 'English'}</button>
      </section>)}
    </div>
  </main>;
}

export function WhyEntry({ lang, onNext, onBack }: { lang: Language; onNext: () => void; onBack: () => void }) {
  const c = copy[lang];
  return <main className="welcome" data-stage="why-how-what">
    <DemoBrand />
    <section className="golden-intro">
      <p className="kicker">WHY</p>
      <h1 tabIndex={-1}>{c.why}</h1>
      <p className="stage-lead">{c.whyText}</p>
      <div className="golden-grid">
        <section className="surface"><p className="kicker">HOW</p><h2>{c.how}</h2><p>{c.howText}</p></section>
        <section className="surface"><p className="kicker">WHAT</p><h2>{c.what}</h2><p>{c.whatText}</p></section>
      </div>
    </section>
    <div className="stage-actions">
      <button className="primary" type="button" data-testid="why-start-case" onClick={onNext}>{lang === 'ja' ? '1つのケースで試す' : 'Try one case'}</button>
      <button className="quiet" type="button" onClick={onBack}>{lang === 'ja' ? '言語選択に戻る' : 'Back to language selection'}</button>
    </div>
    <p className="welcome-boundaries">{c.boundary}</p>
    <details className="stage-details"><summary>{c.scope}</summary><p>{c.scopeText}</p></details>
    <ResearchBackground locale={lang} />
  </main>;
}

export function CaseEntry({ lang, onBack, onLanguage, onMode }: {
  lang: Language; onBack: () => void; onLanguage: () => void; onMode: (mode: WorkMode) => void;
}) {
  const c = copy[lang];
  const ja = lang === 'ja';
  return <main className="welcome" data-stage="case-intro" data-testid="mode-selection">
    <DemoBrand />
    <section className="welcome-intro">
      <p className="kicker">{ja ? '代表の架空ケース' : 'REPRESENTATIVE FICTIONAL CASE'}</p>
      <h1 tabIndex={-1}>{c.headline}</h1>
      <p>{c.caseText}</p>
      <p className="welcome-terms">{c.optional}</p>
    </section>
    <RepresentativeDialogues lang={lang} />
    <ol className="stage-decisions">{c.decisions.map(decision => <li key={decision}>{decision}</li>)}</ol>
    <div className="welcome-choices entry-modes">
      <section className="surface mode-card">
        <h2>{ja ? 'デモ操作' : 'Guided walkthrough'}</h2>
        <p>{c.auto}</p>
        <button className="primary" data-testid="enter-guided" type="button" onClick={() => onMode('auto')}>{ja ? 'デモ操作を見る' : 'Watch the guided demo'}</button>
      </section>
      <section className="surface mode-card">
        <h2>{ja ? '自分で操作' : 'Hands-on workspace'}</h2>
        <p>{c.hands}</p>
        <button data-testid="enter-hands-on" type="button" onClick={() => onMode('hands-on')}>{ja ? 'ハンズオンで操作する' : 'Try it yourself'}</button>
      </section>
    </div>
    <details className="stage-details" open>
      <summary>{ja ? '4つの画面で確かめること' : 'What the four panes help you check'}</summary>
      <div className="golden-grid pane-briefs">{tutorialPanes.map(item => <section key={item.id}>
        <h3>{item.title[lang]}</h3><p>{item.description[lang]}</p>
      </section>)}</div>
    </details>
    <div className="stage-actions">
      <button className="quiet" type="button" onClick={onBack}>{ja ? 'WHYに戻る' : 'Back to WHY'}</button>
      <button className="quiet" type="button" onClick={onLanguage}>{ja ? '言語選択に戻る' : 'Back to language selection'}</button>
    </div>
  </main>;
}
