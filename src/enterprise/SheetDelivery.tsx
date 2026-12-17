import { useLayoutEffect, useRef, useState } from 'react';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { translation } from '../circle/text';
import { OperationButton } from './OperationState';
import { projectLearningSheet } from './learningSheet';
import { sheetSections } from './sheetPreview';
import './sheetDelivery.css';

type Input = Parameters<typeof projectLearningSheet>[0];
type Projection = NonNullable<ReturnType<typeof projectLearningSheet>>;
type Stage = 'draft' | 'previewed' | 'confirmed' | 'generating' | 'generated' | 'download_requested' | 'failed';
export type SheetEvent = {
  role: Input['role']; scopeVersion: string; type: Stage | 'invalidated'; createdAt: string; pdfHash?: string;
};
type Props = { input: Input; history?: SheetEvent[]; onEvent?: (event: SheetEvent) => void };

export function SheetDelivery({ input, onEvent, history }: Props) {
  const [openedAt] = useState(() => new Date().toISOString());
  const facts = { ...input, now: openedAt };
  const projection = projectLearningSheet(facts);
  const t = translation(input.lang);
  if (!projection) return <p className="pb-notice" data-testid="sheet-unavailable">
    {t('この表示範囲で作成できるシートはありません。', 'No learning sheet is available in this view.')}
  </p>;
  return <AuthorizedSheet key={projection.scopeKey} input={facts} projection={projection} onEvent={onEvent} history={history} />;
}

function AuthorizedSheet({ input, projection, onEvent, history }: Props & { projection: Projection }) {
  const { sheet, scopeKey } = projection;
  const t = translation(input.lang);
  const [stage, setStage] = useState<Stage>('draft');
  const [file, setFile] = useState<{url: string; previewUrl: string; name: string; hash: string}>();
  const [showPdf, setShowPdf] = useState(false);
  const fileUrls = useRef<string[]>([]), active = useRef(false), changed = useRef(false);
  const callback = useRef(onEvent);
  callback.current = onEvent;
  function event(type: SheetEvent['type'], pdfHash?: string) {
    callback.current?.({ role: input.role, scopeVersion: scopeKey, type, createdAt: new Date().toISOString(), pdfHash });
  }
  useLayoutEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      fileUrls.current.forEach(url => URL.revokeObjectURL(url));
      if (changed.current) event('invalidated');
    };
  }, [scopeKey]);
  function valid() {
    return active.current && projectLearningSheet(input)?.scopeKey === scopeKey;
  }
  function record(next: Stage, hash?: string) {
    changed.current = true;
    setStage(next);
    event(next, hash);
  }
  async function generate() {
    if (!valid() || !['confirmed','failed'].includes(stage)) return;
    record('generating');
    try {
      const { renderLearningArtifact, learningPdfFilename } = await import('./learningPdf');
      const {bytes, previewSvg} = await renderLearningArtifact(sheet);
      if (!valid()) return;
      const hash = bytesToHex(sha256(bytes));
      fileUrls.current.forEach(url => URL.revokeObjectURL(url));
      fileUrls.current = [];
      const url = URL.createObjectURL(new Blob([bytes], {type:'application/pdf'}));
      fileUrls.current.push(url);
      const previewUrl = URL.createObjectURL(new Blob([previewSvg], {type:'image/svg+xml;charset=utf-8'}));
      fileUrls.current.push(previewUrl);
      setFile({url, previewUrl, hash, name: learningPdfFilename(sheet)});
      record('generated', hash);
    } catch {
      if (valid()) record('failed');
    }
  }
  function download() {
    if (!valid() || !file || !['generated','download_requested'].includes(stage)) return;
    const a = document.createElement('a');
    a.href = file.url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    record('download_requested', file.hash);
  }
  const readyFile = !!file && (stage === 'generated' || stage === 'download_requested');
  const reviewing = stage !== 'draft';
  const status = {
    draft: t('未生成。まず掲載内容を確認してください。', 'No PDF generated. Review the sheet contents first.'),
    previewed: t('プレビュー中。この役割で掲載内容を確認してください。', 'Preview ready. Confirm the contents in this role.'),
    confirmed: t('掲載内容を確認しました。PDFを作成できます。', 'Contents confirmed. You can generate the PDF.'),
    generating: t('シートを作成しています。', 'Creating your learning sheet.'),
    generated: t('シートができました。仕上がりを確認し、必要に応じて保存できます。', 'Your learning sheet is ready. Review the layout and download a copy if you wish.'),
    download_requested: t('ダウンロードを開始しました。保存されたファイルは、お使いのブラウザでご確認ください。', 'The download has started. Check your browser to confirm where the file was saved.'),
    failed: t('シートを作成できませんでした。内容と確認状態を見直し、もう一度お試しください。', 'The sheet could not be created. Review the contents and confirmation status, then try again.'),
  };
  return <section className="pb-panel sheet-delivery" data-testid="sheet-delivery" data-state={stage} data-role={input.role}>
    <p className="pb-tag">{t('学びを持ち帰るためのシート', 'Your learning sheet')}</p>
    <h2>{sheet.title}</h2>
    <p>{t('この立場で確認できる調整と学びを、横1枚のPDFにまとめられます。', 'Create a one-page landscape PDF of the adjustments and learning available to this role.')}</p>
    <div className="pb-actions">
      <button data-testid="sheet-preview" aria-expanded={reviewing} disabled={reviewing} onClick={() => record('previewed')}>
        {reviewing ? t('掲載内容を表示中','Contents displayed') : t('シートの内容を確認する', 'Preview the learning sheet')}
      </button>
    </div>
    {reviewing && <>
      <div className="sheet-sections" data-testid="sheet-contents">
        {sheetSections(sheet).map((section, i) => <section key={i}>
          <h3 className="pb-reading-title">{section.title}</h3>
          {section.lines.map((line, j) => <p key={j}>{line}</p>)}
        </section>)}
      </div>
      <div className="pb-actions">
        <OperationButton t={t} data-testid="sheet-confirm" disabled={stage !== 'previewed'} confirmed={stage !== 'previewed'}
          reason={t('この役割と表示範囲について確認済みです。','Confirmed for this role and scope.')}
          onClick={() => { if (valid()) record('confirmed'); }}>
          {t('この立場で掲載内容を確認する', 'Confirm the contents for this role')}
        </OperationButton>
        <OperationButton t={t} data-testid="sheet-generate" disabled={!['confirmed','failed'].includes(stage)}
          confirmed={readyFile} reason={status[stage]} onClick={generate}>{t('学習シート（PDF）を作成する', 'Create the learning sheet (PDF)')}</OperationButton>
      </div>
    </>}
    <p role="status" data-testid="sheet-status">{status[stage]}</p>
    {!!history?.some(e => e.role === input.role && e.scopeVersion === scopeKey) && <details className="pb-meta">
      <summary>{t('この成果物の操作記録','Activity for this sheet')}</summary>
      {history.filter(e => e.role === input.role && e.scopeVersion === scopeKey).map((entry, i) =>
        <p key={i}>{new Date(entry.createdAt).toLocaleTimeString(input.lang)} · {entry.type === 'invalidated'
          ? t('条件が変わったため、現在の内容を確認し直してください。', 'The details have changed. Review the current contents before creating a sheet.') : status[entry.type]}</p>)}
    </details>}
    {readyFile && file && <>
      <div className="pb-actions">
        <button onClick={() => setShowPdf(v => !v)} aria-expanded={showPdf} data-testid="sheet-view-pdf">
          {showPdf ? t('PDF表示を閉じる','Close PDF view') : t('PDFの仕上がりを見る', 'View the PDF layout')}
        </button>
        <button className="primary" data-testid="sheet-download" onClick={download}>{t('PDFを保存する', 'Download the PDF')}</button>
      </div>
      {showPdf && <img className="sheet-frame" alt={sheet.title} src={file.previewUrl} data-pdf-url={file.url} />}
      <details className="pb-meta"><summary>{t('ファイルの詳細・確認情報', 'File details and verification')}</summary>
        <p>{file.name}</p><p>SHA-256 · {file.hash}</p>
      </details>
      <p className="pb-muted">{t('保存したコピーは、共有への同意を取り消した後も端末に残る場合があります。', 'A copy you have saved may remain on your device after sharing permission is withdrawn.')}</p>
    </>}
  </section>;
}
