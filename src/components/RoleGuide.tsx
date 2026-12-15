import type { ViewerRole } from '../domain/access';
import type { Language, Localized } from '../services/questions';
import './RoleGuide.css';

type RoleNote = {
  role: ViewerRole | 'department';
  label: Localized;
  receive: Localized;
  decide: Localized;
  review: Localized;
};

const roleNotes: readonly RoleNote[] = [
  {
    role: 'worker',
    label: { ja: '本人', en: 'Worker' },
    receive: {
      ja: '自分の優先事項・回答・根拠と、部署が示した条件・提供資源・成果物を照合します。',
      en: 'Reviews their own priorities, answers and evidence alongside the department’s conditions, resources and deliverable.',
    },
    decide: {
      ja: '足場を承認するか、保留・修正・却下するかを決めます。支援の選択と、誰にどの項目を何の目的で共有するかの同意・撤回も本人が行います。',
      en: 'Chooses whether to approve, hold, revise or decline the foothold. Chooses optional support and grants or withdraws consent for specific fields, recipients and purposes.',
    },
    review: {
      ja: '振り返り日に、手順を説明して再利用できるか、勤務時間内に進められたか、続けたいかを確認します。',
      en: 'At review, checks whether the procedure can be explained and reused, whether work fit scheduled hours, and whether to continue.',
    },
  },
  {
    role: 'nurse',
    label: { ja: '面談者（産業保健師の権限例）', en: 'Interviewer (occupational health nurse access example)' },
    receive: {
      ja: '共有を受けられる候補は、目標・条件・振り返り日・支援主体です。本人が面談の席で自分の画面を見せる場合は、その場でその資料を参照できます。',
      en: 'Eligible shared fields are goal, conditions, review date and follow-up support. The interviewer can also refer to materials the worker chooses to show on their own screen during the interview.',
    },
    decide: {
      ja: '選んだ目標の理由、根拠の確認主体、次に聞く問いを本人と整理し、次回の確認点を一緒に決めます。',
      en: 'Helps the worker clarify why a goal matters, who verified the evidence, what to ask next, and what to check at the next review.',
    },
    review: {
      ja: '開始時と振り返り日に、本人が選んだ条件、次の一歩、その負担や続けやすさを本人と確認します。',
      en: 'At the start and at review, asks the worker to explain their chosen conditions and next step and to reflect on workload and feasibility.',
    },
  },
  {
    role: 'manager',
    label: { ja: '直属上司', en: 'Direct supervisor' },
    receive: {
      ja: '上司宛てに許可された項目を読みます。この例の共有プレビューは目標・マイルストーン・振り返り日です。',
      en: 'Reads fields authorized specifically for the supervisor. The example preview covers the goal, milestone and review date.',
    },
    decide: {
      ja: '作業の優先順位、引継ぎ担当、相談窓口を本人とすり合わせ、調整が必要な条件を部署に確認します。',
      en: 'Coordinates work priorities, handover and the point of contact with the worker, then checks conditions with the department.',
    },
    review: {
      ja: '合意した引継ぎや日程が機能したか、未調整の条件が残っているかを確認します。',
      en: 'Checks whether the agreed handover and schedule worked and which conditions still need coordination.',
    },
  },
  {
    role: 'department',
    label: { ja: '部署の権限者', en: 'Authorized department lead' },
    receive: {
      ja: '部署が提示した業務・資源・期限を確認します。本人の情報を受け取るには、宛先と目的に対応した本人の共有同意が必要です。',
      en: 'Checks the department’s proposed work, resources and deadlines. Receiving a worker’s information requires their consent for the recipient and purpose.',
    },
    decide: {
      ja: '提供できる学習時間・教材・レビュー担当を決め、権限者として本人と同じ版を承認するか判断します。このデモでは直属上司の画面から権限者の折衝を実演します。',
      en: 'Decides which time, materials and reviewer the department can provide and whether to approve the same revision as the worker. The demo uses the supervisor view to illustrate authorized department negotiation.',
    },
    review: {
      ja: '約束した週2時間の提供、成果物の試作・レビュー・引継ぎをそれぞれ確認します。繰り返し障壁になった業務配分や担当を見直します。',
      en: 'Reviews delivery of the promised two hours, prototyping, review and handover separately. Revisits workload allocation and ownership when barriers recur.',
    },
  },
  {
    role: 'hr',
    label: { ja: '人事（HR）', en: 'Human resources (HR)' },
    receive: {
      ja: '人事宛てに許可された範囲で、目標・マイルストーン・成果物・資源・振り返り日・支援主体を確認します。',
      en: 'Can receive the goal, milestones, deliverable, resources, review date and follow-up support when authorized specifically for HR.',
    },
    decide: {
      ja: '本人が望むメンターや育成制度の候補を案内します。部署の資源確約と承認は、部署の権限者が行います。',
      en: 'Suggests mentors or development programs suited to the worker’s request. Department commitments and approval remain with the authorized department representative.',
    },
    review: {
      ja: '希望する紹介や制度利用につながったか、フォローアップの日を確保できたかを確認します。',
      en: 'Checks whether the requested introduction or development opportunity was arranged and whether follow-up was scheduled.',
    },
  },
  {
    role: 'internal_ai',
    label: { ja: '社内・部署AI', en: 'Internal / Department AI' },
    receive: {
      ja: '許可済みの目標・マイルストーン・成果物・資源を使い、教材や手順の候補を整理する想定です。',
      en: 'In the simulation, uses permitted goals, milestones, deliverables and resources to organize learning materials or process options.',
    },
    decide: {
      ja: '候補を示します。支援を採用するか、資源を確約するか、計画を承認するかは人が判断します。',
      en: 'Suggests options. People decide which support to adopt, which resources to commit and whether to approve the plan.',
    },
    review: {
      ja: '候補の採用・修正・却下と理由を人が確認します。整理に要した時間は将来の測定項目です。',
      en: 'A person reviews which suggestions were accepted, revised or declined and why. Time spent organizing options belongs to a future evaluation.',
    },
  },
  {
    role: 'personal_ai',
    label: { ja: 'Personal AI', en: 'Personal AI' },
    receive: {
      ja: '同意があり、持ち出せる目標・マイルストーン・成果物・振り返り日・支援主体を使う想定です。このケースの部署資源は持ち出せません。',
      en: 'In the simulation, receives consented, portable goals, milestones, deliverables, review dates and follow-up support. Department resources in this case are non-portable.',
    },
    decide: {
      ja: '本人の質問や学習タスクを整理する候補を示します。どの案を使うかは本人が決めます。',
      en: 'Suggests ways to organize the worker’s questions and learning tasks. The worker chooses which suggestions to use.',
    },
    review: {
      ja: '提案が次の行動に役立ったか、何を採用したかを本人が確認します。',
      en: 'The worker checks which suggestions were adopted and whether any helped them choose a next action.',
    },
  },
];

export function RoleGuide({ lang }: { lang: Language }) {
  const ja = lang === 'ja';
  return (
    <section id="role-guide" className="role-guide surface" aria-labelledby="role-guide-heading">
      <h2 id="role-guide-heading">{ja ? '誰が受け取り、判断し、振り返るか' : 'Who sees what, decides, and reviews progress'}</h2>
      <p>
        {ja
          ? 'この育成面談での「面談者」は産業保健師の閲覧権限を例にしています。マップの職種シナリオと、権限プレビューの閲覧者は別の選択です。'
          : 'The interviewer in this development case uses the occupational health nurse access example. The job scenario on the map and the viewer in Role preview are separate selections.'}
      </p>
      <p className="muted">
        {ja
          ? '共有を受け取るには、現行の合意版、宛先、目的、項目が一致し、本人の有効な同意が必要です。画面の役割切替は架空の権限プレビューです。'
          : 'Receiving a share requires active worker consent that matches the approved revision, recipient, purpose and fields. Switching roles demonstrates fictional access views.'}
      </p>
      <div className="role-guide-grid">
        {roleNotes.map(({ role, label, receive, decide, review }) => (
          <article className="well" key={role} aria-labelledby={`role-guide-${role}`}>
            <h3 id={`role-guide-${role}`}>{label[lang]}</h3>
            <dl>
              <dt>{ja ? '受け取る' : 'Receives'}</dt><dd>{receive[lang]}</dd>
              <dt>{ja ? '判断する' : 'Decides'}</dt><dd>{decide[lang]}</dd>
              <dt>{ja ? '振り返る' : 'Reviews'}</dt><dd>{review[lang]}</dd>
            </dl>
          </article>
        ))}
      </div>
      <section className="well role-guide-review" aria-labelledby="role-guide-review-heading">
        <h3 id="role-guide-review-heading">{ja ? '画面の変化・架空の観測・将来の効果測定' : 'Interface changes, fictional observations and future measurement'}</h3>
        <dl>
          <dt>{ja ? '操作で観察する' : 'Observe in the demo'}</dt>
          <dd>
            {ja
              ? '承認できるか、同じ版か、誰に何が見えるか、撤回や版の更新で出力できるかを前後の画面で確認します。'
              : 'Before/after captures show whether approval is available, which revision is active, what each recipient sees, and whether revocation or a new revision disables export.'}
          </dd>
          <dt>{ja ? '実施状況を振り返る' : 'Review delivery'}</dt>
          <dd>
            {ja
              ? '基準時点の根拠、合意した版と期待する成果物、観測時点・記録主体・根拠を分けます。勤務内の週2時間、3か月の試作、予定レビュー日の実施を、達成・未達・未確認で確認します。記録を見せる範囲は権限に従います。'
              : 'Record the baseline evidence, approved revision and expected deliverable separately from the observation date, recorder and evidence. Check protected time, the three-month prototype and the scheduled review as achieved, not achieved or unconfirmed, within each viewer’s permissions.'}
          </dd>
          <dt>{ja ? '将来に測定する' : 'Measure in a future evaluation'}</dt>
          <dd>
            {ja
              ? '支援の選択理由・種別・時期・利用量、共通の指標と比較条件を事前に定めます。自己選択、部署差、同時介入を考慮します。この単一の架空ケースから支援の因果効果は判断できません。'
              : 'Predefine why support was selected, its type, timing and exposure, shared indicators and comparison conditions. Account for self-selection, differences between departments and other changes. This fictional case cannot establish a causal effect.'}
          </dd>
        </dl>
      </section>
    </section>
  );
}
