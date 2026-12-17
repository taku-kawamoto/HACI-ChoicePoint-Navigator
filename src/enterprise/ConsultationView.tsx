import { useState } from 'react';
import { translation } from '../circle/text';
import type { Case } from './case';
import { contextLabels, fieldOptions, type Picks } from './choices';
import { consultationLabels, consultationScript, transferFields, type ConsultationPath, type ConsultationStatus } from './consultation';

export function ConsultationDialogue({s}: {s: Case}) {
  const t = translation(s.lang);
  return <section className="pb-panel" data-testid="pb-consult-dialogue">
    <p className="pb-tag">{t('01　予防保健面談', '01　Preventive health consultation')}</p>
    <h2>{t('専門職と働く条件を話す', 'Discuss working conditions with a professional')}</h2>
    <p>{t('架空の任意相談。実録音・外部送信はありません。', 'Fictional voluntary consultation. No recording or external transfer.')}</p>
    <ol className="pb-consult-dialogue">
      {consultationScript(s).map((line,i) => <li key={i}><strong>{i % 2 ? t('本人', 'Worker') : t('保健師', 'Nurse')}</strong><span>{line}</span></li>)}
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
        <h2>{t('希望を整理する前に相談しますか？', 'Would you like a consultation before outlining your wishes?')}</h2>
        <p>{t('架空の任意相談です。相談の有無にかかわらず健康支援を利用できます。職場への共有は本人が後で決めます。', 'This is a fictional, voluntary consultation. Health support remains available whichever route you choose. Workplace sharing is a later decision.')}</p>
        <div className="pb-actions" data-consult-routes>
          <button className="primary" data-testid="pb-consult-try" onClick={() => select('simulated_held')}>{t('架空の相談を試す', 'Try the fictional consultation')}</button>
          <button data-testid="pb-consult-already" onClick={() => select('already_consulted_self_report')}>{t('既に相談済み', 'I have already consulted')}</button>
          <button data-testid="pb-consult-skip" onClick={() => save('skipped', {}, 'context')}>{t('相談せずに自分の希望を整理する', 'Skip consultation and outline my wishes')}</button>
        </div>
      </> : <>
        <h2>{t('②へ持ち込む本人の希望を選ぶ', 'Choose your own wishes for step 02')}</h2>
        <p>{route === 'already_consulted_self_report' ? t('「相談済み」はご自身の申告として扱います。', '“Previously consulted” records your own report.') : t('架空対話をここで終了し、自分で次の条件を選べます。', 'Finish the rehearsal here and choose your own working conditions.')}</p>
        <p>{t('空欄のまま進めます。選んだ項目だけを本人用の下書きに移し、次の画面で修正・確認します。', 'You may leave every field blank. Only your selections go to your private draft for correction and review.')}</p>
        <div className="pb-tools">
          {transferFields.map(field => <label key={field}>{t(...contextLabels[field])}
            <select data-testid={'pb-consult-'+field} value={picks[field]?.[0] ?? ''} onChange={e => setPicks({...picks,[field]:e.target.value ? [e.target.value] : []})}>
              <option value="">{t('引き継がない', 'Leave blank')}</option>
              {fieldOptions(s,'W',field).filter(o=>o.available).map(o=><option value={o.id} key={o.id}>{o.label}</option>)}
            </select>
          </label>)}
        </div>
        <div className="pb-actions">
          <button className="primary" data-testid="pb-consult-confirm" onClick={() => save(route, picks, 'context')}>{t('自分の選択を確認して②へ', 'Confirm my selection and open step 02')}</button>
          <button onClick={()=>select(undefined)}>{t('相談の選択に戻る', 'Reconsider the consultation route')}</button>
        </div>
      </>}
      <div className="pb-actions">
        <button data-testid="pb-consult-defer" onClick={()=>leave('deferred')}>{t('保留・別の相談先を検討', 'Defer or consider another contact')}</button>
        <button data-testid="pb-consult-decline" onClick={()=>leave('declined')}>{t('今回は続けない', 'Decline this time')}</button>
      </div>
    </div>
  </section>;
}
