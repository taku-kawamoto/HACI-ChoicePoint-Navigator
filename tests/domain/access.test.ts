import { describe, expect, it } from 'vitest';
import {
  buildSharePreview, filterByRoleAccess, resetRoleState, serializeSharePreview,
  type AccessQuery, type AccessRecord, type ShareGrant, type ViewerRole,
} from '../../src/domain/access';

const canary = ['synthetic', 'health', 'prohibited'].join('-');
const plan = { caseId: 'demo-case', version: 1, workerId: 'worker-1', approved: true };
const development = {
  caseId: plan.caseId, version: plan.version, dataClass: 'shared_development', provenanceIds: [],
} as const;
const records: AccessRecord[] = [
  { ...development, id: 'goal', field: 'goal', value: 'Document a repeatable workflow' },
  { ...development, id: 'milestone', field: 'milestone', value: 'Draft a workflow by March' },
  { ...development, id: 'resource', field: 'resource', value: 'Sample data', dataClass: 'department', shareWith: ['worker', 'manager', 'hr', 'internal_ai', 'personal_ai'] },
  { ...development, id: 'private', field: 'note', value: 'Personal working note', dataClass: 'worker_private' },
  { ...development, id: 'health', field: 'evidence', value: canary, dataClass: 'restricted_health' },
  { ...development, id: 'secret', field: 'followUp', value: canary, dataClass: 'restricted_company' },
  { ...development, id: 'quote', field: 'quote', value: canary, provenanceIds: ['health'] },
  { ...development, id: 'score', field: 'score', value: 4, provenanceIds: ['quote'] },
  { ...development, id: 'log', field: 'log', value: canary, provenanceIds: ['score'] },
  { ...development, id: 'conditions', field: 'conditions', value: canary, provenanceIds: ['score'] },
  { ...development, id: 'missingSource', field: 'reviewDate', value: canary, provenanceIds: ['absent'] },
  { ...development, id: 'loop', field: 'search', value: canary, provenanceIds: ['loop', 'health'] },
  { ...development, id: 'deliverable', field: 'deliverable', value: 'Duplicate-provenance deliverable', provenanceIds: ['ambiguous'] },
  { ...development, id: 'ambiguous', field: 'search', value: 'Duplicate one' },
  { ...development, id: 'ambiguous', field: 'search', value: 'Duplicate two' },
];

const grantFields = ['goal', 'milestone', 'resource', 'conditions', 'reviewDate', 'deliverable', 'followUp'] as const;
const grant: ShareGrant = {
  caseId: plan.caseId, version: plan.version, recipientId: 'manager-1', recipientRole: 'manager',
  purpose: 'follow_up', fields: grantFields, status: 'approved',
};
const query: AccessQuery = { plan, recipient: { id: 'manager-1', role: 'manager' }, purpose: 'follow_up', grants: [grant] };

describe('consent, role boundaries, and safe projections', () => {
  it('T14 excludes restricted originals, indirect derivatives, logs, malicious references and cycles from all role projections and both export formats', () => {
    for (const role of ['worker', 'manager', 'hr', 'nurse', 'internal_ai', 'personal_ai'] satisfies ViewerRole[]) {
      const id = role === 'worker' ? 'worker-1' : `${role}-1`;
      const access = { ...query, recipient: { id, role }, grants: [{ ...grant, recipientId: id, recipientRole: role }] };
      const view = filterByRoleAccess(records, access);
      expect(view.fields.goal).toBe('Document a repeatable workflow');
      for (const key of ['evidence', 'quote', 'score', 'log', 'conditions', 'reviewDate', 'followUp', 'search', 'deliverable']) {
        expect(view.fields).not.toHaveProperty(key);
      }
      expect(JSON.stringify(view)).not.toContain(canary);
      const request = { ...access, selectedFields: grantFields };
      const preview = buildSharePreview(records, request);
      expect(preview.fields.goal).toBe('Document a repeatable workflow');
      expect(JSON.stringify(preview)).not.toContain(canary);
      for (const format of ['json', 'markdown'] as const) {
        const text = serializeSharePreview(records, request, format);
        expect(text).toContain('Document a repeatable workflow');
        expect(text).not.toContain(canary);
      }
    }
  });

  it('T15 requires matching recipient, consent, plan version, purpose, selected fields, and case at preview and export time', () => {
    const selectedFields = ['goal'] as const;
    const valid = { ...query, selectedFields };
    expect(buildSharePreview(records, valid)).toMatchObject({ status: 'ready', fields: { goal: 'Document a repeatable workflow' } });
    expect(Object.keys(buildSharePreview(records, valid).fields)).toEqual(['goal']);

    for (const denied of [
      { ...valid, recipient: null },
      { ...valid, recipient: { id: '', role: 'manager' } },
      { ...valid, recipient: { id: 'other-manager', role: 'manager' } },
      { ...valid, recipient: { id: 'manager-1', role: 'hr' } },
      { ...valid, purpose: 'development' },
      { ...valid, grants: [...query.grants, { ...grant, status: 'revoked' }] },
      { ...valid, grants: [{ ...grant, status: 'pending' }] },
      { ...valid, plan: { ...plan, approved: false } },
      { ...valid, grants: [{ ...grant, version: 2 }] },
      { ...valid, grants: [{ ...grant, caseId: 'other-case' }] },
      { ...valid, grants: [{ ...grant, fields: ['milestone'] }] },
      { ...valid, selectedFields: [] },
    ] satisfies (AccessQuery & { selectedFields: readonly string[] })[]) {
      expect(buildSharePreview(records, denied)).toMatchObject({ status: 'unavailable', fields: {} });
      expect(serializeSharePreview(records, denied, 'json')).toBeNull();
      expect(serializeSharePreview(records, denied, 'markdown')).toBeNull();
    }
  });

  it('T16 rebuilds an empty inspector, selection, preview, search and cache for the new role', () => {
    const workerView = resetRoleState(records, { ...query, recipient: { id: 'worker-1', role: 'worker' } });
    expect(workerView.view.fields.note).toBe('Personal working note');
    const stale = {
      ...workerView, inspector: workerView.view.fields.note, selection: 'note',
      preview: workerView.view.fields, search: 'Personal working note', cache: workerView.view.fields,
    };
    const refreshed = resetRoleState(records, query);
    expect(refreshed).toMatchObject({ inspector: null, selection: null, preview: null, search: '', cache: {} });
    expect(refreshed.view.fields.note).toBeUndefined();
    expect(JSON.stringify(refreshed)).not.toContain('Personal working note');
    expect(stale.view.fields.note).toBe('Personal working note');
  });

  it('limits portable department content and keeps private worker plans outside sharing', () => {
    const recipient = { id: 'personal-ai-1', role: 'personal_ai' } as const;
    const external = { ...query, recipient, grants: [{ ...grant, recipientId: recipient.id, recipientRole: recipient.role }], selectedFields: grantFields };
    const before = buildSharePreview(records, external);
    expect(before.fields.resource).toBeUndefined();
    const madePortable = records.map(record => record.id === 'resource' ? { ...record, portable: true } : record);
    const after = buildSharePreview(madePortable, external);
    expect(after.fields.resource).toBe('Sample data');
    expect(after.fields).not.toHaveProperty('note');
  });

  it('rejects derived insights whose source is a private plan or another case', () => {
    const unavailable = [
      { ...development, id: 'private-derived', field: 'conditions', value: canary, provenanceIds: ['private'] },
      { ...development, id: 'other-case-source', field: 'milestone', value: canary, caseId: 'other-case' },
      { ...development, id: 'other-case-derived', field: 'reviewDate', value: canary, provenanceIds: ['other-case-source'] },
    ] satisfies AccessRecord[];
    const view = filterByRoleAccess([...records, ...unavailable], query);
    expect(view.fields).not.toHaveProperty('conditions');
    expect(view.fields).not.toHaveProperty('reviewDate');
    expect(JSON.stringify(view)).not.toContain(canary);
  });
});
