import { expect, test } from '@playwright/test';
const agendaLabels = {
  alignment: ['一致点', 'Common ground'], difference: ['相違点', 'Differences'],
  unknown: ['未確認の条件', 'Unknowns'], authority: ['決裁権限', 'Authority'],
  resource: ['資源不足', 'Missing resources'], next: ['次の判断', 'Next decision'],
};
const requests = [
  { id: 'UC-013-R1', subject: { ja: '学習枠・減らす仕事・代替担当', en: 'Learning time, work to remove and cover' } },
  { id: 'UC-013-R2', subject: { ja: '教材と質問先', en: 'Materials and a contact for questions' } },
];

for (const lang of ['ja', 'en'] as const) {
  for (const width of [1280, 390]) {
    test('UX-08 · six readable agenda groups and optional source · ' + lang + ' · ' + width, async ({ page }) => {
      const index = lang === 'ja' ? 0 : 1;
      const id = (name: string) => page.getByTestId('pb-' + name);
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/?model=enterprise');
      await id('lang-' + lang).click();
      await id('start-demo').click();
      await id('jump').selectOption('4');
      for (const [kind, labels] of Object.entries(agendaLabels)) {
        await expect(id('agenda-' + kind).locator('strong').first()).toHaveText(labels[index]);
      }
      for (const kind of ['difference', 'resource', 'authority']) {
        const items = id('agenda-' + kind).getByRole('listitem');
        await expect(items).toHaveCount(requests.length);
        for (const [i, request] of requests.entries()) {
          await expect(items.nth(i).locator('strong')).toHaveText(request.subject[lang]);
          await expect(items.nth(i).locator('dd')).toHaveCount(3);
        }
      }
      expect(await id('agenda').innerText()).not.toMatch(/UC-\d+|P-W-1|SHA-256|\bv\d+\b/);
      const detail = id('agenda').locator('details');
      await detail.locator('summary').click();
      for (const request of requests) await expect(detail).toContainText(request.id);
      await expect(detail).toContainText(/SHA-256 · [a-f0-9]{64}/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
      await detail.locator('summary').click();
      expect(await id('agenda').innerText()).not.toMatch(/SHA-256|UC-\d+/);
    });
  }
}
