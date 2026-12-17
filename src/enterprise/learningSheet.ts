import { sheetQuantity } from './sheetPreview';
import { translation } from '../circle/text';
import { validDate } from '../domain/foothold';
import { hashText } from '../services/evidence';
import type { Language } from '../services/questions';
import {
  access,
  approval,
  context,
  current,
  lastChoice,
  projection,
  ready,
  sampleOffers,
  visibleCases,
  type Account,
  type Case,
  type Side,
} from './case';
import {
  organizationRelease,
  teachingD4Release,
  type D4Release,
  barrierText,
  learningFor,
  learningPhrases,
  pilotLearningWording,
  procedureName,
  procedureScope,
  responseText,
  stageText,
  type AssetsState,
} from './assets';
import { agendaLabels, authority, choices, fieldOptions, intent } from './choices';
import {
  adjustments,
  dayLabel,
  dayNumber,
  decisions,
  deliveries,
  goalLabel,
  statusLabel,
  type GoalKey,
  type Timeline,
} from './cycles';
import { requestName, scenario, templates } from './scenarios';
import { trendPeriods, type Metric, type Period } from './trend';
import { r3Activity, r3Periods } from './r3';

type CirclePart = 'employee' | 'workplace' | 'shared-proposed' | 'shared-confirmed' | 'how' | 'what';

export interface SheetLine {
  circlePart?: CirclePart;
  label: string;
  text: string;
}
export interface SheetPoint {
  period: string;
  revision: number;
  target: number;
  unit: string;
  own: { value: number | null; state: string } | null;
  peer: { value: number | null; state: string } | null;
  delivery: string | null;
}
// This is the complete renderer contract. There are no Case objects, internal keys,
// free-text reflections, sharing records or audit events in the PDF payload.
export interface LearningSheetDTO {
  role: Side | 'R';
  lang: Language;
  title: string;
  period: string;
  created: string;
  version: string;
  closure: string;
  golden: SheetLine[];
  negotiations: SheetLine[];
  activity: SheetLine[];
  learning: SheetLine[];
  points: SheetPoint[];
  chartTitle: string;
  footer: string;
  nextUse: string;
}
export interface LearningSheetInput {
  role: Account;
  lang: Language;
  s?: Case;
  timeline?: Timeline;
  assets?: AssetsState;
  now?: string;
  day?: string;
  d4Available?: boolean;
  d4Release?: D4Release;
  consultationExit?: 'deferred' | 'declined';
  demonstrationEnded?: boolean;
  r3Review?: { period: number; withdrawn: boolean };
}
export interface LearningSheetProjection {
  sheet: LearningSheetDTO;
  scopeKey: string;
}

function blank(role: LearningSheetDTO['role'], lang: Language, created: string): LearningSheetDTO {
  const t = translation(lang);
  const title =
    role === 'W'
      ? t('私の働き方と学びの記録', 'My work and learning record')
      : role === 'O'
        ? t('職場の支援と学びの記録', 'Workplace support and learning record')
        : t('組織の学びと職場改善サマリー', 'Organizational learning and improvement summary');
  return {
    role,
    lang,
    title,
    period: '',
    created,
    version: '2.4',
    closure: '',
    golden: [],
    negotiations: [],
    activity: [],
    learning: [],
    points: [],
    chartTitle: '',
    footer: t('架空の調整記録です。学習・振り返りのための資料であり、個人査定、診断、介入効果の証明には使用しません。', 'Fictional adjustment record for reflection and learning, not performance appraisal, diagnosis or proof of intervention effectiveness.'),
    nextUse: t(
      '次回の相談で、続ける条件と未確認の点を見直す。',
      'At the next review, revisit the conditions and outstanding questions.',
    ),
  };
}
const line = (label: string, text: string): SheetLine => ({ label, text });
const circleLine = (circlePart: CirclePart, label: string, text: string): SheetLine => ({circlePart, label, text});
const scoped = (sheet: LearningSheetDTO, scope: unknown): LearningSheetProjection => ({
  sheet,
  scopeKey: hashText(JSON.stringify([scope, sheet])),
});

export { teachingD4Release, type D4Release } from './assets';
function organizationSheet(lang: Language, created: string, release: D4Release) {
  const t = translation(lang),
    sheet = blank('R', lang, created);
  const { allowedProcedure, metrics } = organizationRelease(lang, release);
  if (!allowedProcedure && !metrics.length) return null;
  sheet.period = metrics[0]?.period ?? t('審査した手順版の範囲', 'Reviewed procedure version');
  sheet.closure = t('審査済みの組織学習例', 'Reviewed organizational example');
  if (allowedProcedure)
    sheet.golden = [
      line(t('審査済み手順', 'Reviewed procedure'), t(...procedureName)),
      line(t('適用場面', 'When to use'), t(...procedureScope)),
    ];
  if (metrics.length) {
    sheet.negotiations = [
      line(t('対象', 'Scope'), t('独立した架空の全社運用例。', 'Independent synthetic company cohort.')),
      line(t('定義', 'Definition'), metrics[0].definition),
      line(
        t('集計の制限', 'Suppression'),
        t('個人の推測につながる少人数の集計などは表示しません。', 'Small or inferable groups are withheld to reduce the risk of identifying individuals.'),
      ),
    ];
    sheet.activity = metrics
      .filter((row) => row.result)
      .slice(0, 3)
      .map((row) => {
        const { value, numerator, denominator, missing } = row.result!;
        return line(
          row.name,
          value +
            row.unit +
            ' · ' +
            (numerator === null ? 'N=' + denominator : numerator + '/' + denominator) +
            ' · ' +
            t('未確認 ', 'missing ') +
            missing,
        );
      });
    const transfer = metrics.find((row) => row.id === 'M-ASSET')!;
    if (transfer.result)
      sheet.learning = [
        line(
          transfer.name,
          transfer.result.numerator +
            '/' +
            transfer.result.denominator +
            ' · ' +
            t('未確認 ', 'missing ') +
            transfer.result.missing,
        ),
        line(t('定義', 'Definition'), transfer.definition),
      ];
  }
  sheet.nextUse = t(
    '制度・資源配分の見直し時に、手順の適用機会を確認。',
    'When reviewing policy and resources, identify opportunities to apply the procedure.',
  );
  return scoped(sheet, ['reviewed-d4', allowedProcedure, metrics[0]?.definitionVersion]);
}

function addSeries(sheet: LearningSheetDTO, periods: Period[], role: Side, template: string) {
  const t = translation(sheet.lang);
  const key: GoalKey = role === 'W' ? 'trial' : 'slot';
  const metric = (v: Metric | null) => (v ? { value: v.actual, state: t(...statusLabel[v.state]) } : null);
  sheet.chartTitle = goalLabel(template, key, sheet.lang);
  for (const p of periods) {
    const g = p.goals[key];
    if (!g) continue;
    sheet.points.push({
      period: dayLabel(p.day),
      revision: p.revision,
      target: g.target,
      unit: g.unit === 'count' ? t('回', 'count') : g.unit === 'minutes' ? t('分', 'min') : t('段階', 'stage'),
      own: metric(g[role]),
      peer: metric(g[role === 'W' ? 'O' : 'W']),
      delivery: role === 'O' && g.delivery ? t(...deliveries[g.delivery]) : null,
    });
  }
  if (periods.length) sheet.period = periods[0].start + ' – ' + periods[periods.length - 1].end;
  if (!sheet.points.some((p) => p.own || p.peer || p.delivery)) {
    sheet.activity.push(
      line(t('観測', 'Observations'), t('掲載できる観測記録なし。', 'No report available for this sheet.')),
    );
  }
  const differences = periods.filter((p) => (p.goals[key]?.gap ?? 0) > 0);
  const currentRevision = periods.at(-1)?.revision;
  const different = differences.find((p) => p.revision === currentRevision) ?? differences.at(-1);
  if (different) {
    const g = different.goals[key]!;
    sheet.activity.push(
      line(
        t('双方の報告の違い', 'Differences between reports'),
        dayLabel(different.day) +
          ' · ' +
          t('本人 ', 'Employee ') +
          g.W!.actual +
          ' / ' +
          t('職場 ', 'workplace ') +
          g.O!.actual,
      ),
    );
  }
  const changed = sheet.points.find(
    (p, i, all) => i > 0 && (p.target !== all[i - 1].target || p.unit !== all[i - 1].unit),
  );
  if (changed)
    sheet.activity.push(
      line(t('次回に向けた目標の変更', 'Target revised for the next period'), changed.period + ' · ' + sheetQuantity(changed.target, changed.unit)),
    );
}

function r3Sheet(input: LearningSheetInput, role: Side, created: string) {
  const r = input.r3Review!;
  if (input.s || input.timeline || input.assets) return null;
  const periods = r3Periods(role, r.period, r.withdrawn);
  if (!periods.length) return null;
  const sheet = blank(role, input.lang, created),
    t = translation(input.lang);
  sheet.closure = t('R3の観測時点で振り返り', 'Review as of the selected R3 date');
  sheet.golden = [
    circleLine('what', t('具体的な行動（WHAT）', 'Actions (WHAT)'), t('勤務内研修の目標と記録を確認。', 'Review the goals and reports for on-duty training.')),
    line(
      'WHY / HOW',
      t('目的・方法の原文は観測資料の対象外。', 'Aim and method statements are outside this observation record.'),
    ),
  ];
  sheet.negotiations = [
    line(
      t('承認済みの周期計画', 'Approved period plans'),
      t('各周期の掲載版と目標を図に表示。', 'The chart identifies each approved period version and target.'),
    ),
  ];
  addSeries(sheet, periods, role, 'UC-013');
  const last = periods[periods.length - 1];
  if (role === 'W') {
    const actual = r3Activity(last, role, input.lang).choices[0];
    if (actual) sheet.activity.push(line(t('当期の選択', 'Period decision'), t(...decisions[actual.decision])));
  }
  sheet.learning = [
    line(
      t('対象範囲', 'Scope'),
      t(
        'このR3観測資料には学習資産を収録していません。',
        'This R3 observation extract contains no learning-asset material.',
      ),
    ),
  ];
  return scoped(sheet, ['r3', role, r.period, r.withdrawn]);
}

// Never use an arbitrary context, personal note or quoted transcript as a public
// functional label. Structured selections and an exact match to reviewed demo
// wording survive. Other authors' wording stays in their existing access scope.
function approvedAim(s: Case, role: Side, lang: Language) {
  const t = translation(lang);
  const own = context(s, role);
  if (own?.status !== 'confirmed') return null;
  if (own.source === 'selection' && own.confirmedBy === role) {
    const opts = fieldOptions({ ...s, lang }, role, 'desired');
    const labels = (own.picks?.desired ?? []).flatMap((id) =>
      opts.filter((opt) => opt.id === id && opt.available).map((opt) => opt.label),
    );
    if (labels.length) return labels.join(' / ');
  }
  const p = scenario(s.template, s.lang),
    standard = role === 'W' ? p.worker : p.org;
  return own.desired === standard
    ? scenario(s.template, lang)[role === 'W' ? 'worker' : 'org']
    : t(
        '本人が目的を確認。本文は権限内の記録で確認。',
        'Author reviewed the aim. See the authorized record for wording.',
      );
}

function addNegotiation(sheet: LearningSheetDTO, s: Case, role: Side) {
  const t = translation(sheet.lang),
    p = scenario(s.template, s.lang),
    snap = current(s),
    own = approvedAim(s, role, sheet.lang);
  const localized = { ...s, lang: sheet.lang },
    shown = scenario(s.template, sheet.lang);
  const allowed = projection(localized, 'O', 'meeting');
  const choice = lastChoice(s);
  if (role === 'W') {
    sheet.golden.push(circleLine('employee', t('本人の目的（WHY）', 'Employee purpose (WHY)'), own ?? t('目的は未確認。', 'Aim unconfirmed.')));
    if (snap)
      sheet.golden.push(
        circleLine(
          'workplace', t('職場の目的（WHY）', 'Workplace purpose (WHY)'),
          snap.organization === p.org ? shown.org : t('職場が調整目的を提示。', 'Workplace submitted its aim.'),
        ),
      );
  } else {
    sheet.golden.push(circleLine('workplace', t('職場の目的（WHY）', 'Workplace purpose (WHY)'), own ?? t('目的は未確認。', 'Aim unconfirmed.')));
    if (allowed.aim) sheet.golden.push(circleLine('employee', t('本人の目的（WHY）', 'Employee purpose (WHY)'), allowed.aim));
  }
  if (snap) {
    const signed = (['W', 'O'] as const).every((side) =>
      s.signoffs.some((v) => v.revision === snap.revision && v.role === side),
    );
    sheet.golden.push(
      circleLine(
        signed ? 'shared-confirmed' : 'shared-proposed',
        signed ? t('確認済み共通目的', 'Confirmed shared purpose') : t('共通目的の案', 'Proposed shared purpose'),
        snap.shared === p.shared
          ? shown.shared
          : t('共通目的の文面は調整記録で確認。', 'Consult the case record for the shared wording.'),
      ),
    );
  }
  if (allowed.method) sheet.golden.push(circleLine('how', t('取り組む方法（HOW）', 'Approach (HOW)'), allowed.method));
  else if (role === 'W' && own) sheet.golden.push(circleLine('how', t('取り組む方法（HOW）', 'Approach (HOW)'), t('方法は未確認。', 'Method unconfirmed.')));
  if (role === 'W' && choice) sheet.golden.push(circleLine('what', t('具体的な行動（WHAT）', 'Actions (WHAT)'), t(...choices[choice.kind])));
  else if (role === 'O' && allowed.request) sheet.golden.push(circleLine('what', t('具体的な行動（WHAT）', 'Actions (WHAT)'), allowed.request));
  if (!snap) {
    sheet.negotiations.push(
      line(t('折衝', 'Negotiation'), t('現行の共有案は未確定。', 'No current shared proposal.')),
    );
    return;
  }
  const offer = snap.offers[0];
  const earlier = s.snapshots.find(
    (v) => v.id === snap.previous && v.grantId === snap.grantId && v.caseId === s.id,
  );
  const previous = earlier?.offers.find((v) => v.id === offer?.id);
  if (offer) {
    const sample = sampleOffers(s, true).find((o) => o.id === offer.id);
    const displayed = sampleOffers(localized, true).find((o) => o.id === offer.id);
    const before = previous ? t(...intent[previous.intent]) + ' → ' : '';
    sheet.negotiations.push(
      line(requestName(s.template, offer.id, sheet.lang), before + t(...intent[offer.intent])),
    );
    const terms = [
      offer.action === sample?.action ? displayed?.action : '',
      offer.resource === sample?.resource ? displayed?.resource : '',
    ].filter(Boolean);
    if (offer.action.trim() || offer.resource.trim())
      sheet.negotiations.push(
        line(
          t('提供条件', 'Terms'),
          terms.join(' · ') || t('条件の文面は調整記録で確認。', 'See the adjustment record for agreed terms.'),
        ),
      );
    const owner =
      offer.owner === sample?.owner && displayed
        ? displayed.owner
        : offer.owner
          ? t('担当を記録', 'Owner recorded')
          : t('担当未定', 'Owner open');
    sheet.negotiations.push(
      line(
        t('担当・決裁', 'Owner / authority'),
        owner +
          ' · ' +
          (offer.authority === 'external' && s.authority.includes(snap.revision)
            ? t('外部決裁済み', 'Separately authorized')
            : t(...authority[offer.authority])),
      ),
    );
  }
  const m = snap.meeting;
  const states = {
    held: t('面談実施', 'Meeting held'),
    not_held: t('文面で確認', 'Written review'),
    deferred: t('面談保留', 'Meeting deferred'),
    other: t('別の相談先', 'Another contact'),
  };
  if (m) {
    const change =
      m.change === translation(s.lang)('初回の代替担当と確認日を明記', 'Name the backup and first review date')
        ? t('初回の代替担当と確認日を明記', 'Name the backup and first review date')
        : m.change.trim()
          ? t('変更内容を記録', 'Change documented')
          : '';
    sheet.negotiations.push(line(t('協議', 'Discussion'), [states[m.state], change].filter(Boolean).join(' · ')));
  }
  const unresolved =
    m && (Object.keys(m.results) as (keyof typeof agendaLabels)[]).find((k) => m.results[k] !== 'resolved');
  const agreed = approval(s)?.status === 'approved';
  const gaps = snap.offers.some(
    (o) => o.intent !== 'yes' || !o.resource.trim() || !o.owner.trim() || o.authority === 'pending',
  );
  sheet.negotiations.push(
    line(
      t('合意', 'Agreement') + ' · v' + snap.revision,
      unresolved
        ? t(...agendaLabels[unresolved]) + ' · ' + t('未解決', 'open')
        : agreed
          ? t('双方が承認した計画版', 'Plan version approved by both parties')
          : gaps
            ? t('提供条件または担当・権限の確認待ち', 'Provision, owner or authority awaiting review')
            : t('双方の承認は未確認', 'Joint approval unconfirmed'),
    ),
  );
}

function addLearning(
  sheet: LearningSheetDTO,
  s: Case,
  role: Side,
  a: AssetsState | undefined,
  timeline: Timeline | undefined,
) {
  const t = translation(sheet.lang),
    c = a && a.caseId === s.id ? a : undefined,
    own = c && learningFor(c, role).at(-1);
  const author = role === 'W' ? t('本人の学び', 'Employee learning') : t('担当者の学び', 'Coordinator learning');
  if (!own) sheet.learning.push(line(t('まだ確認できていないこと', 'What remains unconfirmed'),
    role === 'W' ? t('本人の学びはまだ確認していません。', 'Employee learning has not been confirmed.')
      : t('担当者の学びはまだ確認していません。', 'Coordinator learning has not been confirmed.')));
  else {
    const canonical = s.template === 'UC-013' ? pilotLearningWording(own) : undefined;
    const chosen =
      own.sheetPhrase && Object.hasOwn(learningPhrases[role], own.sheetPhrase)
        ? learningPhrases[role][own.sheetPhrase]
        : undefined;
    const wording =
      own.state === 'candidate'
        ? ''
        : chosen
          ? t(...chosen)
          : canonical
            ? t(...canonical)
            : t(
                '確認した自由記述は権限内の記録で参照。',
                'See the authorized record for the reviewed private wording.',
              );
    const state = own.state === 'confirmed'
      ? role === 'W' ? t('本人が確認した学び', 'Learning you confirmed') : t('担当者が確認した学び', 'Learning confirmed by the coordinator')
      : t(...stageText[own.state]);
    sheet.learning.push(line(author, [state, wording].filter(Boolean).join(' · ')));
    const sources = (timeline?.cycles ?? []).filter(
      (cycle) =>
        own.sources.some((ref) => cycle.goals.some((g) => g.observations[role].at(-1)?.id === ref)) &&
        sheet.points.some(
          (point) => point.period === dayLabel(dayNumber(cycle.end)) && point.revision === cycle.revision,
        ),
    );
    const basis = sources.length
      ? sources.map((p) => dayLabel(dayNumber(p.end))).join(' / ') + ' · ' + t('自分の報告', 'own report')
      : own.sources.includes('author_entry')
        ? t('作成者自身の記録', 'Author entry')
        : t('出典に対応する観測は未確認', 'Observation link unconfirmed');
    sheet.learning.push(line(t('学びにつながった記録', 'Records supporting this learning'), basis));
  }
  if (role === 'O' && c) {
    const proc = c.procedure.filter((p) => p.owner === 'O' && p.classification === 'D3').at(-1);
    if (proc) {
      const reuse = proc.reuse?.applied === true && proc.reuse.caseId.trim() && proc.reuse.caseId !== s.id;
      const status =
        proc.state === 'reuse_verified' && !reuse
          ? t('別ケースへの適用は未確認', 'Transfer unconfirmed')
          : t(...stageText[proc.state]);
      sheet.learning.push(line(t('部署手順', 'Department procedure'), t(...procedureName) + ' · ' + status));
      if (proc.state !== 'reuse_verified')
        sheet.learning.push(
          line(t('再利用', 'Transfer'), t('別ケースでの適用は未確認。', 'Use in another case unconfirmed.')),
        );
      sheet.learning.push(
        line(
          t('人事への公開', 'Release to HR'),
          t('組織学習に利用するには別途審査・許可が必要です。', 'Separate review and permission are required before organizational use.'),
        ),
      );
      sheet.nextUse = t(...procedureScope);
    }
    const barrier = c.barriers.at(-1);
    if (barrier?.owner === 'O')
      sheet.learning.push(
        line(
          t('障壁と対応', 'Barrier / response'),
          barrier.reasons.map((k) => t(...barrierText[k])).join(' / ') +
            ' → ' +
            t(...responseText[barrier.response]),
        ),
      );
  }
}

export function projectLearningSheet(input: LearningSheetInput): LearningSheetProjection | null {
  const { role, lang } = input;
  const created = (input.now ?? new Date().toISOString()).slice(0, 10);
  if (!validDate(created)) return null;
  if (role === 'R')
    return input.r3Review || input.d4Available === false
      ? null
      : organizationSheet(lang, created, input.d4Release ?? teachingD4Release);
  if (role !== 'W' && role !== 'O') return null;
  if (input.r3Review) return r3Sheet(input, role, created);
  if (!input.s || !templates.includes(input.s.template)) return null;
  const s = { ...input.s, day: input.day ?? input.s.day };
  if (!validDate(s.day) || !visibleCases([s], role).length) return null;
  const sheet = blank(role, lang, created),
    t = translation(lang);
  sheet.period = s.day;
  const c = lastChoice(s),
    snap = current(s),
    privatePlan = role === 'W' && c?.kind === 'private';
  const revision = privatePlan ? -c.rev : snap?.revision;
  const time = input.timeline;
  const timeline =
    time &&
    ready(s, role) &&
    time.caseId === s.id &&
    time.template === s.template &&
    time.planRevision === revision &&
    time.privateOnly === privatePlan
      ? time
      : undefined;
  addNegotiation(sheet, s, role);
  const periods = timeline ? trendPeriods(timeline, role) : [];
  addSeries(sheet, periods, role, s.template);
  addLearning(sheet, s, role, ready(s, role) ? input.assets : undefined, timeline);
  const last = periods.at(-1);
  // The worker's free-text review rationale and corrections stay in the authorized
  // record. Only the selected decision/adjustment can reach the sheet.
  const decision = role === 'W' && last ? timeline?.cycles[last.number - 1].decisions.at(-1)?.decision : undefined;
  if (decision) sheet.activity.push(line(t('次の選択', 'Review choice'), t(...decisions[decision])));
  if (last?.adjustment) sheet.activity.push(line(t('調整条件', 'Adjustment'), t(...adjustments[last.adjustment])));
  sheet.closure =
    decision === 'close'
      ? t('フォロー終了', 'Follow-up closed')
      : decision === 'hold'
        ? t('フォローを保留', 'Follow-up deferred')
        : role === 'W' && c && !['request', 'alternative'].includes(c.kind)
          ? t(...choices[c.kind])
          : role === 'W' && !c && input.consultationExit === 'declined'
            ? t('今回は辞退', 'Declined this time')
            : role === 'W' && !c && input.consultationExit === 'deferred'
              ? t('今回は保留', 'Deferred this time')
              : !c && role === 'W'
                ? t('選択は未実施', 'No decision recorded')
                : t('現時点の振り返り', 'Review at this point');
  if (input.demonstrationEnded) sheet.closure = t('架空デモ終了', 'Fictional demo ended') + ' · ' + sheet.closure;
  const own = context(s, role);
  // Authorization keys are kept outside the renderer DTO. Binding revisions,
  // the active grant and visible records prevents reuse of a stale preview.
  const scope = [
    role,
    s.id,
    s.day,
    own?.revision,
    role === 'W' ? c?.rev : null,
    access(s, 'O', 'meeting')?.id,
    snap?.revision,
    snap?.hash,
    timeline?.cycles.map((cycle) => [
      cycle.revision,
      cycle.contextRevision,
      ...cycle.goals.flatMap((g) => g.observations[role].slice(-1).map((v) => v.id)),
    ]),
    timeline?.grants
      .filter((g) => g.recipient === role && g.caseId === s.id && g.purpose === 'condition_review')
      .map((g) => [g.id, g.revision, g.allow, g.recordedAt]),
    ready(s, role) && input.assets?.caseId === s.id ? learningFor(input.assets, role).at(-1)?.version : null,
  ];
  return scoped(sheet, scope);
}
