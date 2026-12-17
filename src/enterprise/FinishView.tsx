import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import type { FinishSummary } from './finish';

type Props = {
  lang: Language;
  children?: React.ReactNode;
  guided: boolean;
  summary: FinishSummary;
  recordsLabel: string;
  onRecords: () => void;
  onReplay: () => void;
  onHome: () => void;
};

export function FinishView({ lang, guided, summary, recordsLabel, onRecords, onReplay, onHome, children }: Props) {
  const t = translation(lang);
  const sections = [
    [t('記録したこと', 'Recorded actions'), summary.done],
    [t('未解決の事項', 'Open questions'), summary.open],
    [t('保留・見送り', 'Deferred decisions'), summary.held],
  ] as const;
  return <section className="pb-finish" data-testid="pb-completion" aria-label={t('終了時の振り返り', 'Session review')}>
    <div className="pb-panel">
      <h2>{guided ? t('架空ケースの実演を終了しました', 'The fictional case demonstration has ended') : t('終了理由', 'Reason for ending')}</h2>
      <p data-testid="pb-end-reason">{guided
        ? t('これで調整と振り返りの体験は終了です。本人には「個人の学習・調整力シート」、使用者には「職場の調整・組織学習シート」を、各自の成果物として渡す設計です。人事は許可された組織学習資産と集計を、次の制度・職場改善に活用できます。これは架空の実演で、実際の外部送付は行っていません。必要なPDFは、各役割の確認画面から保存できます。',
            'This completes the adjustment and review. The worker keeps a Worker Learning Sheet, and the workplace keeps a separate Workplace Learning Sheet. HR can use authorized organizational learning and aggregates to improve workplace procedures. This is a fictional demonstration. Nothing has been sent externally. Save the PDF you need from the corresponding role’s review screen.')
        : summary.reason}</p>
    </div>
    {children}
    <div className="pb-panel">
      <div className="pb-actions">
        <button className="primary" data-testid="pb-end-records" data-manual-finish-action onClick={onRecords}>{recordsLabel}</button>
        <button data-testid="pb-end-replay" onClick={onReplay}>{t('はじめから再体験', 'Start again')}</button>
        <button data-testid="pb-end-home" onClick={onHome}>{t('入口へ戻る', 'Return to entry')}</button>
      </div>
    </div>
    <div className="pb-finish-lists">
      {sections.map(([label, entries]) => <section key={label} className="pb-panel">
        <h2>{label}</h2>
        {entries.length ? <ul>{entries.map((entry, i) => <li key={i}>{entry}</li>)}</ul>
          : <p className="pb-muted">{t('この表示範囲に該当する記録はありません。', 'No corresponding entry in this view.')}</p>}
      </section>)}
    </div>
  </section>;
}
