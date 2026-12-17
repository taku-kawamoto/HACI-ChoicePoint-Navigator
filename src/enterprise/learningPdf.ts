import { PDFDocument, rgb, type RGB } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import compactFont from './fonts/HACILearningSans-Regular.ttf?inline';
import alphabet from './fonts/learning-alphabet.txt?raw';
import type { LearningSheetDTO } from './learningSheet';

type SheetLine = LearningSheetDTO['learning'][number];
const paper = { width: 960, height: 540 };
const ink = rgb(.10, .15, .20);
const muted = rgb(.25, .31, .36);
const rule = rgb(.81, .84, .86);
const pale = rgb(.962, .970, .973);

export function learningPdfFilename(sheet: LearningSheetDTO) {
  const role = { W: 'worker', O: 'workplace', R: 'hr-organization' }[sheet.role];
  // Only application-defined identifiers enter a filename.
  return 'HACI-' + role + '-learning-v2.3-' + sheet.lang + '.pdf';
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
  doc.setAuthor('HACI');
  doc.setSubject(t('架空の学習成果物', 'Fictional learning artifact'));
  doc.setLanguage(sheet.lang);
  if (/^\d{4}-\d{2}-\d{2}/.test(sheet.created)) {
    const date = new Date(sheet.created);
    if (Number.isFinite(date.valueOf())) { doc.setCreationDate(date); doc.setModificationDate(date); }
  }

  const x1 = 32, x2 = 484, width = 444;
  rect(0, 0, 960, 5, accent);
  text('HACI  /  Enterprise', x1, 15, 11.5, accent);
  text(t('学習成果物  /  架空の実演', 'Learning outcomes  /  Fictional demonstration'), 181, 16, 10, muted);
  text(t('作成日', 'Issued') + '  ' + sheet.created.slice(0, 10) + '    v' + sheet.version, 705, 16, 10, muted);
  copy(sheet.title, x1, 34, 650, 22, 1);
  copy(roleName + '  /  ' + sheet.closure, 705, 38, 223, 10, 2, accent);
  copy(t('対象期間', 'Reporting period') + '   ' + sheet.period, x1, 65, 890, 10, 1, muted);
  line(x1, 88, 896, accent, 1.15);

  const hr = sheet.role === 'R';
  heading(hr ? t('審査済みの手順', 'Reviewed procedures') : 'Golden Circle', x1, 102, width);
  heading(hr ? t('組織での利用条件', 'Scope for organizational use') : t('折衝と提供条件', 'Negotiation and terms'), x2, 102, width);
  records(sheet.golden, x1, 134, width, 254);
  records(sheet.negotiations, x2, 134, width, 254);
  heading(hr ? t('独立した組織集計', 'Independent aggregate') : t('行動と観測の経過', 'Actions and observations'), x1, 263, width);
  heading(hr ? t('次の制度・職場改善', 'Organizational learning') : t('確認した学びと次の利用', 'Learning and next use'), x2, 263, width);

  const points = sheet.points.slice(0, 6);
  let belowChart = 296;
  if (points.length) {
    copy(sheet.chartTitle, x1, 293, width - 147, 10.5, 1, accent);
    const legendX = x1 + width - 137;
    line(legendX, 299, 12, muted, 2.3);
    text(t('目標', 'Target'), legendX + 16, 293, 9, muted);
    circle(legendX + 58, 299, 2.4, accent);
    text(t('自分の報告', 'Own report'), legendX + 65, 293, 9, accent);
    const hasPeer = points.some(point => point.peer !== null);
    const hasDelivery = points.some(point => point.delivery !== null);
    const owner = sheet.role === 'W' ? t('本人', 'Worker') : t('職場', 'Workplace');
    const peer = sheet.role === 'W' ? t('職場', 'Workplace') : t('本人', 'Worker');
    const cols = [x1, x1 + 53, x1 + 123, x1 + 210, x1 + 300];
    const miniX = x1 + width - 50;
    const legend = [t('周期・版', 'Day / rev'), t('目標', 'Target'), owner + t('報告', ''), ...(hasPeer ? [peer + t('報告', '')] : ['']), hasDelivery ? t('提供状況', 'Provision') : ''];
    legend.forEach((label, i) => text(label, cols[i], 311, 8.8, muted));

    const unitMax = new Map<string, number>();
    for (const point of points) {
      const max = Math.max(1, point.target, point.own?.value ?? 0, unitMax.get(point.unit) ?? 1);
      unitMax.set(point.unit, max);
    }
    function observation(ob: typeof points[number]['own']) {
      if (!ob) return '';
      if (ob.value === null) return ob.state;
      const status = ob.state === 'Report actual' ? 'reported' : ob.state === '実績を記録' ? '報告' : ob.state;
      return String(ob.value) + ' ' + status;
    }
    points.forEach((point, i) => {
      const top = 326 + i * 16;
      if (!(i % 2)) rect(x1, top - 1, width, 16);
      text(point.period + ' v' + point.revision, cols[0], top, 9);
      copy(point.target + ' ' + point.unit, cols[1], top, 66, 9, 1);
      const own = point.own ? observation(point.own) : t('未入力', 'No entry');
      const peerValue = observation(point.peer);
      // Wide localized state names are preserved in the accessible activity records.
      const fitCell = (value: string, x: number, span: number) => {
        if (!value) return;
        const size = Math.min(9.2, span / Math.max(.01, measure(value, 1)));
        if (size >= 8) text(value, x, top, size);
        else copy(value, x, top, span, 8, 1);
      };
      fitCell(own, cols[2], hasPeer ? 84 : 155);
      if (hasPeer) fitCell(peerValue, cols[3], 87);
      if (hasDelivery && point.delivery) fitCell(point.delivery, cols[4], 82);
      const scale = 43 / (unitMax.get(point.unit) ?? 1);
      line(miniX, top + 5, point.target * scale, muted, 1.6);
      if (point.own?.value != null) {
        circle(miniX + point.own.value * scale, top + 5, 2.4, accent);
      }
    });
    belowChart = 330 + points.length * 16;
  }
  records(sheet.activity, x1, belowChart, width, 468);
  records(sheet.learning, x2, 296, width, 435);
  copy(sheet.nextUse, x2, 440, width, 10, 2, accent);

  rect(0, 480, 960, 60, pale);
  copy(sheet.footer, x1, 489, 896, 9.8, 2, muted);
  text(hr
    ? t('参照　人事の組織学習画面で、指標の定義と集計の範囲を確認できます。', 'References   Read the definitions and reporting scope in the HR organizational learning view.')
    : t('参照　この役割の調整記録から、条件と観測の詳細を確認できます。', 'References   Consult the case records available to this role for condition and observation details.'), x1, 522, 9, muted);
  svg.push('</svg>');
  return {bytes:new Uint8Array(await doc.save()), previewSvg:svg.join('')};
}

export async function renderLearningPdf(sheet: LearningSheetDTO): Promise<Uint8Array<ArrayBuffer>> {
  return (await renderLearningArtifact(sheet)).bytes;
}
