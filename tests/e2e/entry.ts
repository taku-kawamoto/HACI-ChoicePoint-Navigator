import { type Page, expect } from '@playwright/test';

export const languageName = { ja: '日本語', en: 'English' } as const;
export const modeName = {
  ja: { guided: 'デモ操作を見る', hands: 'ハンズオンで操作する', languageBack: '言語選択に戻る', modeBack: 'モード選択' },
  en: { guided: 'Watch the guided demo', hands: 'Try it yourself', languageBack: 'Back to language selection', modeBack: 'Mode selection' },
} as const;

export async function selectLanguage(page: Page, lang: keyof typeof languageName = 'ja') {
  await page.getByTestId('language-selection').getByRole('button', { name: languageName[lang], exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
}

export async function startRepresentativeCase(page: Page) {
  await expect(page.locator('[data-stage="why-how-what"]')).toBeVisible();
  await page.getByTestId('why-start-case').click();
  await expect(page.locator('[data-stage="case-intro"]')).toBeVisible();
}

export async function enterMode(page: Page, lang: keyof typeof languageName = 'ja', mode: 'guided' | 'hands' = 'hands') {
  await page.goto('/');
  await selectLanguage(page, lang);
  await startRepresentativeCase(page);
  await page.getByTestId('mode-selection').getByRole('button', { name: modeName[lang][mode] }).click();
  // Existing acceptance tests exercise continuous playback. Reader-paced guidance
  // has its own direct-entry tests and remains the default presented to visitors.
  if (mode === 'guided') await page.getByTestId('tutorial-autoplay').click();
}
