import { useState } from 'react';
import type { Goal, Language, Question } from '../services/questions';
import { sampleResponseSummaryEN } from '../demo/evidenceEnglish';
import { analyzeResponse, confirmResponse, sampleResponse } from '../services/evidence';

export function GoalPanel({ lang, goals, questions, updateGoals }: {
  lang: Language; goals: Goal[]; questions: Question[]; updateGoals: (goals: Goal[]) => void;
}) {
  const ja = lang === 'ja';
  const [expanded, setExpanded] = useState(false);
  const [draftGoal, setDraftGoal] = useState('');
  const [questionKey, selectQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [tag, setTag] = useState('');
  const [confirmed, setConfirmed] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState<ReturnType<typeof analyzeResponse> | null>(null);
  const question = questions.find(q => q.id === questionKey) ?? questions[0];

  function updateAnswer(value: string) {
    setAnswer(value);
    setAnalysis(null);
    setTag('');
    setConfirmed(null);
  }

  function reorder(index: number, offset: number) {
    const next = [...goals];
    const target = index + offset;
    [next[index], next[target]] = [next[target], next[index]];
    updateGoals(next);
  }

  return <>
    <div className="workspace-head">
      <div className="kicker">WORKSPACE</div>
      <h2>{ja ? '本人の目標' : 'Worker goals'}</h2>
      <p>{ja ? '関心のある項目を選び、優先順を調整。' : 'Select priorities and arrange their order.'}</p>
    </div>
    <div className="goal-list">
      {goals.map((goal, index) => {
        if (!expanded && !goal.selected) return null;
        return <div className="goal-row" key={goal.id}>
          <label>
            <input type="checkbox" checked={goal.selected} onChange={() =>
              updateGoals(goals.map(item => item.id === goal.id ? { ...item, selected: !item.selected } : item))}
            /> <span>{goal.label[lang]}</span>
          </label>
          {goal.selected && <div className="icon-buttons">
            <button type="button" data-demo-target={`goal-up-${goal.id}`} aria-label={(ja ? '優先度を上げる ' : 'Move up ') + goal.label[lang]} disabled={index === 0}
              onClick={() => reorder(index, -1)}>↑</button>
            <button type="button" aria-label={(ja ? '優先度を下げる ' : 'Move down ') + goal.label[lang]} disabled={index === goals.length - 1}
              onClick={() => reorder(index, 1)}>↓</button>
          </div>}
        </div>;
      })}
      <button className="quiet text-button" type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
        {expanded ? (ja ? '選択中の目標に絞る' : 'Show selected goals') : (ja ? '目標を編集' : 'Edit goals')}
      </button>
      {expanded && <form className="inline-form" onSubmit={event => {
        event.preventDefault();
        const value = draftGoal.trim();
        if (!value) return;
        updateGoals([...goals.filter(goal => goal.id !== 'custom'),
          { id: 'custom', selected: true, label: { ja: value, en: value } }]);
        setDraftGoal('');
      }}>
        <input aria-label={ja ? '架空の目標' : 'Fictional goal'} placeholder={ja ? '架空の目標を追加' : 'Enter a fictional goal'}
          maxLength={90} value={draftGoal} onChange={event => setDraftGoal(event.target.value)} />
        <button type="submit">{ja ? '追加' : 'Add'}</button>
      </form>}
    </div>
    <div className="question-panel" data-demo-target="reflection">
      <div className="kicker">{ja ? '模擬AIの質問' : 'MOCK AI QUESTIONS'}</div>
      <h3>{ja ? '振り返り' : 'Reflection'}</h3>
      <label className="field">
        {ja ? '質問を選ぶ' : 'Choose a question'}
        <select value={question?.id ?? ''} onChange={event => {
          selectQuestion(event.target.value);
          updateAnswer('');
        }}>
          {questions.map((item, index) => <option key={item.id} value={item.id}>{index + 1}. {item.prompt[lang]}</option>)}
        </select>
      </label>
      {question && <div className="question" data-demo-target="question-current" data-goal={question.goalId}>
        <strong>{question.prompt[lang]}</strong>
        <p>{question.reason[lang]}</p>
        <small>{ja ? '目標' : 'Goal'} · {question.goalId}</small>
      </div>}
      <div className="actions">
        <button type="button" data-demo-target="load-sample" onClick={() => updateAnswer(sampleResponse)}>{ja ? '架空の例文' : 'Use sample answer'}</button>
        <button type="button" className="quiet" onClick={() => {
          const index = questions.findIndex(item => item.id === question?.id);
          selectQuestion(questions[(index + 1) % questions.length]?.id ?? '');
          updateAnswer('');
        }}>{ja ? 'スキップ' : 'Skip'}</button>
      </div>
      <label className="field">
        {ja ? '架空の回答' : 'Fictional answer'}
        <textarea rows={3} maxLength={500} value={answer} onChange={event => updateAnswer(event.target.value)} />
      </label>
      {!ja && answer === sampleResponse && <p className="question"><strong>English summary</strong><br />{sampleResponseSummaryEN}</p>}
      <button type="button" data-demo-target="extract-candidate" disabled={!answer.trim()} onClick={() => setAnalysis(analyzeResponse(answer, '1'))}>
        {ja ? '根拠候補を抽出' : 'Find evidence candidate'}
      </button>
      {analysis && <div className="question">
        <p data-demo-target="candidate-type" data-kind={analysis.itemId === null ? 'unclassified' : 'candidate'}>{analysis.itemId === null ? (ja ? '未分類・採点なし' : 'Unclassified · no stage') :
          `${analysis.itemId} · ${ja ? '候補' : 'Candidate'} ${analysis.candidateStage ?? '—'}`}</p>
        {!ja && answer === sampleResponse && <span>Japanese source: </span>}<q lang={!ja && answer === sampleResponse ? 'ja' : undefined}>{analysis.quote}</q>
        {analysis.itemId?.startsWith('X') && analysis.candidateStage !== null && <>
          <label className="field">
            {ja ? '根拠タグを選ぶ' : 'Select evidence tag'}
            <select data-demo-target="candidate-tag" value={tag} onChange={event => { setTag(event.target.value); setConfirmed(null); }}>
              <option value="">{ja ? '未選択' : 'None'}</option><option>{analysis.itemId}</option>
            </select>
          </label>
          <button type="button" data-demo-target="confirm-sample" disabled={tag !== analysis.itemId} onClick={() => setConfirmed(confirmResponse(analysis, {
            sourceHash: analysis.sourceHash, sourceVersion: analysis.sourceVersion, annotationVersion: analysis.annotationVersion, itemId: tag, stage: analysis.candidateStage, reviewer: 'person',
          }))}>{ja ? '本人として例文を確認' : 'Confirm this sample as worker'}</button>
          {confirmed !== null && <p role="status" data-demo-target="sample-confirmed">{ja ? '確認済みの例文' : 'Sample confirmed'} · {confirmed}</p>}
        </>}
      </div>}
    </div>
  </>;
}
