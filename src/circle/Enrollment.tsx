import { useState } from 'react';
import type { Language } from '../services/questions';
import { translation } from './text';

export function Enrollment({ lang, guided, onSetup }: { lang: Language; guided: boolean; onSetup: () => void }) {
  const t = translation(lang);
  const [decision, decide] = useState<'finish' | 'later' | null>(null);
  return <section className="circle-enrollment" data-testid="circle-enrollment" data-decision={decision ?? 'open'}>
    <p className="circle-eyebrow">{t('本人の選択  /  任意', 'Worker choice  /  Optional')}</p>
    <h2>{t('このあと、実行と振り返りを記録しますか？', 'Would you like to follow up on this plan?')}</h2>
    <p>{t('参加しなくても健康支援は続きます。共有には別途同意が必要です。', 'Health support continues either way. Sharing requires separate consent.')}</p>
    <div className="circle-actions">
      <button type="button" disabled={guided} data-testid="circle-finish" aria-pressed={decision === 'finish'}
        onClick={() => decide('finish')}>{t('今回はここまで', 'Finish here')}</button>
      <button type="button" disabled={guided} data-testid="circle-next" onClick={onSetup}>
        {t('実行・振り返りを設定', 'Set up follow-up')} <span aria-hidden="true">→</span>
      </button>
      <button type="button" disabled={guided} data-testid="circle-later" aria-pressed={decision === 'later'}
        onClick={() => decide('later')}>{t('後で決める', 'Decide later')}</button>
    </div>
    <p role="status">{guided ? t('架空の本人がフォローを選ぶ例を実演します。', 'The simulated worker opts into follow-up.')
      : decision === 'finish' ? t('今回はここで終了します。新たな記録や共有はありません。', 'Finished here. No new record or sharing.')
      : decision === 'later' ? t('参加は保留です。この画面で選び直せます。通知は送られません。', 'Decision deferred. You can choose again here. No reminder will be sent.') : ''}</p>
    <small>{t('デモの選択は再読み込みやケース・モードの変更で消えます。', 'Reloading, switching case or changing mode clears this demo.')}</small>
  </section>;
}
