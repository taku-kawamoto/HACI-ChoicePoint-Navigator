(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HACIEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const statusLabels = {yes:'対応できる',conditional:'条件を変えればできる',no:'対応できない',unknown:'担当者への確認が必要'};
  function requiredIds(c, whatIds) {
    return [...new Set(c.whatOptions.filter(w => whatIds.includes(w.id)).flatMap(w => w.requiresRequestIds || []))];
  }
  function selectedRequests(c, state) { return c.requests.filter(r => state.requestIds.includes(r.id)); }
  function buildOrgPayload(c, state) {
    if (state.noShare || c.personOnlyRoute) return null;
    return {
      caseId:c.id, revision:state.revision, synthetic:true, delivery:'simulation_only',
      purpose:state.whyText || c.whyStatement, purposeStatus:'person_proposal',
      method:c.how.label,
      actions:c.whatOptions.filter(w=>state.whatIds.includes(w.id)).map(w=>({id:w.id,label:w.label})),
      addition:state.addition || '',
      requests:state.noShare ? [] : selectedRequests(c,state).map(r=>({id:r.id,targetRole:r.targetRole,targetObject:r.targetObject,ask:r.ask})),
      sharing:state.noShare ? 'private' : 'selected_items_only'
    };
  }
  function responseReady(r) {
    if (!r || !statusLabels[r.status]) return false;
    const text=v=>String(v||'').trim();
    if (r.status === 'yes') return !!(text(r.owner) && text(r.when) && text(r.review));
    if (r.status === 'conditional') return !!(text(r.detail) && text(r.owner) && text(r.when) && text(r.review));
    if (r.status === 'no') return !!text(r.detail);
    return true;
  }
  function goalAvailability(c, state, goal) {
    const missingActions=(goal.whatOptionIds||[]).filter(id=>!state.whatIds.includes(id));
    const missingRequests=(goal.requiresRequestIds||[]).filter(id=>state.noShare || c.personOnlyRoute || state.replyRevision!==state.revision || !state.requestIds.includes(id) || !state.responses[id] || state.responses[id].status !== 'yes' || !responseReady(state.responses[id]));
    return {enabled:missingActions.length===0 && missingRequests.length===0,missingActions,missingRequests};
  }
  function clearReply(state) {
    state.responses={};state.sharedWhy='unconfirmed';state.orgWhyNote='';state.finalGoal=null;state.replyRevision=null;state.revision+=1;
    return state;
  }
  return {statusLabels,requiredIds,selectedRequests,buildOrgPayload,responseReady,goalAvailability,clearReply};
});
