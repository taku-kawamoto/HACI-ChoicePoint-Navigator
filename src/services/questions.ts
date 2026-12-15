export type Localized = { ja: string; en: string };
export type Language = keyof Localized;
export type ScenarioRole = 'nurse' | 'hrbp' | 'development';
const words = (ja: string, en: string): Localized => ({ ja, en });

export const goalCatalog = {
  learning: [words('学習資産', 'Learning assets'), words('どの知識や手順を、次の仕事でも使える形に残したいですか？', 'Which knowledge or process would you like to turn into an asset you can reuse?')],
  wellbeing: [words('ウェルビーイング', 'Wellbeing'), words('継続して取り組むために、どんな働き方の条件が必要ですか？', 'Which working conditions would let you sustain this effort?')],
  expertise: [words('専門性', 'Expertise'), words('どの専門スキルを次の業務で試したいですか？', 'Which specialist skill would you like to try in your next assignment?')],
  mobility: [words('キャリア選択肢', 'Career options'), words('今の仕事から接続したい役割や社内機会はありますか？', 'Which role or internal opportunity would you like to explore?')],
  ai: [words('AI協働', 'AI collaboration'), words('情報探索・整理のどこでAIを使いたいですか？使わない選択もできます。', 'Would you use AI for exploration, organization, or neither?')],
  impact: [words('人への価値提供', 'Value to others'), words('誰のどんな課題に貢献したいですか？', 'Whose problem would you like to help address?')],
  influence: [words('社内の役割・影響力', 'Internal influence'), words('どの意思決定に関わりたいですか？', 'Which decisions would you like to participate in?')],
  business: [words('事業開発', 'Business development'), words('部署のどの課題を小さく試せますか？', 'Which department problem could you explore on a small scale?')],
  flexibility: [words('働き方の柔軟性', 'Work flexibility'), words('確保したい時間帯や、調整できる条件は何ですか？', 'Which working hours must you protect, and where can you be flexible?')],
  income: [words('収入', 'Income'), words('今後の選択で、収入の安定性と成長機会をどう考えますか？', 'How do income stability and learning opportunities factor into your choice?')],
} satisfies Record<string, [Localized, Localized]>;

export type GoalId = keyof typeof goalCatalog;
export type Goal = { id: GoalId | 'custom'; label: Localized; selected: boolean };
export const defaultGoals: Goal[] = (Object.keys(goalCatalog) as GoalId[]).map((id, index) =>
  ({ id, label: goalCatalog[id][0], selected: index < 3 }));

export const roleLabels: Record<ScenarioRole, Localized> = {
  nurse: words('産業保健師', 'Occupational health nurse'),
  hrbp: words('HRBP', 'HR business partner'),
  development: words('組織開発', 'Organization development'),
};

const reflectionPrompts = [
  words('最近の経験から、具体的な行動や成果物を一つ挙げられますか？', 'Can you name a specific action or artifact from your recent work?'),
  words('部署が提供できそうな時間・教材・機会は何ですか？', 'What time, learning materials or opportunities could the department provide?'),
  words('本人の希望と部署の業務課題が重なるのはどこですか？', 'Where do your goals and the department\'s needs overlap?'),
  words('何を、いつ、誰と振り返ると次に進めそうですか？', 'What would you review, when, and with whom before deciding the next step?'),
];

export type Question = { id: string; goalId: string; prompt: Localized; reason: Localized };

export function buildQuestionSet(goals: readonly Goal[], role: ScenarioRole): Question[] {
  const selected = goals.filter(item => item.selected);
  const primary = selected.slice(0, 4);
  if (primary.length === 0) primary.push(defaultGoals[0]);
  const context = roleLabels[role];
  const result = primary.map(goal => ({
    id: `priority-${goal.id}`, goalId: goal.id,
    prompt: goal.id === 'custom'
      ? words(`「${goal.label.ja}」について、小さく試せることは何ですか？`, `What small action could you try for “${goal.label.en}”?`)
      : goalCatalog[goal.id][1],
    reason: words(`${context.ja}シナリオで、本人が選んだ「${goal.label.ja}」を具体化するため。`,
      `To make your “${goal.label.en}” goal concrete in the ${context.en} scenario.`),
  }));
  return result.concat(reflectionPrompts.map((prompt, index) => ({
    id: `reflection-${index}`, goalId: primary[index % primary.length].id,
    prompt, reason: words(`${context.ja}の次の行動・提供条件・確認根拠を整理するため。`,
      `To identify evidence, resources and a next action in the ${context.en} scenario.`),
  })));
}
