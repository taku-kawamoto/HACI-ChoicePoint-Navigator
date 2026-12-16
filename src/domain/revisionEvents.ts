import type { Purpose, Recipient, ShareField, ShareGrant } from './access';
import type { ApprovalEvent } from './foothold';

type Versioned = Pick<ApprovalEvent, 'caseId' | 'version'>;

export function approvalEvent({ caseId, version }: Versioned, role: ApprovalEvent['role'],
  actorId: string, action: ApprovalEvent['action']): ApprovalEvent {
  return { caseId, version, actorId, action, role };
}

export function sharingGrant({ caseId, version }: Versioned, recipient: Recipient, purpose: Purpose,
  fields: readonly ShareField[], status: ShareGrant['status']): ShareGrant {
  return { caseId, version, recipientId: recipient.id, recipientRole: recipient.role, purpose, status, fields };
}
