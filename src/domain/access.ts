export type ViewerRole = 'worker' | 'manager' | 'hr' | 'nurse' | 'internal_ai' | 'personal_ai';
export type Purpose = 'development' | 'follow_up';
export type DataClass = 'worker_private' | 'shared_development' | 'department' | 'restricted_health' | 'restricted_company';
export type ShareField = 'goal' | 'milestone' | 'deliverable' | 'resource' | 'conditions' | 'reviewDate' | 'followUp';
export type AccessField = ShareField | 'evidence' | 'score' | 'quote' | 'search' | 'log' | 'note';
type FieldValue = string | number | boolean;
type Fields = Partial<Record<AccessField, FieldValue>>;
type SharedFields = Partial<Record<ShareField, FieldValue>>;

export const shareFields = ['goal', 'milestone', 'deliverable', 'resource', 'conditions', 'reviewDate', 'followUp'] as const satisfies readonly ShareField[];
const viewFields = [...shareFields, 'evidence', 'score', 'quote', 'search', 'log', 'note'] as const satisfies readonly AccessField[];
const roleFields: Record<ViewerRole, readonly ShareField[]> = {
  worker: shareFields,
  manager: shareFields,
  hr: ['goal', 'milestone', 'deliverable', 'resource', 'reviewDate', 'followUp'],
  nurse: ['goal', 'conditions', 'reviewDate', 'followUp'],
  internal_ai: ['goal', 'milestone', 'deliverable', 'resource'],
  personal_ai: ['goal', 'milestone', 'deliverable', 'resource', 'reviewDate', 'followUp'],
};

export interface AccessRecord {
  readonly id: string;
  readonly caseId: string;
  readonly version: number;
  readonly field: AccessField;
  readonly value: FieldValue;
  readonly dataClass: DataClass;
  readonly provenanceIds: readonly string[];
  readonly shareWith?: readonly ViewerRole[];
  readonly portable?: boolean;
}

export interface AccessPlan {
  readonly caseId: string;
  readonly version: number;
  readonly workerId: string;
  readonly approved: boolean;
}

export interface Recipient {
  readonly id: string;
  readonly role: ViewerRole;
}

export interface ShareGrant {
  readonly caseId: string;
  readonly version: number;
  readonly recipientId: string;
  readonly recipientRole: ViewerRole;
  readonly purpose: Purpose;
  readonly status: 'approved' | 'pending' | 'revoked';
  readonly fields: readonly ShareField[];
}

export interface AccessQuery {
  readonly plan: AccessPlan;
  readonly recipient: Recipient | null;
  readonly purpose: Purpose;
  readonly grants: readonly ShareGrant[];
}

export interface ShareRequest extends AccessQuery {
  readonly selectedFields: readonly string[];
}

type SharePreview = {
  readonly status: 'ready' | 'unavailable';
  readonly reason: 'missing_recipient' | 'consent_required' | 'no_permitted_fields' | null;
  readonly fields: SharedFields;
};

export interface AccessView {
  readonly fields: Fields;
}

function present(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isShareField(field: string): field is ShareField {
  return (shareFields as readonly string[]).includes(field);
}

function hasSafeValue(value: unknown): value is FieldValue {
  return typeof value === 'string' || typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value));
}

function validContext(query: AccessQuery): query is AccessQuery & { recipient: Recipient } {
  const { plan, purpose, recipient } = query;
  return present(plan.caseId) && present(plan.workerId) && Number.isSafeInteger(plan.version) && plan.version > 0 &&
    (purpose === 'development' || purpose === 'follow_up') &&
    recipient != null && present(recipient.id) && Object.hasOwn(roleFields, recipient.role) &&
    (recipient.role === 'worker' ? recipient.id === plan.workerId : recipient.id !== plan.workerId);
}

function matchingConsent(query: AccessQuery & { recipient: Recipient }): ShareGrant | undefined {
  const { plan, purpose, recipient, grants } = query;
  if (plan.approved !== true) return undefined;
  for (let index = grants.length - 1; index >= 0; index--) {
    const grant = grants[index];
    if (grant.caseId !== plan.caseId || grant.version !== plan.version || grant.purpose !== purpose ||
        grant.recipientId !== recipient.id || grant.recipientRole !== recipient.role) continue;
    return grant.status === 'approved' ? grant : undefined;
  }
  return undefined;
}

function permittedByPolicy(
  record: AccessRecord,
  plan: AccessPlan,
  recipient: Recipient,
  grant: ShareGrant | undefined,
  includeOwnPlan: boolean,
): boolean {
  if (record.caseId !== plan.caseId || record.version !== plan.version ||
    !present(record.id) || !hasSafeValue(record.value) || !viewFields.includes(record.field)) return false;

  if (record.dataClass === 'worker_private') {
    return includeOwnPlan;
  }
  if (record.dataClass === 'shared_development' && includeOwnPlan) return true;
  if (record.dataClass === 'department') {
    if (!record.shareWith?.includes(recipient.role) ||
        (recipient.role === 'personal_ai' && record.portable !== true)) return false;
    if (includeOwnPlan) return true;
  } else if (record.dataClass !== 'shared_development') {
    return false;
  }

  return isShareField(record.field) && roleFields[recipient.role].includes(record.field) &&
    (grant?.fields.includes(record.field) ?? false);
}

function projectRecords(
  records: readonly AccessRecord[],
  query: AccessQuery & { recipient: Recipient },
  grant: ShareGrant | undefined,
  includeOwnPlan: boolean,
): Fields {
  const byId = new Map<string, AccessRecord>();
  const ambiguousIds = new Set<string>();
  for (const record of records) {
    if (byId.has(record.id)) ambiguousIds.add(record.id);
    byId.set(record.id, record);
  }

  const visiting = new Set<string>();
  const cache = new Map<string, boolean>();
  function allowed(id: string): boolean {
    if (visiting.has(id) || ambiguousIds.has(id)) return false;
    const cached = cache.get(id);
    if (cached !== undefined) return cached;
    const record = byId.get(id);
    if (!record || !permittedByPolicy(record, query.plan, query.recipient, grant, includeOwnPlan)) return false;
    visiting.add(id);
    const result = Array.isArray(record.provenanceIds) && record.provenanceIds.every(sourceId => present(sourceId) && allowed(sourceId));
    visiting.delete(id);
    cache.set(id, result);
    return result;
  }

  const output: Fields = {};
  const ambiguousFields = new Set<AccessField>();
  for (const [id, record] of byId) {
    if (!allowed(id)) continue;
    if (Object.hasOwn(output, record.field)) ambiguousFields.add(record.field);
    output[record.field] = record.value;
  }
  for (const field of ambiguousFields) delete output[field];
  return output;
}

export function filterByRoleAccess(records: readonly AccessRecord[], query: AccessQuery): AccessView {
  if (!validContext(query)) return { fields: {} };
  return { fields: projectRecords(records, query, matchingConsent(query), query.recipient.role === 'worker') };
}

export function buildSharePreview(records: readonly AccessRecord[], request: ShareRequest): SharePreview {
  if (!validContext(request)) return { status: 'unavailable', reason: 'missing_recipient', fields: {} };
  const grant = matchingConsent(request);
  if (!grant) return { status: 'unavailable', reason: 'consent_required', fields: {} };
  const permitted = projectRecords(records, request, grant, false);
  const fields: SharedFields = {};
  for (const field of request.selectedFields) {
    if (!isShareField(field) || !Object.hasOwn(permitted, field)) continue;
    fields[field] = permitted[field];
  }
  return Object.keys(fields).length > 0
    ? { status: 'ready', reason: null, fields }
    : { status: 'unavailable', reason: 'no_permitted_fields', fields: {} };
}

function escapeMarkdown(text: string): string {
  return text.replace(/[\r\n]+/g, ' ').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replace(/[\\`*{}\[\]_()!#|~]/g, character => `\\${character}`);
}

export function serializeSharePreview(records: readonly AccessRecord[], request: ShareRequest, format: 'json' | 'markdown'): string | null {
  const preview = buildSharePreview(records, request);
  if (preview.status !== 'ready') return null;
  if (format === 'json') return JSON.stringify(preview.fields, null, 2);
  return Object.entries(preview.fields).map(([field, value]) => `- ${field}: ${escapeMarkdown(String(value))}`).join('\n') + '\n';
}

export function resetRoleState(records: readonly AccessRecord[], query: AccessQuery) {
  return {
    view: filterByRoleAccess(records, query),
    inspector: null,
    selection: null,
    search: '',
    preview: null,
    cache: {},
  };
}
