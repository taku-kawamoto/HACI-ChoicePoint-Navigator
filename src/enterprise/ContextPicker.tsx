import { OperationButton, OperationStatus } from './OperationState';
import { useRef, useState, type ReactNode } from 'react';
import { translation, type Copy } from '../circle/text';
import type { Case, Context, Side } from './case';
import {
  canConfirmContext,
  contextDraft,
  contextFields,
  contextHeadings,
  fieldOptions,
  hasWords,
  togglePick,
  validPicks,
  type ContextField,
  type Picks,
} from './choices';
import './context.css';

const steps: { title: Copy; fields: ContextField[] }[] = [
  { title: ['今の働き方を振り返る', 'Reflect on your working conditions'], fields: ['current', 'issue'] },
  { title: ['何を変えたいですか？', 'What would you change?'], fields: ['desired', 'constraints'] },
  { title: ['何を使って、何を決めますか？', 'What could help you decide?'], fields: ['available', 'point'] },
];

const workplaceStepTitles: Copy[] = [
  ['職場の業務と支援の状況を振り返る', 'Review the current workplace arrangements'],
  ['どの条件を整えられますか？', 'What arrangements could the workplace offer?'],
  ['支援に必要な資源と次の判断を確認する', 'Review the resources and the next decision'],
] as const;
const questions: Record<ContextField, Copy> = {
  current: ['今の働き方について教えてください。', 'What is your current working situation?'],
  issue: ['どんな場面で調整が必要だと感じますか？', 'In which situations would a change be helpful?'],
  desired: ['どのような働き方を希望しますか？', 'What would you like to change or keep?'],
  constraints: ['大切にしたい条件や、今の制約はありますか？', 'Are there conditions or constraints you would like to keep in mind?'],
  available: ['今、利用できそうな支援はありますか？', 'What support might be available to you?'],
  point: ['次に考えたいことを選んでください。', 'What would you like to consider next?'],
} as const;
const workplaceQuestions: Record<ContextField, Copy> = {
  current: ['現在の業務状況を確認してください。','How is work organized at present?'],
  issue: ['職場で調整が必要な点はありますか？','What arrangements need attention?'],
  desired: ['職場で整えたい条件はありますか？','What arrangements would you like to offer?'],
  constraints: ['担当や業務の制約はありますか？','Which responsibilities or constraints matter?'],
  available: ['利用できる支援・条件を選んでください。','What support and resources are available?'],
  point: ['次に確認したいことを選んでください。','What should the workplace check next?'],
} as const;
export function ContextDetails({ s, value, edit }: { s: Case; value: Context; edit?: (step: number) => void }) {
  const t = translation(s.lang);
  return (
    <dl className="pb-pick-summary">
      {contextFields.map((field) => (
        <div key={field} data-testid={'pb-picked-' + field}>
          <dt>{t(...contextHeadings(value.side)[field])}</dt>
          <dd className="pb-pick-long" tabIndex={value[field].length > 80 ? 0 : undefined}>
            {value[field] || t('未入力', 'Not entered')}
          </dd>
          {edit && (
            <dd>
              <button
                type="button"
                className="quiet"
                data-testid={'pb-correct-' + field}
                aria-label={t(...contextHeadings(value.side)[field]) + ' · ' + t('修正', 'Edit')}
                onClick={() => edit(steps.findIndex((step) => step.fields.includes(field)))}
              >
                {t('修正', 'Edit')}
              </button>
            </dd>
          )}
        </div>
      ))}
      {value.note && (
        <div>
          <dt>{t('補足', 'Note')}</dt>
          <dd tabIndex={0} className="pb-pick-long">
            {value.note}
          </dd>
          {edit && (
            <dd>
              <button type="button" className="quiet" aria-label={t('補足を修正', 'Edit note')} onClick={() => edit(2)}>
                {t('修正', 'Edit')}
              </button>
            </dd>
          )}
        </div>
      )}
    </dl>
  );
}

export function ContextPicker({
  s,
  role,
  own,
  initialPicks,
  onCommit,
  children,
}: {
  s: Case;
  role: Side;
  own?: Context;
  initialPicks?: Picks;
  onCommit: (draft: Context, status: 'confirmed' | 'rejected') => void;
  children: ReactNode;
}) {
  const t = translation(s.lang);
  const previous = own?.status === 'confirmed' && own.source === 'selection' ? own : undefined;
  const initial = { ...previous?.picks, ...initialPicks };
  const [answers, setAnswers] = useState<Picks>(initial);
  const [selectedAt, setSelectedAt] = useState(previous?.selectedAt);
  const [note, setNote] = useState(previous?.note ?? '');
  const [step, setStep] = useState(0);
  const [noteOpen, showNote] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const review = step === steps.length;
  const question = steps[step];
  const workplace = role === 'O';
  const draft = contextDraft(s, role, answers, note, selectedAt);
  const noteInvalid = Boolean(note.trim() && !hasWords(note));
  const valid = review
    ? canConfirmContext(s, draft)
    : question.fields.every((field) => validPicks(s, role, answers, field)) && !(step === 2 && noteInvalid);

  const missing = !review && question.fields.filter(field => !validPicks(s, role, answers, field));
  const nextReason = missing && missing.length
    ? t('未確認の項目を選んでください。「まだ決めていない」も選べます。', 'Review the remaining questions. You can choose “Not sure yet”.') + ' ' + missing.map(field => t(...contextHeadings(role)[field])).join(' / ')
    : noteInvalid ? t('補足に説明や単位を加えるか、空欄に戻してください。', 'Add a description or unit to your note, or leave it blank.')
      : t('前の質問に戻り、未入力・無効の項目を選び直してください。', 'Return to the questions and complete any missing or invalid selections.');

  function to(next: number) {
    setStep(next);
    if (next === 2 && note) showNote(true);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
    });
  }
  function reset() {
    setAnswers(previous?.picks ?? {});
    setSelectedAt(previous?.selectedAt);
    setNote(previous?.note ?? '');
    showNote(false);
    setCancelled(true);
    to(0);
  }
  return (
    <>
      <section className="pb-panel pb-picker" data-testid="pb-picker">
        <div className="pb-pick-progress">
          <span className="pb-tag">
            {role === 'W'
              ? t('ご自身のための下書きです', 'Your private draft')
              : t('職場側の確認用下書き', 'Workplace review draft')}
          </span>
          <span className="pb-muted">
            {review
              ? t('内容確認', 'Review')
              : t('質問', 'Step') + ' ' + (step + 1) + ' / ' + steps.length}
          </span>
        </div>
        <h2 ref={title} tabIndex={-1}>
          {review ? t('この内容で合っていますか？', 'Does this reflect your situation?')
            : workplace ? t(...workplaceStepTitles[step]) : t(...question.title)}
        </h2>
        <OperationStatus t={t} state="editable" />
        {cancelled && <p role="status">{t('今回の変更を取り消しました。', 'Unsaved changes discarded.')}</p>}
        {review ? (
          <div data-testid="pb-pick-review">
            <p className="pb-muted">
              {own || workplace
                ? t('今回の下書きはご自身で確認・修正できます。以前の共有範囲は共有の記録で確認できます。', 'Review or edit this private draft. Any earlier sharing is recorded separately.')
                : t('内容はまだ共有されていません。確認・修正してから進めます。', 'Nothing has been shared yet. You can review or change the draft before continuing.')}
            </p>
            <ContextDetails s={s} value={draft} edit={to} />
            <details className="pb-meta"><summary>{t('下書きの版を確認', 'Inspect draft version')}</summary>v{draft.revision}</details>
          </div>
        ) : (
          <>
            <p className="pb-muted">
              {t(
                '当てはまるものを選んでください。まだ決まっていない項目は「まだ決めていない」を選べます。', 'Select what fits your situation. Choose “Not sure yet” for anything you have not decided.',
              )}
            </p>
            {question.fields.map((field) => (
              <fieldset key={field} className="pb-pick-group">
                <legend>{t(...(workplace ? workplaceQuestions : questions)[field])}</legend>
                <div>
                  {fieldOptions(s, role, field).map(({ id, label, available }) => {
                    const pressed = answers[field]?.includes(id) ?? false;
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={!available}
                        aria-describedby={!available ? 'pb-unavailable-' + field : undefined}
                        aria-pressed={pressed}
                        data-testid={'pb-pick-' + field + '-' + id}
                        onClick={() => {
                          setCancelled(false);
                          setSelectedAt(new Date().toISOString());
                          setAnswers((before) => togglePick(before, field, id));
                        }}
                      >
                        <span aria-hidden="true">{pressed ? '✓' : ''}</span>
                        {label}
                      </button>
                    );
                  })}
                </div>
                {fieldOptions(s, role, field).some(option => !option.available) && <OperationStatus id={'pb-unavailable-' + field} state="blocked" t={t}>
                  {t('この言語の表現は未確認です。別の項目か「まだ決めていない」を選べます。', 'The wording for this language has not been confirmed. Choose another option or “Not sure yet”.')}
                </OperationStatus>}
                {!!answers[field]?.length && !validPicks(s, role, answers, field) && (
                  <button className="quiet" onClick={() => setAnswers({ ...answers, [field]: [] })}>
                    {t('無効な回答を消して選び直す', 'Clear invalid answers and choose again')}
                  </button>
                )}
              </fieldset>
            ))}
            {step === 2 && (
              <details className="pb-pick-extra" open={noteOpen} onToggle={(e) => showNote(e.currentTarget.open)}>
                <summary>{t('補足したいことがあれば記入できます（任意）。', 'Add anything you would like to clarify (optional).')}</summary>
                <label>
                  {t('架空の内容だけを入力してください', 'Use fictional information only')}
                  <textarea
                    data-testid="pb-pick-note"
                    rows={2}
                    value={note}
                    aria-invalid={noteInvalid}
                    onChange={(event) => setNote(event.target.value)}
                  />
                </label>
                {noteInvalid && (
                  <p role="alert">
                    {t('数字には説明や単位を添えてください。', 'Add a description or a unit to numbers.')}
                  </p>
                )}
              </details>
            )}
          </>
        )}
        <div className="pb-actions pb-pick-actions">
          {step > 0 && (
            <button type="button" data-testid="pb-pick-back" onClick={() => to(step - 1)}>
              {t('戻る', 'Back')}
            </button>
          )}
          <button type="button" className="quiet" data-testid="pb-pick-cancel" onClick={reset}>
            {t('変更を取り消す', 'Cancel changes')}
          </button>
          {review ? (
            <OperationButton t={t} reason={nextReason}
              type="button"
              data-testid="pb-confirm"
              className="primary"
              disabled={!valid}
              onClick={() => onCommit(draft, 'confirmed')}
            >
              {t('内容を確認して次へ', 'Confirm my draft and continue')} →
            </OperationButton>
          ) : (
            <OperationButton t={t} reason={nextReason}
              type="button"
              data-testid="pb-pick-next"
              className="primary"
              disabled={!valid}
              onClick={() => to(step + 1)}
            >
              {step === 2 ? t('選んだ内容を確認する', 'Review my selections') : t('次へ', 'Next')} →
            </OperationButton>
          )}
        </div>
      </section>
      {step === 0 && children}
    </>
  );
}
