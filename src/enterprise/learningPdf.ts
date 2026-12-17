import { PDFDocument, rgb, type RGB } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import compactFont from './fonts/HACILearningSans-Regular.ttf?inline';
import alphabet from './fonts/learning-alphabet.txt?raw';
import type { LearningSheetDTO } from './learningSheet';
import { sheetQuantity } from './sheetPreview';

type SheetLine = LearningSheetDTO['learning'][number];
const paper = { width: 960, height: 540 };
const ink = rgb(.10, .15, .20);
const muted = rgb(.25, .31, .36);
const rule = rgb(.81, .84, .86);
const pale = rgb(.962, .970, .973);

export function learningPdfFilename(sheet: LearningSheetDTO) {
  const role = { W: 'worker', O: 'workplace', R: 'hr-organization' }[sheet.role];
  // Only application-defined identifiers enter a filename.
  return 'Weave-Circle-' + role + '-learning-v2.4-' + sheet.lang + '.pdf';
}

// The renderer sees publishable fields only. It never looks up a case, consent, or private note.
export async function renderLearningArtifact(sheet: LearningSheetDTO): Promise<{
  bytes: Uint8Array<ArrayBuffer>;
  previewSvg: string;
}> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const coverage = new Set(alphabet);
  const full = [...JSON.stringify(sheet)].some(character => !coverage.has(character));
  const fontData = full ? (await import('./fonts/BIZUDPGothic-Regular.ttf?inline')).default : compactFont;
  // The fontkit runtime subset drops visible outlines for some Japanese TrueType glyphs.
  // Both fonts here have complete, preverified outlines and their own Unicode mappings.
  const font = await doc.embedFont(fontData, { subset: false, features: {liga: false, clig: false, dlig: false} });
  const supported = new Set(font.getCharacterSet());
  const page = doc.addPage([paper.width, paper.height]);
  const t = (ja: string, en: string) => sheet.lang === 'ja' ? ja : en;
  const roleName = { W: t('本人', 'Worker'), O: t('職場', 'Workplace'), R: t('人事', 'HR') }[sheet.role];
  const accent = sheet.role === 'W' ? rgb(.29, .17, .53) : sheet.role === 'O' ? rgb(.00, .34, .30) : rgb(.09, .30, .49);
  const seeRecord = t('詳細は権限内の記録を確認', 'See the authorized record for details');
  // The PDF and its static browser preview consume the very same layout operations.
  // Only application-owned inline font data is admitted to the SVG stylesheet.
  if (!/^data:[\w.+/-]+;base64,[A-Za-z0-9+/=]+$/.test(fontData)) throw new Error('Expected local font data.');
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540" role="img">`,
    `<title>${escapeXml(sheet.title)}</title><style>@font-face{font-family:HACISheet;src:url(${fontData}) format("truetype")}text{font-family:HACISheet,sans-serif;font-kerning:none;font-variant-ligatures:none}</style>`,
    '<rect width="960" height="540" fill="white"/>'];
  function escapeXml(value: string) {
    return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function svgColor(value: RGB) {
    return 'rgb(' + [value.red, value.green, value.blue].map(v => Math.round(v * 255)).join(',') + ')';
  }
  const measureCache = new Map<string, number>();
  const measure = (value: string, size: number) => {
    let em = measureCache.get(value);
    if (em === undefined) {
      em = font.widthOfTextAtSize(value, 1);
      measureCache.set(value, em);
    }
    return em * size;
  };
  const text = (value: string, x: number, y: number, size = 10.5, color = ink) => {
    page.drawText(value, { x, y: paper.height - y - size, size, font, color });
    if (value) svg.push(`<text x="${x}" y="${y + size}" font-size="${size}" fill="${svgColor(color)}" xml:space="preserve" textLength="${measure(value, size)}" lengthAdjust="spacingAndGlyphs">${escapeXml(value)}</text>`);
  };
  const line = (x: number, y: number, width: number, color = rule, thickness = .65) => {
    page.drawLine({ start: { x, y: paper.height - y }, end: { x: x + width, y: paper.height - y }, color, thickness });
    svg.push(`<line x1="${x}" y1="${y}" x2="${x+width}" y2="${y}" stroke="${svgColor(color)}" stroke-width="${thickness}"/>`);
  };
  const rect = (x: number, y: number, width: number, height: number, color = pale) => {
    page.drawRectangle({ x, y: paper.height - y - height, width, height, color });
    svg.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${svgColor(color)}"/>`);
  };
  const circle = (x: number, y: number, radius: number, color: RGB) => {
    page.drawCircle({x, y:paper.height-y, size:radius, color});
    svg.push(`<circle cx="${x}" cy="${y}" r="${radius}" fill="${svgColor(color)}"/>`);
  };

  function wrap(value: string, width: number, size: number, limit: number): string[] {
    const reference = measure(seeRecord, size) <= width ? seeRecord : t('詳細参照', 'Details');
    const normalized = value.normalize('NFC').replace(/\s+/gu, ' ').trim();
    if (!normalized) return [];
    if (normalized.length > 1600 || [...normalized].some(c => !supported.has(c.codePointAt(0)!))) return [reference];
    const rows: string[] = [];
    let row = '';
    // Keep Latin words together; Japanese can wrap between characters.
    for (const token of normalized.match(/[a-zA-Z0-9_’'-]+|./gu) ?? []) {
      if (measure(token, size) > width) return [reference];
      if (row && measure(row + token, size) > width) {
        rows.push(row.trimEnd());
        if (rows.length >= limit) return [reference];
        row = token.trimStart();
      } else row += token;
    }
    if (row) rows.push(row.trimEnd());
    return rows;
  }
  function copy(value: string, x: number, y: number, width: number, size: number, lines: number, color = ink) {
    const rows = wrap(value, width, size, lines);
    rows.forEach((row, index) => text(row, x, y + index * (size + 3), size, color));
    return rows.length * (size + 3);
  }
  function heading(value: string, x: number, y: number, width: number) {
    rect(x, y, 3, 17, accent);
    text(value, x + 10, y, 13, accent);
    line(x, y + 23, width);
  }
  function records(rows: SheetLine[], x: number, y: number, width: number, bottom: number) {
    const step = 13.4, size = 10.15;
    const labelWidth = Math.min(116, Math.max(58, ...rows.map(row => measure(row.label, 9.5))) + 6);
    let omitted = false;
    for (const [i, row] of rows.entries()) {
      const values = wrap(row.text, width - labelWidth, size, 2);
      const labels = wrap(row.label, labelWidth - 4, 9.5, 2);
      const height = Math.max(1, labels.length, values.length) * step;
      const reserved = i < rows.length - 1 ? step : 0;
      if (y + height + reserved > bottom) { omitted = true; break; }
      labels.forEach((value, i) => text(value, x, y + i * step, 9.5, accent));
      values.forEach((value, i) => text(value, x + labelWidth, y + i * step, size));
      y += height + 3;
    }
    if (omitted && y + 10 <= bottom) text(seeRecord, x, y, 9, muted);
  }

  doc.setTitle(sheet.title);
  doc.setAuthor('Weave Circle · Powered by HACI');
  doc.setSubject('Weave Circle v' + sheet.version + ' · ' + t('架空の調整記録', 'Fictional adjustment record'));
  doc.setLanguage(sheet.lang);
  if (/^\d{4}-\d{2}-\d{2}/.test(sheet.created)) {
    const date = new Date(sheet.created);
    if (Number.isFinite(date.valueOf())) { doc.setCreationDate(date); doc.setModificationDate(date); }
  }

  const x1 = 32, x2 = 484, width = 444;
  rect(0, 0, 960, 5, accent);
  text('Weave Circle', x1, 15, 11.5, accent);
  text('Powered by HACI', 124, 17, 9, muted);
  text(t('作成日', 'Created') + '  ' + sheet.created.slice(0, 10) + '    v' + sheet.version, 705, 16, 10, muted);
  copy(sheet.title, x1, 34, 650, 22, 1);
  copy(roleName + '  /  ' + sheet.closure, 705, 38, 223, 10, 2, accent);
  copy({ W: t('次の調整に活かす、個人の振り返り', 'Personal reflection for future workplace adjustments'), O: t('調整経験を、次の支援へ', 'Learning from adjustments to inform future support'), R: t('審査・許可された支援手順と集計', 'Reviewed support practices and authorized aggregates') }[sheet.role], x1, 65, 510, 10.5, 1, muted);
  copy(t('振り返りの期間', 'Review period') + '   ' + sheet.period, 562, 65, 366, 10, 1, muted);
  line(x1, 88, 896, accent, 1.15);

  const hr = sheet.role === 'R';
  heading(hr ? t('審査済みの支援方法', 'Reviewed support practices') : t('Golden Circle — 大切にした目的と取り組み', 'Golden Circle — purpose and actions'), x1, 102, width);
  heading(hr ? t('組織で活用する場面', 'When to use these practices') : t('話し合いで確認した条件', 'Agreed and outstanding arrangements'), x2, 102, width);
  const parts = new Set(sheet.golden.map(row => row.circlePart));
  const hasAim = parts.has('employee') || parts.has('workplace') || parts.has('shared-confirmed') || parts.has('shared-proposed');
  if (hr || !hasAim) {
    records(sheet.golden, x1, 134, width, 255);
  } else {
    const cx = x1 + 43, cy = 185;
    const ring = (radius: number, fill: RGB, title: string, textY: number, color = ink) => {
      circle(cx, cy, radius, fill);
      text(title, cx - measure(title, 9) / 2, textY, 9, color);
    };
    if (parts.has('what')) ring(43, rgb(.88, .90, .94), 'WHAT', cy - 42);
    if (parts.has('how')) ring(29, rgb(.76, .82, .89), 'HOW', cy - 28);
    ring(15, accent, 'WHY', cy - 6, rgb(1, 1, 1));
    const status = parts.has('shared-proposed') ? t('共通目的の案', 'Shared aim: proposed')
      : parts.has('shared-confirmed') ? t('確認済み共通目的', 'Shared aim: confirmed') : '';
    if (status) copy(status, x1, 232, 92, 8.7, 2, muted);
    // Keep the ring, its role-specific statements and the shared-purpose state together.
    const compactLabels: Record<NonNullable<SheetLine['circlePart']>, string> = {
      employee:t('P · 本人の目的', 'P · Employee aim'), workplace:t('O · 職場の目的', 'O · Workplace aim'),
      'shared-proposed':t('S · 共通目的案', 'S · Proposed'),
      'shared-confirmed':t('S · 確認済み', 'S · Confirmed'),
      how:'HOW', what:'WHAT',
    };
    let y = 130;
    for (const row of sheet.golden) {
      const label = row.circlePart ? compactLabels[row.circlePart] : row.label;
      const labelHeight = copy(label, x1 + 98, y, 80, 8.8, 2, accent);
      const bodyHeight = copy(row.text, x1 + 185, y, width - 185, 9.8, 2);
      y += Math.max(labelHeight, bodyHeight) + 1;
    }
  }
  records(sheet.negotiations, x2, 134, width, 254);
  heading(hr ? t('別に用意した架空の組織集計', 'Separate fictional organizational aggregates') : t('取り組みと支援の経過', 'Actions and support over time'), x1, 263, width);
  heading(hr ? t('制度・資源・支援体制の見直し', 'Reviewing policies, resources and support practices') : t('確認した学び・次に活かせること', 'Confirmed learning and next use'), x2, 263, width);

  const points = sheet.points.slice(0, 6);
  let belowChart = 296;
  if (points.length) {
    const hasPeer = points.some(point => point.peer !== null);
    const hasDelivery = points.some(point => point.delivery !== null);
    const owner = sheet.role === 'W' ? t('本人', 'Employee') : t('職場', 'Workplace');
    const peer = sheet.role === 'W' ? t('職場', 'Workplace') : t('本人', 'Employee');
    const cols = [x1, x1 + 73, x1 + 125, x1 + 207, x1 + 293];
    const miniX = x1 + width - 43;
    copy(sheet.chartTitle, x1, 291, 232, 10.5, 2, accent);
    const legendX = x1 + 246;
    line(legendX, 297, 8, muted, 1.8);
    text(t('目標', 'Target'), legendX+12, 291, 8.6, muted);
    circle(legendX+58, 297, 2.4, accent);
    text(owner, legendX+65, 291, 8.6, muted);
    if (hasPeer) {
      circle(legendX+125, 297, 3.1, muted);
      circle(legendX+125, 297, 1.6, rgb(1,1,1));
      text(peer, legendX+132, 291, 8.6, muted);
    }
    const legend = [t('振り返り日・版', 'Day / plan ver.'), t('目標', 'Target'),
      owner + t('報告', ' report'), hasPeer ? peer + t('報告', ' report') : '', hasDelivery ? t('提供状況', 'Provision') : ''];
    legend.forEach((label, i) => text(label, cols[i], 313, 8.2, muted));

    const unitMax = new Map<string, number>();
    for (const point of points) {
      const max = Math.max(1, point.target, point.own?.value ?? 0, point.peer?.value ?? 0, unitMax.get(point.unit) ?? 1);
      unitMax.set(point.unit, max);
    }
    // The wider text preview retains the full status. Keep every distinct meaning in the paper table.
    const tableStatus = new Map([
      [t('実施数の報告', 'Reported activity'), t('報告', 'reported')],
      [t('一部を提供した記録', 'Partially provided'), t('一部提供', 'partial')],
      [t('提供されなかった記録', 'Recorded as not provided'), t('未提供', 'Not provided')],
      [t('実施状況は未確認です', 'Not observed'), t('未確認', 'Not observed')],
      [t('実施する機会がなかった', 'No opportunity to act'), t('機会なし', 'No opportunity')],
      [t('提供した記録あり', 'Recorded as provided'), t('提供の記録', 'Provided')],
    ]);
    function observation(ob: typeof points[number]['own']) {
      if (!ob) return '';
      const status = tableStatus.get(ob.state) ?? ob.state;
      return ob.value === null ? status : String(ob.value) + ' ' + status;
    }
    points.forEach((point, i) => {
      const top = 327 + i * 16;
      if (!(i % 2)) rect(x1, top - 1, width, 16);
      text(point.period + ' v' + point.revision, cols[0], top, 9);
      fitCell(sheetQuantity(point.target, point.unit), cols[1], cols[2] - cols[1] - 3);
      const own = point.own ? observation(point.own) : t('未入力', 'Not entered');
      const peerValue = observation(point.peer);
      // Wide localized state names are preserved in the accessible activity records.
      function fitCell(value: string, x: number, span: number) {
        if (!value) return;
        const size = Math.min(9.2, span / Math.max(.01, measure(value, 1)));
        if (size >= 8) text(value, x, top, size);
        else copy(value, x, top, span, 8, 1);
      }
      fitCell(own, cols[2], hasPeer ? 80 : 155);
      if (hasPeer) fitCell(peerValue, cols[3], 84);
      if (hasDelivery && point.delivery) fitCell(tableStatus.get(point.delivery) ?? point.delivery, cols[4], 82);
      const scale = 40 / (unitMax.get(point.unit) ?? 1);
      line(miniX, top + 5, point.target * scale, muted, 1.6);
      if (point.own?.value != null) {
        circle(miniX + point.own.value * scale, top + 4, 2.4, accent);
      }
      if (point.peer?.value != null) {
        const px = miniX + point.peer.value * scale;
        circle(px, top + 10, 3, muted);
        circle(px, top + 10, 1.6, rgb(1,1,1));
      }
    });
    belowChart = 329 + points.length * 16;
  }
  // Show the denominator change and real differences before optional narrative.
  const conciseActivity = sheet.activity.map(row => {
    if (row.label === t('双方の報告の違い', 'Differences between reports')) return {...row, label:t('報告の違い', 'Report difference')};
    if (row.label === t('次回に向けた目標の変更', 'Target revised for the next period')) return {...row, label:t('目標の変更', 'Target change')};
    return row;
  });
  records(conciseActivity, x1, belowChart, width, 477);
  if (!hr) text(t('確認・試行・再利用の状態', 'Learning, trial and reuse status'), x2, 289, 8.8, muted);
  records(sheet.learning, x2, hr ? 296 : 303, width, 447);
  copy(sheet.nextUse, x2, 448, width, 10, 2, accent);

  rect(0, 480, 960, 60, pale);
  copy(sheet.footer, x1, 489, 896, 9.8, 2, muted);
  text(t('詳細は、この立場で確認できる調整記録をご覧ください。', 'For details, refer to the adjustment records available to this role.'), x1, 522, 9, muted);
  text('v' + sheet.version + ' · ' + t('架空の体験版', 'Fictional demo'), 801, 522, 9, muted);
  svg.push('</svg>');
  return {bytes:new Uint8Array(await doc.save()), previewSvg:svg.join('')};
}

export async function renderLearningPdf(sheet: LearningSheetDTO): Promise<Uint8Array<ArrayBuffer>> {
  return (await renderLearningArtifact(sheet)).bytes;
}
