import type { Language } from '../services/questions';
import { translation } from './text';

// Only these authored, exact request/wording pairs have an editorial short label.
// A changed condition is free text again, even when it shares the same first sentence.
export function demoConditions(lang: Language) {
  const t = translation(lang);
  return {
    'UC-013-R1': {
      text: t('1月5日14時から勤務内30分を確保。問い合わせ当番を外し、引継ぎ先の田中の容量確認済み。', 'Reserve 30 paid minutes from 14:00 on Jan 5. Remove enquiry duty; cover capacity confirmed with Tanaka.'),
      label: t('勤務内30分・当番交代', '30 paid minutes · duty cover'),
    },
    'UC-013-R2': {
      text: t('1月5日までに本人が選ぶ教材一単元と、勤務内の質問先・鈴木を用意する。', 'Provide the selected unit and Suzuki as the on-duty question contact by Jan 5.'),
      label: t('教材一単元・勤務内の質問先', 'One unit · on-duty contact'),
    },
  } as const;
}
