import { translation } from '../circle/text';
import type { LearningSheetDTO, SheetLine } from './learningSheet';

export function sheetSections(sheet: LearningSheetDTO): Array<{title:string;lines:string[]}> {
  const t = translation(sheet.lang);
  const rows = (lines: SheetLine[]) => lines.map(line => line.label ? line.label + ' · ' + line.text : line.text);
  const activity = rows(sheet.activity);
  for (const p of sheet.points) {
    const measures = [p.period, t('計画', 'Plan') + ' v' + p.revision, t('目標', 'Target') + ' ' + p.target + ' ' + p.unit];
    for (const [label, report] of [[t('自分の報告','Own report'),p.own],[t('共有された報告','Shared report'),p.peer]] as const) {
      if (report) measures.push(label + ' · ' + report.state + (report.value === null ? '' : ' ' + report.value + ' ' + p.unit));
    }
    if (p.delivery) measures.push(p.delivery);
    activity.push(measures.join('  /  '));
  }
  const hr = sheet.role === 'R';
  return [
    {title:t('対象と状態','Scope and status'), lines:[sheet.period, sheet.closure, sheet.created + ' · ' + sheet.version]},
    {title:hr ? t('組織改善の目的','Organizational learning purpose') : t('目的・方法・行動','Why, how and what'),lines:rows(sheet.golden)},
    {title:hr ? t('制度・運用の確認','Operations review') : t('折衝と条件','Negotiation and terms'),lines:rows(sheet.negotiations)},
    {title:sheet.chartTitle || t('行動と結果','Actions and results'),lines:activity},
    {title:hr ? t('審査済みの手順','Reviewed procedures') : t('確認した学びと手順','Learning and procedures'),lines:rows(sheet.learning)},
    {title:t('次の利用と確認範囲','Next use and scope'),lines:[sheet.nextUse,sheet.footer]},
  ].filter(section=>section.lines.length>0);
}
