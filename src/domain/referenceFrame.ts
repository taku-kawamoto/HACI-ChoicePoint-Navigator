import type { Axis, AxisItem, ReferenceFrame, Stage, ValueKind } from './types';

export const axes = ['X', 'Y', 'Z'] as const;

export const stageValueKind: Readonly<Record<Stage, ValueKind>> = {
  before: 'observed',
  'choice-point': 'conditional',
  'personal-after': 'planned',
  'organizational-after': 'planned',
  foothold: 'conditional',
  'negotiated-after': 'planned',
  'observed-after': 'observed',
  beyond: 'conditional',
};

const demoAnchors: Readonly<Record<Axis, { en: readonly string[]; ja: readonly string[] }>> = {
  X: {
    en: ['Confirmed unstarted', 'Can explain', 'Practiced with support', 'Worked independently', 'Reapplied documented knowledge in a different context'],
    ja: ['未着手を確認', '説明できる', '支援を得て実践', '自律して実践・成果化', '成果を体系化し別の文脈で再利用'],
  },
  Y: {
    en: ['Mismatch confirmed', 'Major adjustment needed', 'Partially aligned', 'Mostly aligned', 'Alignment confirmed by the person'],
    ja: ['不整合を確認', '大きな調整が必要', '一部整合', 'おおむね整合', '本人が条件の整合を確認'],
  },
  Z: {
    en: ['No access confirmed', 'Opportunity found', 'Consultation or initial check', 'Access conditions and resources confirmed', 'Participating in the selected role'],
    ja: ['接続なしを確認', '機会を発見', '関係者と相談・条件確認', '参画条件・提供資源を確認', '希望する役割に参画'],
  },
};

const item = (axis: Axis, itemId: string, label: string, labelJa: string): AxisItem => ({
  itemId, label, labelJa, weight: 1, anchors: demoAnchors[axis].en, anchorsJa: demoAnchors[axis].ja,
});

// This synthetic common frame is fixed and independent of goal priority and role-specific demands.
export const referenceFrame: ReferenceFrame = {
  id: 'HACI-DEMO-COMMON',
  version: '0.3.0',
  rubricVersion: 'DEMO-ORDINAL-1',
  formulaVersion: 'DEMO-M1-M2-1',
  goalBasis: 'DEMO-SHARED-DEVELOPMENT',
  asOf: '2026-12-15',
  axes: {
    X: [
      item('X', 'X-META-01', 'Turn learning into a usable output', '学習の成果化'),
      item('X', 'X-META-02', 'Apply learning to work', '実務への適用'),
      item('X', 'X-META-03', 'Document and reuse results', '成果の体系化と再利用'),
      item('X', 'X-META-04', 'Frame problems across contexts', '文脈をまたいだ課題整理'),
    ],
    Y: [
      item('Y', 'Y-COND-01', 'Alignment with schedule preferences', '時間・勤務条件との整合'),
      item('Y', 'Y-COND-02', 'Alignment with autonomy preferences', '裁量・進め方との整合'),
      item('Y', 'Y-COND-03', 'Alignment with support preferences', '学習・支援条件との整合'),
    ],
    Z: [
      item('Z', 'Z-OPP-01', 'Access to learning resources', '学習資源への接続'),
      item('Z', 'Z-OPP-02', 'Access to practice opportunities', '実務機会への接続'),
      item('Z', 'Z-OPP-03', 'Access to the selected role', '希望する役割への接続'),
    ],
  },
};
