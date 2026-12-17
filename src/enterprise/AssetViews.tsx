import { OperationButton, OperationStatus } from './OperationState';
import { useState } from 'react';
import { translation, type Copy } from '../circle/text';
import type { Language } from '../services/questions';
import {
  addBarrier, advanceProcedure, organizationRelease, barrierText, issueFile, learningFor, learningPhrases, selectLearningPhrase, portableLabels, previewFile,
  pilotLearningWording, procedureName, procedureScope, recordLearning, responseText, reviewLearning, stageText,
  type AssetsState, type D4Release, type Selection,
} from './assets';
import './assets.css';

type AssetsProps = {
  value: AssetsState;
  onChange: (value: AssetsState) => void;
  role: 'W' | 'O' | 'R';
  lang: Language;
  guided: boolean;
  d4Release?: D4Release;
};

function Dashboard({ lang, release }: { lang: Language; release?: D4Release }) {
  const t = translation(lang);
  const { allowedProcedure, metrics } = organizationRelease(lang, release);
  if (!allowedProcedure && !metrics.length) return <p className="pb-notice" data-testid="pb-hr-empty">
    {t('この時点で閲覧できる組織学習資料はありません。','No organizational learning material is available at this time.')}
  </p>;
  return <section className="pb-panel pb-insights" data-testid="pb-hr">
    <p className="pb-tag">{t('人事・組織改善担当', 'HR and organizational learning')}</p>
    <h2>{t('組織の学びと職場改善', 'Organizational learning and workplace improvement')}</h2>
    <p>{t('職場の調整から得た、審査済みの支援手順と集計情報を確認します。制度や支援体制を見直す際の参考にできます。', 'Review screened support practices and aggregate insights to inform improvements to policies, resources and workplace support.')}</p>
    {metrics.length > 0 && <>
    <OperationStatus t={t} state="readonly">{t('この画面では、個別事例とは別に用意した審査済みの架空例を表示しています。', 'This view uses reviewed fictional examples and aggregates separate from the individual case.')}</OperationStatus>
    <p>{metrics[0].period} · {t('全社の運用例', 'Company-wide example')}</p>
    <details className="pb-meta"><summary>{t('集計データの出所', 'Aggregate data source')}</summary>{metrics[0].sourceBatch}</details>
    <p className="pb-muted">{t('個別ケースを集計に使いません。数値は手続きの確認用で、健康や就業への効果は未検証です。',
      'These fictional process measures use a separate dataset. Health and employment effects remain untested.')}</p>
    <div className="pb-measures">
      {metrics.map(({ id, name, unit, definition, result }) =>
        <article key={id} data-testid={'pb-metric-' + id}>
          <h3 className="pb-reading-title">{name}</h3>
          {result ? <>
            <p className="pb-metric-value">{result.value}<span>{unit}</span></p>
            <p className="pb-muted">{result.numerator === null
              ? t('記録あり ', 'Recorded ') + (result.denominator - result.missing) : result.numerator}
              {' / '}{result.denominator}</p>
            <p className="pb-muted">{t('集計対象数', 'Number of records in scope')} {result.denominator} · {t('未確認の記録', 'Records with missing information')} {result.missing}</p>
          </> : <p className="pb-metric-value">{t('秘匿', 'Withheld')}</p>}
          <p>{definition}</p>
        </article>)}
    </div>
    <p className="pb-muted">{t('個人の推測につながる少人数の集計などは表示しません。', 'Small or inferable groups are withheld to reduce the risk of identifying individuals.')}</p>
    <details>
      <summary>{t('どの数値を出さないか', 'Which figures are withheld?')}</summary>
      <p>{t('この試作では10件未満のセル・差し引きで推測できる小集団を秘匿し、絞り込みや部署間の照合を許可していません。10件以上でも匿名性は保証されません。',
        'This pilot suppresses cells below ten and small groups inferable by subtraction. It offers no subgroup filters or cross-tabs. Larger cells do not guarantee anonymity.')}</p>
    </details>
    </>}
    {allowedProcedure && <section className="pb-notice">
      <h3>{t('審査済みの支援手順', 'Reviewed support practices')}</h3>
      <details className="pb-meta"><summary>{t('手順の版', 'Procedure version')}</summary>v1</details>
      <strong>{t(...procedureName)}</strong>
      <p>{t(...procedureScope)}</p>
      <p className="pb-muted">{t('本人の相談原文や個人用の学習シートは表示しません。', 'Personal consultation notes and individual learning sheets are not available here.')}</p>
    </section>}
    <p>{t('制度・資源配分・支援方法を見直す際にご活用ください。', 'Use these insights when reviewing policies, resources and support practices.')}</p>
  </section>;
}

type Barrier = keyof typeof barrierText;
type Response = keyof typeof responseText;
const options = <K extends string>(entries: Record<K, Copy>) => Object.keys(entries) as K[];
const procedureSteps = ['candidate', 'confirmed', 'tested', 'reuse_verified'] as const;

function Procedure({ value, onChange, role, lang, guided }: AssetsProps) {
  const t = translation(lang);
  const [reasons, setReasons] = useState<Barrier[]>([]);
  const [response, setResponse] = useState<Response | ''>('');
  const [used, setUsed] = useState(false);
  const current = value.procedure.at(-1);
  const next = procedureSteps[value.procedure.length];
  const labels = {
    candidate: t('候補にする', 'Save candidate'),
    confirmed: t('適用条件を確認した', 'Confirm applicability'),
    tested: t('試したことを記録する', 'Record a trial of this approach'),
    reuse_verified: t('別の事例で活用した記録を確認する', 'Record use in another case'),
  };

  return <>
    <section className="pb-panel pb-insights" data-testid="pb-barriers">
      <h3>{t('何が調整の妨げになったか', 'What made coordination difficult?')}</h3>
      {value.barriers.map(({ reasons: recorded, response: action }, i) =>
        <p key={i}>{recorded.map(k => t(...barrierText[k])).join(' / ')} → {t(...responseText[action])}</p>)}
      <fieldset className="pb-choice-list" disabled={guided}>
        <legend>{t('業務上の障壁を選ぶ（複数可）', 'Select all relevant barriers')}</legend>
        {options(barrierText).map(k => <label key={k}>
          <input type="checkbox" checked={reasons.includes(k)} onChange={e =>
            setReasons(e.target.checked ? [...reasons, k] : reasons.filter(item => item !== k))} />
          {t(...barrierText[k])}
        </label>)}
      </fieldset>
      <label>{t('再折衝での対応', 'Response in renegotiation')}
        <select data-testid="pb-barrier-response" value={response} disabled={guided} onChange={e => setResponse(e.target.value as Response | '')}>
          <option value="">{t('未選択', 'Choose a response')}</option>
          {options(responseText).map(k => <option key={k} value={k}>{t(...responseText[k])}</option>)}
        </select>
      </label>
      <OperationButton t={t} reason={guided ? t('自動デモの入力例です。手動版で記録できます。', 'Example in the guided demo. Use hands-on mode to record your entry.')
        : !reasons.length ? t('業務上の障壁を一つ以上選んでください。', 'Select at least one workplace barrier.')
        : t('再折衝での対応を選んでください。', 'Choose a response in renegotiation.')} type="button" data-testid="pb-save-barrier" disabled={guided || !reasons.length || !response}
        onClick={() => {
          if (!response) return;
          onChange(addBarrier(value, role, reasons, response));
          setReasons([]); setResponse('');
        }}>{t('障壁と対応を記録', 'Record barriers and response')}</OperationButton>
    </section>
    <section className="pb-panel pb-insights" data-testid="pb-procedure">
      <p className="pb-tag">{t('部署に残す手順', 'Department procedure')}</p>
      <h3>{t(...procedureName)}</h3>
      <p>{t(...procedureScope)}</p>
      <ol className="pb-procedure-steps">
        {procedureSteps.map((stage, i) =>
          <li key={stage} data-recorded={!!value.procedure[i]}>
            <span>0{i + 1}</span>
            <strong>{t(...stageText[stage])}</strong>
            <small>{value.procedure[i] ? t('記録済み', 'Recorded') : t('未記録', 'Not recorded')}</small>
          </li>)}
      </ol>
      <p role="status">{current?.reuse
        ? t('別の架空ケースで適用を確認しました。', 'Use was confirmed in a separate fictional case.')
        : t('別ケースでの再利用は未確認です。', 'Reuse in another case remains unverified.')}</p>
      {current && <details>
        <summary>{t('担当と履歴', 'Owner and history')}</summary>
        {value.procedure.map(item => <p key={item.version}>v{item.version} · {t('調整担当', 'Coordinator')} · {t(...stageText[item.state])}
          {' · '}{t('操作日時 ', 'Session time ')}{new Date(item.recordedAt).toLocaleString(lang)}
          {item.sources.includes('simulated_step') && ' · ' + t('手順の実演', 'Demonstration step')}
          {item.sources.some(ref => ref.startsWith('OBS-')) && ' · ' + t('架空の第5・6周期の観察', 'Fictional cycle 5 and 6 observations')}</p>)}
      </details>}
      {!guided && next === 'reuse_verified' && <label className="circle-checkbox">
        <input type="checkbox" data-testid="pb-transfer-proof" checked={used} onChange={event => setUsed(event.target.checked)} />
        {t('別ケースの実演記録を確認した（架空の引継ぎ例Bで、交代前に代替要員の余力を確認）',
          'I checked the separate trial record. In fictional handover B, cover capacity was checked before the switch.')}
      </label>}
      {!guided && next && <OperationButton t={t} reason={t("別の架空ケースでの適用記録を読み、確認欄にチェックしてください。", "Review the separate fictional trial record and tick its confirmation box.")} type="button" data-testid="pb-procedure-next" disabled={next === 'reuse_verified' && !used}
        onClick={() => onChange(advanceProcedure(value, role, next,
          used ? { caseId: 'DEMO-HANDOVER-B', applied: true } : undefined))}>{labels[next]}</OperationButton>}
    </section>
  </>;
}

function Learning(props: AssetsProps) {
  const { value, role, lang, guided, onChange } = props;
  const [note, setNote] = useState('');
  const t = translation(lang);
  const items = learningFor(value, role);
  const current = items.at(-1);
  return <section className="pb-insights" data-testid="pb-assets">
    <section className="pb-panel pb-insights">
      <p className="pb-tag">{role === 'W' ? t('本人だけの記録', 'Worker only') : t('調整担当者だけの記録', 'Coordinator only')}</p>
      <h2>{t('次の調整に活かせる学び', 'Learning to carry forward')}</h2>
      <p>{t('今回の経験から、次の調整でも役に立ちそうな方法はありますか？', 'Looking back, is there an approach you would like to use in a future adjustment?')}</p>
      {!current && <p className="pb-muted">{t('まだ確認した学びはありません。必要に応じて記録できます。', 'No learning has been confirmed yet. You can add a note if useful.')}</p>}
      {!guided && <OperationStatus t={t} state="editable">{t('この役割の気づきを候補として記録できます。', 'You can record a learning candidate for this role.')}</OperationStatus>}
      {current && <div className="pb-notice" role="status">
        <strong>{current.state === 'confirmed'
          ? role === 'W' ? t('ご自身が確認した学び', 'Learning you confirmed') : t('担当者が確認した学び', 'Learning confirmed by the coordinator')
          : t(...stageText[current.state])}</strong>
        <details className="pb-meta"><summary>{t('記録の版', 'Record version')}</summary>v{current.version}</details>
        <p>{t(...(pilotLearningWording(current) ?? current.text))}</p>
        {current.sources[0]?.startsWith('OBS-') && <small>{role === 'W'
          ? t('第6周期の本人報告を使った架空例', 'Example using the worker’s cycle 6 report')
          : t('第5周期の担当者報告を使った架空例', 'Example using the coordinator’s cycle 5 report')}</small>}
        {!guided && current.state !== 'candidate' && role !== 'R' && (
          <label>{t('自分のPDFに残す学び（任意）','Learning to include in your PDF (optional)')}
            <select data-testid="pb-learning-sheet-phrase" value={current.sheetPhrase ?? ''}
              onChange={e => onChange(selectLearningPhrase(value, role, current.version, e.target.value))}>
              <option value="">{t('定型文を追加しない','Do not add a phrase')}</option>
              {Object.entries(learningPhrases[role]).map(([key,words])=><option key={key} value={key}>{t(...words)}</option>)}
            </select>
          </label>
        )}
        {!guided && current.state === 'candidate' && <button type="button" data-testid="pb-learning-review"
          onClick={() => onChange(reviewLearning(value, role))}>{t('自分の学びとして確認する', 'Confirm this learning in my record')}</button>}
      </div>}
      {!guided && <>
        <label>{role === 'W' ? t('自分に合う条件や残したい成果物（架空例のみ）', 'Helpful conditions or a useful artifact. Fictional examples only.')
          : t('担当者として気づいたこと（架空例のみ）', 'What you learned as coordinator. Fictional examples only.')}
          <textarea data-testid="pb-learning" value={note} maxLength={240} onChange={e => setNote(e.target.value)} />
        </label>
        <p className="pb-muted">{t('このメモは人事の集計や個人AI用ファイルに含まれません。', 'This note stays out of HR reports and personal AI files.')}</p>
        <OperationButton t={t} reason={t("自分が記録したい学びを入力してください。", "Enter the learning point you want to record.")} type="button" data-testid="pb-learning-save" disabled={!note.trim()}
          onClick={() => { onChange(recordLearning(value, role, note)); setNote(''); }}>{t('学びの候補として記録する', 'Save as a learning note')}</OperationButton>
      </>}
      {items.length > 1 && <details>
        <summary>{t('以前の版', 'Previous versions')}</summary>
        {items.slice(0, -1).map(entry => <p key={entry.version}>v{entry.version} · {t(...stageText[entry.state])} · {t(...entry.text)}</p>)}
      </details>}
    </section>
    {role === 'O' && <Procedure {...props}/>}
  </section>;
}

export function Assets(props: AssetsProps) {
  if (props.role === 'R') return <Dashboard lang={props.lang} release={props.d4Release}/>;
  if (props.role !== 'W' && props.role !== 'O') return null;
  return <Learning key={props.role + props.value.caseId} {...props}/>;
}

type PortableProps = {
  lang: Language;
  counts: number[];
  template: string;
  guided: boolean;
  onReceipt: () => void;
};

// Remount on any change of observation inputs. Even identical choices require
// a fresh preview and explicit, independent consent in the hands-on session.
export function Portable(props: PortableProps) {
  const key = JSON.stringify([props.lang, props.guided, props.template, props.counts]);
  if (props.template !== 'UC-013') return <p className="pb-muted">{translation(props.lang)(
    'このケースには持ち出し用の審査済み項目がありません。画面内で振り返れます。',
    'This case has no items cleared for export. You can still review it here.')}</p>;
  return <PortableSelection key={key} {...props}/>;
}

function PortableSelection({ lang, template, counts, guided, onReceipt }: PortableProps) {
  const t = translation(lang);
  const text = portableLabels(lang);
  const [selection, setSelection] = useState<Selection>({
    role: 'W', template, lang, destination: guided ? 'personal_ai' : '',
    goal: guided, action: false, counts, selected: guided && counts.length ? [0] : [],
  });
  const [preview, setPreview] = useState(() => guided ? previewFile(selection) : null);
  const [consent, setConsent] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const { goal, action, selected, destination } = selection;
  const update = (patch: Partial<Selection>) => {
    setSelection({ ...selection, ...patch });
    setPreview(null); setConsent(null); setMessage('');
  };
  const destinationName = destination === 'device' ? t('自分の端末', 'My device') : t('個人AIへの任意引継ぎ', 'Optional personal AI handoff');
  const summary = [goal && text.goal, action && text.action,
    ...selected.slice().sort((a, b) => a - b).map(i => t('本人が記録した試行回数', 'Self-reported trial count') + ' · ' + counts[i])].filter(Boolean);
  function download() {
    if (guided) return;
    const json = issueFile(preview, selection, consent);
    if (json === null) {
      setConsent(null); setPreview(null);
      setMessage(t('この確認は無効です。プレビューを作り直してください。', 'This confirmation has expired. Preview again.'));
      return;
    }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'personal-follow-up.json';
    document.body.append(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onReceipt();
    setConsent(null); setPreview(null);
    setMessage(t('保存操作を記録しました。外部送信はありません。', 'Download requested and logged. Nothing was sent externally.'));
  }
  return <section data-testid="pb-portable" className="pb-panel pb-insights">
    <p className="pb-tag">{t('本人のみ  /  任意', 'Worker only  /  Optional')}</p>
    {!guided && <OperationStatus t={t} state="editable" />}
    <h2>{t('自分の学びを手元に残す', 'Keep a personal learning record')}</h2>
    <p>{t('自分の振り返り用です。審査済みの短い表現と選んだ本人報告だけをファイルにします。自由記述や組織の情報は含めません。',
      'For your personal review. Only approved prompts and your selected self-reports can leave as a file. Free text and workplace information stay out.')}</p>
    {guided ? <p className="pb-notice">{t('架空の本人が選んだ例です。ここでは同意も保存も行いません。',
      'Example choices by a fictional worker. This demo grants no consent and saves no file.')}</p> : <>
      <label>{t('どこで振り返りますか？', 'Where will you review this file?')}
        <select data-testid="pb-destination" value={destination} onChange={e => update({ destination: e.target.value as Selection['destination'] })}>
          <option value="">{t('選んでください', 'Choose a destination')}</option>
          <option value="device">{t('自分の端末内だけで見る', 'On my device only')}</option>
          <option value="personal_ai">{t('個人AIへの引継ぎ用に保存', 'Save for optional personal AI use')}</option>
        </select>
      </label>
      {!destination && <OperationStatus t={t} id="pb-destination-needed" state="blocked">{t('宛先を選ぶと、ファイルに入れる項目を選択できます。', 'Choose a destination to select items for the file.')}</OperationStatus>}
      <fieldset className="pb-export-options" disabled={!destination} aria-describedby={!destination ? 'pb-destination-needed' : undefined}>
        <legend>{t('ファイルに入れるもの', 'Select items to include')}</legend>
        <label className="circle-checkbox"><input data-testid="pb-export-goal" type="checkbox" checked={goal}
          onChange={e => update({ goal: e.target.checked })}/>{text.goal}</label>
        <label className="circle-checkbox"><input data-testid="pb-export-action" type="checkbox" checked={action}
          onChange={e => update({ action: e.target.checked })}/>{text.action}</label>
        {!!counts.length && <p>{t('本人の教材試行回数（記録順、未記録を除く）', 'My learning trials, in report order. Missing records excluded.')}</p>}
        {counts.map((count, i) => <label className="circle-checkbox" key={i}>
          <input type="checkbox" data-testid={'pb-export-count-' + i} checked={selected.includes(i)} onChange={e =>
            update({ selected: e.target.checked ? [...selected, i] : selected.filter(k => k !== i) })}/>
          {t('記録 ', 'Entry ')}{i + 1} · {count}{t('回', ' trials')}
        </label>)}
      </fieldset>
      <div className="pb-actions">
        <OperationButton t={t} reason={!destination ? t('ファイルの宛先を選んでください。', 'Choose a destination for the file.')
          : t('ファイルに含める項目を一つ以上選んでください。', 'Select at least one item to include in the file.')} type="button" data-testid="pb-preview" disabled={!destination || !summary.length} onClick={() => {
          const draft = previewFile(selection);
          setPreview(draft); setConsent(null);
          setMessage(draft ? '' : t('安全に出力できる項目を選び直してください。', 'Select items cleared for export.'));
        }}>{t('保存内容を確認', 'Preview file')}</OperationButton>
        <button type="button" className="quiet" data-testid="pb-export-reset" onClick={() => {
          update({ destination: '', goal: false, action: false, selected: [] });
          setMessage(t('選択と保存同意を解除しました。', 'Selection and export consent cleared.'));
        }}>{t('選択と同意を取り消す', 'Clear selection and withdraw consent')}</button>
      </div>
    </>}
    {preview && <>
      <div className="pb-notice" role="status">
        <h3>{destinationName}</h3>
        <ul>{summary.map((line, index) => <li key={index}>{line}</li>)}</ul>
        <p>{t('保存許可の期限', 'Export permission expires')} · {new Date(preview.data.expires_at).toLocaleString(lang)}</p>
      </div>
      <p>{text.limitations}</p>
      <p className="pb-muted">{t('保存はこの端末のみ。個人AI利用時は社内規程と提供先への越境移転の有無も確認してください。AIの提案は本人が判断します。',
        'Download only. Check workplace policy and potential cross-border transfers before using any AI. You decide on suggestions.')}</p>
      <pre data-testid="pb-export-json" tabIndex={0} aria-label={t('保存するJSON', 'JSON preview')}>{preview.json}</pre>
      {!guided && <>
        <label className="circle-checkbox">
          <input type="checkbox" data-testid="pb-export-consent" checked={consent === preview.hash}
            onChange={e => setConsent(e.target.checked ? preview.hash : null)}/>
          {t('内容と宛先を確認し、このファイルの保存に同意します。', 'I confirm the content and destination and consent to this download.')}
        </label>
        <OperationButton t={t} reason={t("表示された内容と宛先を確認し、同意する場合にチェックしてください。", "Review this preview and destination. Tick the consent box if you agree to download.")} type="button" className="primary" data-testid="pb-download" disabled={consent !== preview.hash}
          onClick={download}>{t('JSONを端末に保存', 'Download JSON to this device')}</OperationButton>
      </>}
    </>}
    <p role="status">{message}</p>
  </section>;
}

export function Future({ lang }: { lang: Language }) {
  const t = translation(lang);
  const steps: Copy[] = [
    ['どんな条件で何が提示され、本人が何を選んだか。選択理由と、単一選択か複数選択かを区別します。',
      'Record which options people saw under comparable conditions, their choices and reasons. Separate single and multiple choices.'],
    ['組織の回答、条件の提供、実施の報告、再調整を順に照合します。選択率は同じ選択肢を提示された対象者を分母にします。',
      'Link responses, provision, reports and adjustments. Choice frequency uses everyone eligible who was offered that option as the denominator.'],
    ['集計器が条件提供率・実施率を算出し、AIはその根拠と不確実性を説明します。多数派を初期選択にはしません。',
      'An aggregator would calculate provision and activity rates. AI would explain the evidence and uncertainty. No option would be preselected by popularity.'],
  ];
  return <section className="pb-panel pb-insights" data-testid="pb-future">
    <p className="pb-tag">{t('将来のAIアシスト  /  構想のみ', 'Future AI assistance  /  Concept only')}</p>
    <h2>{t('似た状況で、どんな条件が整ったか', 'What arrangements were available in similar situations?')}</h2>
    <p className="pb-notice">{t('選択頻度だけでは、効果や本人に合う方法は分かりません。実測データがないため頻度の算出とAI接続は停止しています。',
      'Frequency alone cannot show effectiveness or personal fit. No measured dataset is available. Statistics and AI are inactive.')}</p>
    <ol className="pb-future-steps">{steps.map((line, i) => <li key={i}><b>0{i + 1}</b><span>{t(...line)}</span></li>)}</ol>
    <p className="pb-muted">{t('対象条件・期間・母数・欠測と集計権限を確認でき、少数集団や個人を推知できない場合にだけ集計する構想です。',
      'Any future summary would require a defined cohort, period, denominator, missingness and authorization, with safeguards against identification and small groups.')}</p>
  </section>;
}
