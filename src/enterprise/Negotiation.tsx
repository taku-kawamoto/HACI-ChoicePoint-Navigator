import { OperationButton, OperationStatus } from './OperationState';
import { useState } from 'react';
import { validDate } from '../domain/foothold';
import { ContextDetails, ContextPicker } from './ContextPicker';
import {
  authority,
  canConfirmContext,
  choices,
  contextFields,
  contextLabels,
  hasWords,
  intent,
  labels,
  recipients,
  uses,
} from './choices';
import { translation, type Copy } from '../circle/text';
import { scenario, requestName, independent, restricted } from './scenarios';
import {
  current,
  externalTerms,
  access,
  choose,
  context,
  grant,
  lastChoice,
  options,
  permittedUse,
  projection,
  propose,
  safeFields,
  sampleOffers,
  saveContext,
  suggest,
  type Case,
  type Context,
  type Decision,
  type Field,
  type Offer,
  type Scope,
  type Side,
} from './case';

export type Props = { s: Case; role: Side; guided: boolean; update: (s: Case) => void; go: (page: string) => void };
export { choices, intent } from './choices';
export function ContextView({ s, role, guided, update, go, initialPicks }: Props & { initialPicks?: import('./choices').Picks }) {
  const t = translation(s.lang),
    p = scenario(s.template, s.lang),
    own = context(s, role);
  const [text, setText] = useState(own?.source === 'selection' ? '' : (own?.original ?? ''));
  const [draft, setDraft] = useState<Context | undefined>(guided ? own : undefined);
  function input(original: string, source: Context['source']) {
    setText(original);
    setDraft(suggest(s, role, source, original));
  }
  function commit(value: Context, status: 'rejected' | 'confirmed') {
    if (guided) return;
    const next = saveContext(s, role, { ...value, status });
    if (next === s) return;
    update(next);
    setDraft(undefined);
    if (status === 'confirmed') go(role === 'W' ? 'choice' : 'offers');
  }
  const invalidText = Boolean(text.trim() && !hasWords(text));
  const hint = t('数字には説明や単位を添えてください。', 'Add a description or a unit to numbers.');
  const inputPanel = (
    <section className="pb-panel pb-pick-input">
      {guided || draft ? (
        <span className="pb-tag">
          {role === 'W'
            ? t('本人だけの下書き', 'Worker’s private draft')
            : t('調整担当だけの下書き', 'Coordinator’s private draft')}
        </span>
      ) : (
        <h2>{t('別の方法で整理する', 'Other ways to get started')}</h2>
      )}
      <p className="pb-muted">
        {t(
          '架空の内容だけを使用してください。録音や外部送信はありません。',
          'Use fictional information only. No recording or external transfer.',
        )}
      </p>
      <label>
        {t('語る・入力する', 'Tell your story')}
        <textarea
          data-testid="pb-original"
          value={text}
          rows={2}
          readOnly={guided}
          aria-invalid={invalidText}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      {invalidText && <p role="alert">{hint}</p>}
      {!guided && (
        <div className="pb-actions">
          <OperationButton t={t} reason={t("説明や単位を含む言葉を入力するか、模擬文字起こしを選んでください。", "Enter a description in words, or choose the simulated transcript.")} data-testid="pb-prepare" disabled={!hasWords(text)} onClick={() => input(text, 'text')}>
            {t('入力から整理案を作る', 'Prepare draft from text')}
          </OperationButton>
          <button
            data-testid="pb-sample"
            onClick={() => input(role === 'W' ? p.workerSample : p.orgSample, 'simulated_transcript')}
          >
            {t('模擬音声の文字起こしを使う', 'Use simulated transcript')}
          </button>
        </div>
      )}
    </section>
  );

  if (!guided && !draft)
    return (
      <>
        {own && (
          <div className="pb-notice" role="status">
            {own.status === 'confirmed' ? t('確認済み', 'Confirmed') : t('整理案を却下しました', 'Draft rejected')}
            <details>
              <summary>{own.status === 'confirmed' ? t('前回の確認内容', 'Last confirmed answers') : t('記録の詳細', 'Record details')}</summary>
              <p>{t('版', 'Version')} · v{own.revision}</p>
              {own.status === 'confirmed' && <ContextDetails s={s} value={own} />}
            </details>
          </div>
        )}
        <ContextPicker s={s} role={role} own={own} initialPicks={initialPicks} onCommit={commit}>
          {inputPanel}
        </ContextPicker>
      </>
    );
  return (
    <>
      {inputPanel}
      {guided && role === 'W' && (
        <section className="pb-notice" data-testid="pb-guided-selection">
          <strong>{t('職場に示す定型文の選択例', 'Example selection for the coordinator')}</strong>
          {Object.values(safeFields(s)).map((v) => (
            <p key={v}>{v}</p>
          ))}
        </section>
      )}
      {draft && text !== draft.original && (
        <div className="pb-notice">
          <p role="status">
            {t(
              '原文が変わりました。入力から整理案を作り直してください。',
              'The original has changed. Prepare a new draft before confirming.',
            )}
          </p>
          <button className="quiet" onClick={() => setDraft(undefined)}>
            {t('選択式に戻る', 'Back to choices')}
          </button>
        </div>
      )}
      {draft && text === draft.original && (
        <section className="pb-panel pb-pick-input">
          <h2>{t('模擬AIの整理案を確かめる', 'Check the simulated AI draft')}</h2>
          <p>
            {draft.source === 'text' ? t('テキスト', 'Text') : t('模擬文字起こし', 'Simulated transcript')} ·{' '}
            {t(
              '原文と整理案は相手に渡りません。* の項目を確認・補足してください。',
              'The other party cannot see this text. Check and complete the fields marked *.',
            )}
          </p>
          <details className="pb-meta"><summary>{t('下書きの版を確認', 'Inspect draft version')}</summary>v{draft.revision}</details>
          <div className="pb-grid">
            {contextFields.map((k) => {
              const invalid = Boolean(draft[k].trim() && !hasWords(draft[k]));
              return (
                <label key={k}>
                  {t(...contextLabels[k])}
                  {['current', 'issue', 'desired'].includes(k) && ' *'}
                  <textarea
                    rows={2}
                    data-testid={'pb-edit-' + k}
                    readOnly={guided}
                    value={draft[k]}
                    aria-invalid={invalid}
                    onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                  />
                  {invalid && <span role="alert">{hint}</span>}
                </label>
              );
            })}
          </div>
          {!guided && (
            <div className="pb-actions">
              <button data-testid="pb-reject" onClick={() => commit(draft, 'rejected')}>
                {t('却下する', 'Reject')}
              </button>
              <button data-testid="pb-text-cancel" className="quiet" onClick={() => setDraft(undefined)}>
                {t('選択式に戻る', 'Back to choices')}
              </button>
              <OperationButton t={t} reason={t("現状・課題・希望を記入し、数字だけの項目には説明や単位を加えてください。", "Complete the situation, obstacle and desired outcome. Add a description or unit to numeric-only entries.")}
                className="primary"
                data-testid="pb-confirm"
                disabled={!canConfirmContext(s, draft)}
                onClick={() => commit(draft, 'confirmed')}
              >
                {t('確認して次へ', 'Confirm and continue')} →
              </OperationButton>
            </div>
          )}
        </section>
      )}
    </>
  );
}
export function ContextHeading({ s, role }: { s: Case; role: Side }) {
  const own = context(s, role),
    t = translation(s.lang);
  return own?.status === 'confirmed' ? (
    <div className="pb-notice" data-testid="pb-my-context">
      <strong>
        {t('自分の現状と課題', 'My situation and obstacle')}
      </strong>
      <div className="pb-pick-long" tabIndex={0}>
        <p>{own.current}</p>
        <p>{own.issue}</p>
      </div>
      <details className="pb-pick-extra">
        <summary>{t('確認した内容をすべて見る', 'Review all my answers')}</summary>
        <p>{t('版', 'Version')} · v{own.revision}</p>
        <ContextDetails s={s} value={own} />
      </details>
    </div>
  ) : null;
}

const speakers: Record<string, Copy> = {
  worker: ['本人', 'Worker'],
  manager: ['上司', 'Manager'],
  coordinator: ['職場調整担当', 'Coordinator'],
  occupational_health: ['産業保健担当', 'Occupational health staff'],
};
export function Comparison({ s }: { s: Case }) {
  const p = scenario(s.template, s.lang),
    t = translation(s.lang);
  return (
    <section className="pb-panel" data-testid="pb-comparison">
      <span className="pb-tag">
        {t('架空の対比例', 'Synthetic comparison')}
      </span>
      <h2>{p.title}</h2>
      <details className="pb-meta"><summary>{t('事例の出所', 'Case source')}</summary>{p.pair ?? s.template}</details>
      <div className="pb-grid">
        {(['before', 'after'] as const).map((k) => (
          <article key={k}>
            <h3>{k === 'before' ? t('調整前', 'Before') : t('調整案を検討した後', 'After')}</h3>
            <p>{p[k]}</p>
            {!!p.dialogue && (
              <details>
                <summary>{t('架空の会話を読む', 'Read fictional dialogue')}</summary>
                {p.dialogue.turns
                  .filter((turn) => turn.before_after === k)
                  .map((turn) => (
                    <p key={turn.turn_id}>
                      <b>{t(...(speakers[turn.speaker_role] ?? ['話者未確認', 'Speaker unconfirmed']))}</b> · {turn.utterance[s.lang]}
                    </p>
                  ))}
              </details>
            )}
          </article>
        ))}
      </div>
      <p className="pb-muted">
        {t(
          '開発用の例です。研究原本の引用や実測結果ではありません。',
          'Development examples only. These are fictional, with no measured effects.',
        )}
      </p>
    </section>
  );
}

export function ChoiceView({ s, update, go, role }: Props) {
  const t = translation(s.lang);
  const [reason, setReason] = useState(t('現状の範囲と負担を考慮', 'Consider current scope and workload'));
  const d = lastChoice(s);
  return (
    <>
      <ContextHeading s={s} role={role} />
      <Comparison s={s} />
      <section className="pb-panel">
        <h2>{t('今回はどうしますか？', 'What would you like to do?')}</h2>
        <OperationStatus t={t} state="editable">{t('理由と選択は本人が変更できます。', 'You can change your reason and choice.')}</OperationStatus>
        {restricted(s.template) && (
          <p>
            {t(
              '確認済みの範囲の維持・縮小を含め、人が専門職と相談して決めます。負荷を自動で増やしません。',
              'Maintain or reduce within the agreed scope. Discuss changes with a professional. No automatic increases.',
            )}
          </p>
        )}
        <label>
          {t('選択の理由（本人用）', 'Reason for choosing · private')}
          <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>
        {reason.trim() && !hasWords(reason) && (
          <p role="alert">{t('理由を言葉で入力してください。', 'Describe your reason in words.')}</p>
        )}
        <div className="pb-grid">
          {options
            .filter((k) => !independent(s.template) || !['request', 'alternative'].includes(k))
            .map((k) => (
              <OperationButton t={t} reason={!hasWords(reason) ? t("選択の理由を言葉で入力してください。", "Describe your reason for this choice.") : t("現状の画面で本人の入力を確認してから、この選択に戻ってください。", "Confirm your own context, then return to this choice.")}
                key={k}
                className="pb-option"
                data-testid={'pb-choice-' + k}
                aria-pressed={d?.kind === k}
                disabled={
                  !hasWords(reason) ||
                  (['request', 'alternative'].includes(k) && context(s, 'W')?.status !== 'confirmed')
                }
                onClick={() => {
                  update(choose(s, role, k, reason));
                  go(k === 'stop' ? 'finish' : k === 'request' || k === 'alternative' ? 'share' : 'outcome');
                }}
              >
                {t(...choices[k])} <span>→</span>
              </OperationButton>
            ))}
        </div>
        <p className="pb-muted">
          {t(
            '共有するには本人の入力確認が必要です。参加や共有を見送っても健康支援は続きます。',
            'Confirm your own context before sharing. Health support continues regardless of participation.',
          )}
        </p>
      </section>
    </>
  );
}
export function Sharing({ s, update, role }: Props) {
  const t = translation(s.lang),
    src = safeFields(s);
  const [scope, set] = useState<Scope>({
    recipient: 'O',
    use: 'meeting',
    fields: ['request'],
    from: s.day,
    until: '2027-04-30',
  });
  const valid = grant(s, role, scope) !== s;
  const now = access(s, scope.recipient, scope.use);
  function grantReason() {
    if (context(s, 'W')?.status !== 'confirmed')
      return t('現状の画面で本人の入力を確認してください。', 'Confirm your answers on the context screen.');
    if (!['request', 'alternative'].includes(lastChoice(s)?.kind ?? ''))
      return t('共有を希望する場合、選択画面で「依頼」または「別案」を選べます。', 'If you want to share, select a request or alternative on the choice screen.');
    if (scope.use !== permittedUse[scope.recipient])
      return t('この宛先で使える目的を選んでください。', 'Choose the purpose allowed for this recipient.') + ' ' + t(...uses[permittedUse[scope.recipient]]);
    if (!validDate(scope.from) || !validDate(scope.until) || scope.from > scope.until)
      return t('開始日と終了日を入力し、終了日を開始日以降にしてください。', 'Enter both dates. The end date must be on or after the start.');
    if (scope.recipient === 'A' && !externalTerms(s).length)
      return t('現行案に別途決裁の条件がありません。該当する条件が記録された場合に同意できます。', 'This version has no external terms. Consent becomes available if a proposal records such terms.');
    return scope.recipient === 'H'
      ? t('共有してよい定型文を一つ以上選んでください。', 'Select at least one standard phrase you want to share.')
      : t('この宛先への共有には「依頼」の項目を選んでください。', 'Select the request field to share with this recipient.');
  }
  return (
    <section className="pb-panel">
      <h2>{t('誰に、何を、いつまで見せますか？', 'Who may see which information and for how long?')}</h2>
      <OperationStatus t={t} state="editable">{t('宛先ごとに項目・目的・期間を指定します。', 'Set fields, purpose and dates for each recipient.')}</OperationStatus>
      <p>
        {t(
          '原文と私的な回答を除き、選んだ定型文だけを共有します。変更すると、以前の宛先・用途の同意は個別に残ります。',
          'Only selected standard phrases are shared. Grants for different recipients remain independent.',
        )}
      </p>
      <div className="pb-grid">
        <label>
          {t('宛先', 'Recipient')}
          <select
            data-testid="pb-recipient"
            value={scope.recipient}
            onChange={(e) => {
              const recipient = e.target.value as Scope['recipient'];
              set({ ...scope, recipient, use: permittedUse[recipient], fields: ['request'] });
            }}
          >
            {Object.entries(recipients).map(([key, value]) => (
              <option key={key} value={key}>
                {t(...value)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('目的', 'Purpose')}
          <select
            data-testid="pb-use"
            value={scope.use}
            onChange={(e) => set({ ...scope, use: e.target.value as Scope['use'] })}
          >
            {Object.entries(uses).map(([key, value]) => (
              <option key={key} value={key}>
                {t(...value)}
              </option>
            ))}
          </select>
        </label>
        {(['from', 'until'] as const).map((k) => (
          <label key={k}>
            {k === 'from' ? t('開始', 'From') : t('終了', 'Until')}
            <input type="date" value={scope[k]} onChange={(e) => set({ ...scope, [k]: e.target.value })} />
          </label>
        ))}
      </div>
      <p>
        {t('架空の照合日', 'Simulated access date')} · {s.day}
      </p>
      {(['request', 'aim', 'method'] as Field[])
        .filter((f) => f === 'request' || (scope.recipient !== 'A' && (f === 'aim' || scope.recipient === 'O')))
        .map((f) => (
          <label key={f} className="pb-check">
            <input
              type="checkbox"
              data-testid={'pb-field-' + f}
              checked={scope.fields.includes(f)}
              onChange={(e) =>
                set({ ...scope, fields: e.target.checked ? [...scope.fields, f] : scope.fields.filter((v) => v !== f) })
              }
            />
            <span>
              <b>{t(...labels[f])}</b>
              <br />
              {src[f]}
            </span>
          </label>
        ))}
      {scope.recipient === 'A' && (
        <div className="pb-notice">
          {t('決裁者に示す別途決裁の条件（現行版のみ）', 'External terms visible to the approver on this revision')}
          {externalTerms(s).length ? (
            externalTerms(s).map((v) => <p key={v}>{v}</p>)
          ) : (
            <p>{t('決裁の対象はありません。', 'No external terms pending.')}</p>
          )}
        </div>
      )}
      <div className="pb-actions">
        <OperationButton t={t} reason={grantReason()}
          className="primary"
          data-testid="pb-grant"
          disabled={!valid}
          onClick={() => update(grant(s, role, scope))}
        >
          {t('この範囲に同意する', 'Consent to this scope')}
        </OperationButton>
        <OperationButton t={t} reason={t("この宛先には撤回できる同意がありません。同意を記録すると撤回できます。", "There is no active consent to withdraw for this recipient. A recorded grant can be withdrawn.")}
          data-testid="pb-withdraw"
          disabled={!s.grants.filter((x) => x.recipient === scope.recipient).at(-1)?.active}
          onClick={() => update(grant(s, role, scope, false))}
        >
          {t('この宛先の同意を撤回', 'Withdraw for this recipient')}
        </OperationButton>
      </div>
      <div className="pb-notice" data-testid="pb-projection" data-guide-recipient={now?.recipient} role="status">
        <strong>{t('現在の共有内容', 'Currently visible')}</strong>
        <OperationStatus t={t} state="readonly">{t('ここには現在この宛先で閲覧できる項目が表示されます。', 'This preview shows the fields currently visible to this recipient.')}</OperationStatus>
        {now ? (
          Object.values(projection(s, scope.recipient, scope.use)).map((v) => <p key={v}>{v}</p>)
        ) : (
          <p>{t('該当なし', 'None')}</p>
        )}
        {now?.recipient === 'O' && now.fields.includes('request') && (
          <p>
            {t(
              '次は上のアカウントから「職場調整担当」に切り替えて入力します。',
              'Next, select the coordinator account above to enter workplace context.',
            )}
          </p>
        )}
      </div>
    </section>
  );
}
const replyFields = {
  action: ['引き受ける行動', 'Action offered'],
  resource: ['提供する資源・代替', 'Resource or cover'],
  reduce: ['減らす・延期する業務', 'Work removed or deferred'],
  owner: ['担当', 'Owner'],
  due: ['期限', 'Due'],
  duration: ['適用期間', 'Duration'],
  alternative: ['別案・見送り条件', 'Alternative or stopping condition'],
} satisfies Record<string, Copy>;
export function OfferFields({
  s,
  offers,
  change,
  meeting = false,
}: {
  s: Case;
  offers: Offer[];
  meeting?: boolean;
  change: (offers: Offer[]) => void;
}) {
  const t = translation(s.lang);
  return (
    <>
      {offers.map((o, i) => {
        const edit = (delta: Partial<Offer>) => change(offers.map((v) => (v.id === o.id ? { ...v, ...delta } : v)));
        const reserved = meeting && current(s)?.offers[i]?.authority === 'external';
        return (
          <details className="pb-line" key={o.id} open={i === 0}>
            <summary>
              {i + 1} · {requestName(s.template, o.id, s.lang)}　{t(...intent[o.intent])}
            </summary>
            <div className="pb-grid">
              <label>
                {t('回答', 'Reply')}
                <select value={o.intent} onChange={(e) => edit({ intent: e.target.value as Offer['intent'] })}>
                  {Object.entries(intent).map(([k, v]) => (
                    <option key={k} value={k}>
                      {t(...v)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('決裁権限', 'Authority')}
                <select
                  disabled={reserved}
                  aria-describedby={reserved ? 'pb-reserved-authority-' + i : undefined}
                  value={o.authority}
                  onChange={(e) => edit({ authority: e.target.value as Offer['authority'] })}
                >
                  {Object.entries(authority).map(([key, value]) => (
                    <option key={key} value={key}>
                      {t(...value)}
                    </option>
                  ))}
                </select>
                {reserved && <OperationStatus t={t} id={'pb-reserved-authority-' + i} state="readonly">{t('この依頼の決裁区分は固定済みです。別途決裁者が面談後の版で資源を確認します。', 'The authority type is fixed for this request. The designated approver checks resources after the meeting.')}</OperationStatus>}
              </label>
              {(Object.keys(replyFields) as (keyof typeof replyFields)[]).map((f) => (
                <label key={f}>
                  {t(...replyFields[f])}
                  <input
                    type={f === 'due' ? 'date' : 'text'}
                    value={o[f] ?? ''}
                    onChange={(e) => edit({ [f]: e.target.value })}
                  />
                </label>
              ))}
            </div>
          </details>
        );
      })}
    </>
  );
}
export function Offers({ s, update, go, role }: Props) {
  const p = scenario(s.template, s.lang),
    t = translation(s.lang);
  const [aim, setAim] = useState(''),
    [shared, setShared] = useState('');
  const [offers, set] = useState<Offer[]>(() =>
    p.item.requests.map((r) => ({
      id: r.id,
      action: '',
      intent: 'unknown',
      resource: '',
      due: '',
      alternative: '',
      owner: '',
      reduce: '',
      authority: 'pending',
    })),
  );
  const src = projection(s, 'O', 'meeting');
  const next = propose(s, role, aim, shared, offers);
  return (
    <>
      <ContextHeading s={s} role={role} />
      <section className="pb-panel">
        <h2>{t('本人からの共有内容', 'What the worker shared')}</h2>
        <OperationStatus t={t} state="readonly" />
        {Object.values(src).map((v) => (
          <p key={v}>{v}</p>
        ))}
      </section>
      <section className="pb-panel">
        <h2>{t('職場として何を引き受けますか？', 'What can the workplace provide?')}</h2>
        <OperationStatus t={t} state="editable" />
        <p>
          {t(
            'ここから下は本人と確認する案です。私的メモや健康情報は入力しないでください。',
            'This proposal will be reviewed together. Exclude private notes and health information.',
          )}
        </p>
        <button
          data-testid="pb-offer-sample"
          onClick={() => {
            setAim(p.org);
            setShared(p.shared);
            set(sampleOffers(s));
          }}
        >
          {t('架空の条件付き回答を入れる', 'Use a conditional example')}
        </button>
        <div className="pb-grid">
          <label>
            {t('職場の支援目的 O', 'Workplace purpose O')}
            <textarea data-guide-offer-aim value={aim} onChange={(e) => setAim(e.target.value)} />
          </label>
          <label>
            {t('共通目的の候補 S', 'Shared purpose candidate S')}
            <textarea value={shared} onChange={(e) => setShared(e.target.value)} />
          </label>
        </div>
        <OfferFields s={s} offers={offers} change={set} />
        <OperationButton t={t} reason={context(s, 'O')?.status !== 'confirmed'
            ? t('職場の現状の画面で入力を確認してください。', 'Confirm the workplace context first.')
            : !aim.trim() || !shared.trim()
              ? t('職場の支援目的と共通目的の候補を入力してください。', 'Enter the workplace purpose and the proposed shared aim.')
              : t('現行の共有範囲と依頼に対する回答を確認してください。', 'Check the current sharing scope and the replies to each request.')}
          data-testid="pb-freeze"
          className="primary"
          disabled={next === s}
          onClick={() => {
            update(next);
            go('circle');
          }}
        >
          {t('面談前の版を固定する', 'Freeze the pre-meeting version')} →
        </OperationButton>
      </section>
    </>
  );
}
