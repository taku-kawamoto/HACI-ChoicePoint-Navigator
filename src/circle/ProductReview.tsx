import type { Language } from '../services/questions';
import type { compareObservations, Observation } from './model';
import { translation } from './text';

export function ProductReview({ current, lang, comparison, revision, hasBaseline }: {
  current: Observation; lang: Language; comparison: ReturnType<typeof compareObservations>;
  revision: number; hasBaseline: boolean;
}) {
  const t = translation(lang);
  const later = current.phase === 'followup';
  const delivery = { unknown: t('未確認', 'Unconfirmed'), delivered: t('提供', 'Delivered'), partial: t('一部提供', 'Partial delivery'), not_delivered: t('未提供', 'Not delivered') };
  const wb = { unanswered: '', unknown: t('未確認', 'Unconfirmed'), improved: t('改善との回答', 'Reported improved'), unchanged: t('変化なし', 'Unchanged'), worse: t('悪化との回答', 'Reported worse'), mixed: t('変化が混在', 'Mixed') };
  const learning = { unanswered: '', unknown: t('未確認', 'Unconfirmed'), not_started: t('未着手', 'Not started'), started: t('教材を確認', 'Reviewed material'), tried: t('試した', 'Tried'), used: t('実務で使用', 'Used at work'), reusable: t('再利用できるものが残った', 'Reusable artifact kept') };
  const next = { continue: t('続ける', 'Continue'), change: t('条件を変える', 'Change conditions'), hold: t('保留', 'Hold'), stop: t('終了', 'Stop') };
  return <section className="circle-product-review" data-testid="circle-product-review" data-comparable={comparison.comparable}>
    <header>
      <h2 tabIndex={-1}>{later ? t('今回の振り返り', 'Latest review') : t('最初の記録', 'Baseline observation')}</h2>
      <span>{t('架空', 'Simulated')} · <time dateTime={current.at}>{current.at}</time> · {t('計画版', 'Plan rev.')} {current.planRevision}</span>
    </header>
    <p className="circle-review-next" data-testid="circle-review-next">
      {t('本人の次の選択', 'Worker’s next choice')}
      <strong>{current.next ? next[current.next] : t('未選択', 'Open')}</strong>
    </p>
    <dl>
      <div>
        <dt>{t('条件の提供', 'Delivery')}</dt>
        <dd>
          <span>{t('部署の報告', 'Department report')} · <strong>{delivery[current.organization]}</strong></span>
          <span>{t('本人の実感', 'Worker’s experience')} · <strong>{delivery[current.workerDelivery]}</strong></span>
        </dd>
      </div>
      {current.wellbeing !== 'unanswered' && <div><dt>{t('ウェルビーイング', 'Worker wellbeing')}</dt><dd>{wb[current.wellbeing]}</dd></div>}
      {current.learning !== 'unanswered' && <div><dt>{t('学習・調整', 'Learning / coordination')}</dt><dd>{learning[current.learning]}</dd></div>}
    </dl>
    {comparison.disagreement && <p className="circle-report-gap">{t('部署と本人の報告に違いがあります。', 'The department and worker report different levels of delivery.')}</p>}
    {current.planRevision !== revision && <p className="circle-report-gap">
      {t('記録後に計画が変わりました。表示できるのは現在の計画です。', 'The plan has changed since this record. The plan view shows the current revision.')}
    </p>}
    {later && hasBaseline && <small>{comparison.comparable
      ? t('同じ観点と期間で記録。条件の提供と本人の変化の因果関係は推定しません。', 'The questions and period match. These reports do not establish cause and effect.')
      : t('比較できません。時点・観点・版・共有範囲を確認し、記録を並べて表示します。', 'Cannot compare. Check dates, questions, revisions and sharing scope. Records are shown side by side.')}</small>}
  </section>;
}
