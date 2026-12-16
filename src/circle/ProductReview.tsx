import type { Language } from '../services/questions';
import { compareObservations, type CircleState } from './model';
import { translation } from './text';

export function ProductReview({ state, lang }: { state: CircleState; lang: Language }) {
  const t = translation(lang);
  const first = state.observations.find(record => record.phase === 'baseline');
  const current = state.observations.at(-1);
  if (!current) return <p>{t('実施後の確認はまだありません。', 'No later observation yet.')}</p>;
  const comparison = compareObservations(first, current.phase === 'followup' ? current : undefined, state);
  const delivery = { unknown: t('未確認', 'Unconfirmed'), delivered: t('提供との報告', 'Reported delivered'), partial: t('一部提供', 'Partial delivery'), not_delivered: t('未提供', 'Not delivered') };
  const wb = { unanswered: '', unknown: t('未確認', 'Unconfirmed'), improved: t('改善との回答', 'Reported improved'), unchanged: t('変化なし', 'Unchanged'), worse: t('悪化との回答', 'Reported worse'), mixed: t('変化が混在', 'Mixed') };
  const learning = { unanswered: '', unknown: t('未確認', 'Unconfirmed'), not_started: t('未着手', 'Not started'), started: t('教材を確認', 'Reviewed material'), tried: t('試した', 'Tried'), used: t('実務で使用', 'Used at work'), reusable: t('再利用できるものが残った', 'Reusable artifact kept') };
  const next = { continue: t('維持', 'Continue'), change: t('条件調整', 'Adjust conditions'), hold: t('保留', 'Hold'), stop: t('終了', 'Stop') };
  return <section className="circle-product-review" data-testid="circle-product-review" data-comparable={comparison.comparable}>
    <h3>{t('今回の確認 · シミュレーション', 'Current review · simulation')} <small>{current.at}</small></h3>
    <dl>
      <div><dt>{t('組織がしたこと', 'What the department did')}</dt><dd>{t('部署の報告', 'Department report')}：{delivery[current.organization]} ／ {t('本人の実感', 'Worker’s experience')}：{delivery[current.workerDelivery]}</dd></div>
      {current.wellbeing !== 'unanswered' && <div><dt>{t('本人のウェルビーイング', 'Worker wellbeing')}</dt><dd>{wb[current.wellbeing]}</dd></div>}
      {current.learning !== 'unanswered' && <div><dt>{t('本人の学習・調整', 'Worker learning / coordination')}</dt><dd>{learning[current.learning]}</dd></div>}
    </dl>
    <p>{t('次の選択', 'Next choice')}：{current.next ? next[current.next] : t('未選択', 'Open')}</p>
    <small>{!comparison.comparable ? t('比較できません。時点・質問・版・共有範囲をそろえて確認してください。経過を並べて表示します。', 'Cannot compare. Check observation points, questions, revisions and sharing scope. Records are shown side by side.') : t('同じ質問・期間・版の記録。組織の提供と本人の変化の因果関係は推定しません。', 'Same questions, period and revision. Delivery does not establish the cause of personal changes.')}</small>
  </section>;
}
