import { useState } from 'react';
import { translation } from '../circle/text';
import type { Case } from './case';
import { contextLabels, fieldOptions, type Picks } from './choices';
import { consultationLabels, consultationScript, transferFields, type ConsultationPath, type ConsultationStatus } from './consultation';

export function ConsultationDialogue({s}: {s: Case}) {
  const t = translation(s.lang);
  return <section className="pb-panel" data-testid="pb-consult-dialogue">
    <p className="pb-tag">{t('01　働き方について相談する', '01 · Talk about your working conditions')}</p>
    <h2>{t('専門職との相談例', 'An example conversation')}</h2>
    <p>{t('架空の相談体験です。診断や実際の保健面談は行いません。', 'This is a fictional consultation example, not a diagnosis or a real consultation.')}</p>
    <ol className="pb-consult-dialogue">
      {consultationScript(s).map((line,i) => <li key={i}><strong>{i % 2 ? t('本人', 'Employee') : t('担当保健師', 'Occupational health nurse')}</strong><span>{line}</span></li>)}
    </ol>
    <details><summary>{t('例の出典', 'About this example')}</summary><p>{s.template === 'UC-013'
      ? t('既存の架空研修ケースを基に作成した説明用の対話です。', 'A teaching script based on the existing fictional training case.')
      : t('この体験のために作成した固定の架空対話です。', 'A fixed fictional dialogue written for this rehearsal.')}</p></details>
  </section>;
}

interface Props {
  s: Case;
  path?: ConsultationPath;
  save: (status: ConsultationStatus, picks: Picks, next: 'context' | 'finish') => void;
}
export function Consultation({s, path, save}: Props) {
  const t = translation(s.lang);
  const [route, select] = useState<'simulated_held' | 'already_consulted_self_report'>();
  const [picks, setPicks] = useState<Picks>(path?.functional ?? {});
  const status = path?.status ?? 'not_started';
  const leave = (status: 'deferred' | 'declined') => save(status, {}, 'finish');
  return <section data-testid="pb-consult">
    {route === 'simulated_held' && <ConsultationDialogue s={s} />}
    <div className="pb-panel">
      <p data-testid="pb-consult-status">{t('自分の選択', 'Your consultation route')} · {t(...consultationLabels[status])}</p>
      {!route ? <>
        <h2>{t('働き方について、一緒に考える', 'Let\'s explore your working conditions')}</h2>
        <p>{t('産業保健の専門職と、今の働き方や気になっていることを整理する時間です。話す内容は、ご自身で選べます。', 'Take time with an occupational health professional to reflect on your working conditions and any concerns. You decide what to discuss.')}</p>
        <p className="pb-muted">{t('この体験への参加にかかわらず、必要な健康支援の経路は利用できます。', 'This demo does not make access to health support conditional on participation.')}</p>
        <div className="pb-actions" data-consult-routes>
          <button className="primary" data-testid="pb-consult-try" onClick={() => select('simulated_held')}>{t('相談の例を体験する', 'Try a consultation example')}</button>
          <button data-testid="pb-consult-already" onClick={() => select('already_consulted_self_report')}>{t('すでに相談したことを記録する', 'Record that you have already consulted')}</button>
          <button data-testid="pb-consult-skip" onClick={() => save('skipped', {}, 'context')}>{t('相談を省略して希望を整理する', 'Explore your wishes without a consultation')}</button>
        </div>
      </> : <>
        <h2>{t('次の画面に持ち込む希望を選ぶ', 'Choose what to carry forward')}</h2>
        <p>{route === 'already_consulted_self_report' ? t('ご自身の申告として記録します。実施の確認とは別です。', 'This records your own account, not independent confirmation that a consultation took place.') : t('架空対話をここで終了し、自分で次の条件を選べます。', 'Finish the rehearsal here and choose your own working conditions.')}</p>
        <p>{t('選んだ仕事上の条件だけを、ご自身の下書きに反映します。職場への共有は次の工程で別に確認します。', 'Only the work-related conditions you select will be added to your private draft. Sharing with the workplace is a separate step.')}</p>
        <div className="pb-tools">
          {transferFields.map(field => <label key={field}>{t(...contextLabels[field])}
            <select data-testid={'pb-consult-'+field} value={picks[field]?.[0] ?? ''} onChange={e => setPicks({...picks,[field]:e.target.value ? [e.target.value] : []})}>
              <option value="">{t('引き継がない', 'Leave blank')}</option>
              {fieldOptions(s,'W',field).filter(o=>o.available).map(o=><option value={o.id} key={o.id}>{o.label}</option>)}
            </select>
          </label>)}
        </div>
        <div className="pb-actions">
          <button className="primary" data-testid="pb-consult-confirm" onClick={() => save(route, picks, 'context')}>{t('選んだ希望を確認して進む', 'Confirm my selection and continue')}</button>
          <button onClick={()=>select(undefined)}>{t('相談の選択に戻る', 'Reconsider the consultation route')}</button>
        </div>
      </>}
      <div className="pb-actions">
        <button data-testid="pb-consult-defer" onClick={()=>leave('deferred')}>{t('今回は保留・別の相談先を検討する', 'Defer or consider another contact')}</button>
        <button data-testid="pb-consult-decline" onClick={()=>leave('declined')}>{t('今回は参加を見送る', 'Decline this time')}</button>
      </div>
    </div>
  </section>;
}
