import type { Language } from '../services/questions';
import './FollowUpWhy.css';

type BackgroundStep = readonly [
  heading: string,
  description: string,
  source?: { url: string; label: string },
];

const background = {
  ja: {
    title: '設計背景を読む',
    note: '既存研究が示したことと、HACIが検討する支援の仕組みを順にたどります。',
    steps: [
      ['日本の産業保健師面談の現場と課題', '相談、リスク把握、職場との調整は既存の実務です。調整の必要確認から部署の実行、本人との再確認までが、どの場面で途切れるかを調べます。', { label: '産業看護職の能力に関するレビュー', url: 'https://pubmed.ncbi.nlm.nih.gov/41995282/' }],
      ['ベティ・ニューマンのシステムモデル', '本人、対人関係、仕事と組織の条件を一緒に考え、本人との目標の調整と介入後の評価に目を向けます。マーガレット・ニューマンの「拡張する意識としての健康」は、以前の構想で参照した別の理論です。', { label: 'Neuman Systems Model 公式概要', url: 'https://www.neumansystemsmodel.org/nsm-powerpoint' }],
      ['AIによる継続フォロー', 'HACIでは、合意した担当・資源・期限を実績と照らし、未実施理由や次回の質問を整理する役割をAIに想定しています。人とAIを組み合わせた効果は、課題や使い方によって変わります。', { label: '人とAIの組み合わせに関するレビュー', url: 'https://www.nature.com/articles/s41562-024-02024-1' }],
      ['人材開発とウェルビーイング', '本人が希望した場合に、選んだ学びと勤務内で試せる条件を整えます。学習成果、業務に残る成果物、本人と部署にかかる負担をそれぞれ確かめます。'],
      ['HACI', '架空ケースで、誰が何を決め、どの条件を再確認できるかを体験する試作です。実地での効果は今後検証します。'],
    ],
  },
  en: {
    title: 'Read the design background',
    note: 'Follow the evidence from existing research through to the support HACI proposes.',
    steps: [
      ['Occupational health consultations in Japan', 'Consultation, risk identification and workplace coordination are part of existing practice. The research question is where the path breaks between identifying a need for an adjustment, delivering it and reviewing it with the worker.', { label: 'Review of occupational health nursing competencies', url: 'https://pubmed.ncbi.nlm.nih.gov/41995282/' }],
      ['Betty Neuman’s Systems Model', 'Consider the worker, relationships and organizational conditions together. Negotiate goals with the worker and evaluate after intervention. Earlier HACI concept documents drew on a separate theory, Margaret Newman’s Health as Expanding Consciousness.', { label: 'Official Neuman Systems Model overview', url: 'https://www.neumansystemsmodel.org/nsm-powerpoint' }],
      ['AI-supported follow-up', 'HACI proposes using AI to compare agreed owners, resources and deadlines with delivery, then organize reasons for gaps and questions for review. Research on human–AI combinations shows that performance depends on the task and how AI is used.', { label: 'Review of human–AI combinations', url: 'https://www.nature.com/articles/s41562-024-02024-1' }],
      ['Talent development and wellbeing', 'If the worker opts in, align learning they choose with conditions that let them practice during paid work. Review learning, reusable work products and the burdens on the worker and department individually.'],
      ['HACI', 'The prototype uses a fictional case to show who can make each choice and which conditions they can check again. Effects in the workplace remain a research question.'],
    ],
  },
} satisfies Record<Language, { title: string; note: string; steps: BackgroundStep[] }>;

export function ResearchBackground({ locale }: { locale: Language }) {
  const copy = background[locale];
  return <details className="why-background surface">
    <summary>{copy.title}</summary>
    <p>{copy.note}</p>
    <ol>
      {copy.steps.map(([title, description, source]) => <li key={title}>
        <strong>{title}</strong>
        <p>{description}{source && <> <a href={source.url}>{source.label}</a></>}</p>
      </li>)}
    </ol>
  </details>;
}

const followUp = {
  ja: {
    title: 'なぜ、介入とフォローを続けるのか',
    intro: '本人の意向や働く条件は、計画を合意した後にも変わります。約束した時間や支援が届いたか、学びや部署の成果物が使える形で残ったか、誰かの負担が増えたかを確かめます。',
    example: '架空のフォロー例',
    exampleNote: '説明用の設定です。デモの選択や承認とは独立しています。',
    discrepancy: '本人は見本データで練習した。部署は約束した勤務内の学習枠を提供しなかった。',
    roles: [
      ['本人', '学びが残ったか、負担がどう変わったか、次も希望するかを確認します。この例では、時間を確保できるまで試行を保留できます。'],
      ['上司', '当初の優先順位と引継ぎ担当を確認します。学習時間が確保できなかった事情を部署と整理し、次の試行の条件を調整します。'],
      ['部署', '資源が届いたか、成果物が使えるかをそれぞれ確認します。この例の学習枠は未提供、成果物の有用性は未確認です。担当・業務配分・時間を見直します。'],
      ['面談者', '本人の希望と実際の負担、部署の条件を本人と見直し、計画を再合意できるか確認します。模擬AIは約束と実績の差や次回の確認事項を整理します。'],
    ],
    nextTitle: '小さく試し、確かめ、次の選択につなぐ。',
    next: '続ける、変える、休む、やめる、次の機会を探す。本人との再合意に加え、部署は繰り返し止まる業務条件を見直し、責任者が確認した変更を次のケースに使います。',
    boundaries: '健康相談、任意の育成支援、研究参加では、目的と参加・共有の意思を別々に確認します。育成を断っても、必要な健康支援や業務調整への経路は保ちます。',
    study: '今後の研究で検証すること',
    studyIntro: 'すべての条件で通常の産業保健支援と必要な業務調整への経路を保ち、次の4条件を比較する構想です。',
    conditions: ['通常支援', '通常支援＋本人向けAIフォロー', 'AIなしの構造化された部署調整', '構造化された部署調整＋AIフォロー'],
    metric: '主指標は、割付前に業務調整が必要と確認された全ケースのうち、必要確認日から30日以内に部署が実行し、実施を確認できた割合です。合意に至らなかったケースも分母に含み、合意や面談の実施は分子に数えません。未確認の件数は別に報告します。',
    measurement: '学習・ウェルビーイング・業務への便益と、本人・担当者の負担は未検証です。デモの承認や座標変化は画面上の確認結果です。',
  },
  en: {
    title: 'Why follow up after a plan?',
    intro: 'A worker’s goals and conditions can change after agreement. Follow-up checks whether promised time and support were delivered, whether learning and work products became reusable, and whether anyone took on extra work.',
    example: 'Fictional follow-up example',
    exampleNote: 'This fixed illustration is separate from your choices and approvals in the demo.',
    discrepancy: 'The worker practiced with sample data. The department did not provide the promised learning time during work hours.',
    roles: [
      ['Worker', 'Review what they learned, how their workload changed and whether they want to continue. In this example, they can pause until time is available.'],
      ['Supervisor', 'Review the agreed priorities and handover owner. Work with the department to find why time was unavailable and coordinate the conditions for a next trial.'],
      ['Department', 'Check resource delivery and deliverable usefulness separately. Here, learning time was not delivered and usefulness is unconfirmed. Review ownership, work allocation and time.'],
      ['Interviewer', 'Review the worker’s wishes, actual workload and department conditions with the worker, then check whether a revised plan can be agreed. Simulated AI organizes gaps and questions for follow-up.'],
    ],
    nextTitle: 'Try a small step, review it, and choose what comes next.',
    next: 'Continue, revise, pause, stop or look for another opportunity. Alongside the case review with the worker, the department can review recurring barriers. Its accountable owner can approve operational changes for future cases.',
    boundaries: 'Health consultation, optional development support and research participation each have their own purpose and choices about joining and sharing. A worker who declines development retains access to necessary health support and work adjustments.',
    study: 'What a future study would test',
    studyIntro: 'Every group would retain usual occupational health support and access to needed work adjustments. The proposed comparison would test four conditions.',
    conditions: ['Usual support', 'Usual support plus worker-facing AI follow-up', 'Structured departmental coordination without AI', 'Structured departmental coordination plus AI follow-up'],
    metric: 'The primary measure is the proportion of all cases identified before assignment as needing an adjustment in which the department carried it out within 30 days of that initial determination and delivery was verified. The denominator includes cases that never reached agreement. Agreements and consultations alone do not count as delivery. Unverified cases would be reported separately.',
    measurement: 'Benefits for learning, wellbeing and work, as well as burdens on workers and staff, remain untested. Demo approvals and coordinate changes show how the interface responds.',
  },
};

export function FollowUpWhy({ locale }: { locale: Language }) {
  const copy = followUp[locale];
  return <section className="follow-up-why" data-testid="follow-up-why" aria-labelledby="follow-up-title">
    <h1 id="follow-up-title">{copy.title}</h1>
    <p>{copy.intro}</p>
    <article className="surface follow-up-example">
      <h2>{copy.example}</h2>
      <p className="follow-up-example-note">{copy.exampleNote}</p>
      <p className="follow-up-gap" data-testid="follow-up-resource-gap">{copy.discrepancy}</p>
      <ul className="follow-up-roles">
        {copy.roles.map(([role, responsibility]) => <li key={role}>
          <h3>{role}</h3>
          <p>{responsibility}</p>
        </li>)}
      </ul>
    </article>
    <section className="follow-up-next">
      <h2>{copy.nextTitle}</h2>
      <p>{copy.next}</p>
      <p>{copy.boundaries}</p>
    </section>
    <article className="surface follow-up-study" data-testid="follow-up-study">
      <h2>{copy.study}</h2>
      <p>{copy.studyIntro}</p>
      <ol>
        {copy.conditions.map(condition => <li key={condition}>{condition}</li>)}
      </ol>
      <p>{copy.metric}</p>
      <p>{copy.measurement}</p>
    </article>
  </section>;
}
