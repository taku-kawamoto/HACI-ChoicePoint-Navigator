import { translation } from '../circle/text';
import type { LearningSheetDTO, SheetLine } from './learningSheet';

export function sheetQuantity(value: number, unit: string) {
  if (unit === 'count') return value + (value === 1 ? ' time' : ' times');
  if (unit === 'stage') return 'Stage ' + value;
  if (unit === '段階') return '段階 ' + value;
  return value + (unit === 'min' ? ' ' : '') + unit;
}

export function sheetSections(sheet: LearningSheetDTO): Array<{title:string;lines:string[]}> {
  const t = translation(sheet.lang);
  const rows = (lines: SheetLine[]) => lines.map(line => line.label ? line.label + ' · ' + line.text : line.text);
  const activity = rows(sheet.activity);
  for (const p of sheet.points) {
    const measures = [p.period, t('計画', 'Plan') + ' v' + p.revision, t('目標', 'Target') + ' ' + sheetQuantity(p.target, p.unit)];
    for (const [label, report] of [[t('自分の報告','Own report'),p.own],[t('共有された報告','Shared report'),p.peer]] as const) {
      if (report) measures.push(label + ' · ' + report.state + (report.value === null ? '' : ' ' + sheetQuantity(report.value, p.unit)));
    }
    if (p.delivery) measures.push(p.delivery);
    activity.push(measures.join('  /  '));
  }
  if (sheet.points.length) activity.unshift(t('振り返り日・計画版', 'Review day / plan version'));
  const hr = sheet.role === 'R';
  return [
    {title:t('対象と状態','Scope and status'), lines:[sheet.period, sheet.closure, sheet.created + ' · ' + sheet.version]},
    {title:hr ? t('審査済みの支援方法', 'Reviewed support practices') : t('Golden Circle — 大切にした目的と取り組み', 'Golden Circle — purpose and actions'),lines:rows(sheet.golden)},
    {title:hr ? t('組織で活用する場面', 'When to use these practices') : t('話し合いで確認した条件', 'Agreed and outstanding arrangements'),lines:rows(sheet.negotiations)},
    {title:sheet.chartTitle || t('取り組みと支援の経過', 'Actions and support over time'),lines:activity},
    {title:hr ? t('審査済みの手順','Reviewed procedures') : t('確認した学び・次に活かせること', 'Confirmed learning and next use'),lines:hr ? rows(sheet.learning) : [t('確認・試行・再利用の状態', 'Learning, trial and reuse status'), ...rows(sheet.learning)]},
    {title:t('次の調整で活かしたいこと', 'What to carry forward'),lines:[sheet.nextUse,sheet.footer]},
  ].filter(section=>section.lines.length>0);
}
