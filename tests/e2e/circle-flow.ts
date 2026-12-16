import { expect, type Page } from '@playwright/test';
import type { OrgResponse } from '../../src/circle/model';

export const step = (page: Page, id: string) => page.locator(`[data-testid="circle-step"][data-step="${id}"]`);
export const next = (page: Page) => page.getByTestId('circle-next');
export const request = (page: Page, id: string) => page.locator(`[data-request-id="${id}"]`);
export const card = (page: Page, group: string, value: string) =>
  page.getByTestId(group).locator(`button[data-value="${value}"]`);

export async function through(page: Page, from: string, to: string) {
  await expect(step(page, from)).toBeVisible();
  await next(page).click();
  await expect(step(page, to)).toBeVisible();
}

export async function chooseCatalogCase(page: Page, id: string) {
  const picker = page.getByTestId('case-select');
  if (!await picker.isVisible()) {
    await picker.locator('xpath=ancestor::details[1]').locator(':scope > summary').click();
  }
  await picker.selectOption(id);
}

export async function openProposal(page: Page, grant = false) {
  await through(page, 'request', 'proposal');
  if (grant) await page.getByTestId('proposal-share-consent').click();
  await through(page, 'proposal', grant ? 'org-context' : 'choice');
}

export async function completeContext(page: Page, values = { busy: '', staffing: '', currentAction: '' }) {
  await expect(step(page, 'org-context')).toBeVisible();
  const items = [
    ['org-workload', values.busy],
    ['org-staffing', values.staffing],
    ['org-current', values.currentAction],
  ] as const;
  for (const [id, value] of items) {
    await expect(page.getByTestId(id)).toBeVisible();
    await card(page, id, value).click();
    await next(page).click();
  }
  await expect(step(page, 'org-reply')).toBeVisible();
}

export async function replyToRequest(page: Page, id: string, reply: Partial<OrgResponse> & { status: OrgResponse['status'] }) {
  const panel = request(page, id);
  for (let question = 0; question < 16; question++) {
    await expect(panel).toBeVisible();
    const current = panel.locator('[data-org-question]').or(panel.and(page.locator('[data-org-question]')));
    const key = await current.getAttribute('data-org-question');
    if (key === 'intent') {
      await panel.getByTestId('org-request-status').locator(`button[data-value="${reply.status}"]`).click();
    } else if (key) {
      const value = reply[key as keyof OrgResponse];
      if (value !== undefined) {
        await panel.locator(`input[data-condition="${key}"],textarea[data-condition="${key}"]`).fill(value);
      }
    }
    await next(page).click();
    const active = step(page, 'org-reply');
    if (!await active.isVisible() || !await panel.isVisible()) return;
  }
  throw new Error(`The reply did not advance from ${id}`);
}

export async function selectChoice(page: Page, choice: string, goal?: string) {
  await card(page, 'final-choice', choice).click();
  if (goal) await card(page, 'final-goal-option', goal).click();
}

export async function fillOptionalNotes(page: Page, value: string) {
  const container = page.getByTestId('circle-step');
  const notes = container.locator('textarea').first();
  if (!await notes.isVisible()) {
    await notes.locator('xpath=ancestor::details[1]').locator(':scope > summary').click();
  }
  await notes.fill(value);
}
