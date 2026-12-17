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
    [t('今回記録したこと', 'What you recorded'), summary.done],
    [t('引き続き確認すること', 'What remains to be reviewed'), summary.open],
    [t('今回は保留・見送りにしたこと', 'What you chose to defer or decline'), summary.held],
  ] as const;
  return <section className="pb-finish" data-testid="pb-completion" aria-label={t('終了時の振り返り', 'Session review')}>
    <div className="pb-panel">
      <h2>{guided ? t('調整と振り返りの体験を終えました', 'Your guided experience is complete') : t('今回の調整を振り返る', 'Reflect on this adjustment')}</h2>
      <p data-testid="pb-end-reason">{guided ? t('ここまでに確認したことや、次の調整に活かせる学びを振り返ります。必要な記録は、ご自身の立場で確認して保存できます。', 'Review what has been recorded and what may be useful in future adjustments. You can review and save the records available to your role.') : summary.reason}</p>
      {!guided && <p>{t('今回はここまでの記録を残します。未実施の内容を実施済みとは扱いません。', 'Keep a record of what has happened so far. Actions not taken are not marked as complete.')}</p>}
      <ul>
        <li>{t('本人には、ご自身の調整経験と確認した学びをまとめたシートを。', 'Employees can keep a sheet of their own adjustment experience and confirmed learning.')}</li>
        <li>{t('職場には、支援条件と実践した調整方法を振り返るシートを。', 'Workplace coordinators can keep a record of their support arrangements and practices.')}</li>
        <li>{t('人事は、審査・許可された組織学習情報を制度や支援体制の見直しに活用できます。', 'HR can use reviewed and authorized organizational learning to inform improvements to workplace support.')}</li>
      </ul>
      <p className="pb-muted">{t('体験版のため、実際の外部送付は行いません。', 'This is a demo. Nothing is sent externally.')}</p>
    </div>
    {children}
    <div className="pb-panel">
      <div className="pb-actions">
        <button className="primary" data-testid="pb-end-records" data-manual-finish-action onClick={onRecords}>{recordsLabel}</button>
        <button data-testid="pb-end-replay" onClick={onReplay}>{t('新しい体験を始める', 'Start a new demo session')}</button>
        <button data-testid="pb-end-home" onClick={onHome}>{t('Weave Circleの入口へ', 'Return to Weave Circle')}</button>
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
