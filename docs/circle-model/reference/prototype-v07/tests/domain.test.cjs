'use strict';

// Run with: node --test tests/domain.test.cjs
// Acceptance gates for the shipped static demo; no DOM or external dependencies.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dist = path.resolve(__dirname, '../dist');
const engine = require(path.join(dist, 'engine.js'));
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(dist, 'case-catalog.js'), 'utf8'), context);
// Bring the data into this realm so strict comparisons inspect values, not VM prototypes.
const catalog = JSON.parse(JSON.stringify(context.window.HACI_CASE_CATALOG));
const cases = catalog.cases;
const allGoals = cases.flatMap(c => c.goalOptions.map(goal => ({ c, goal })));
const resourceGoals = allGoals.filter(({ goal }) => goal.requiresRequestIds.length > 0);
const clone = value => JSON.parse(JSON.stringify(value));
const completeYes = () => ({
  status: 'yes', owner: '架空の担当者', when: '架空の次回勤務',
  review: '架空の試行終了時', detail: 'デモ内での回答'
});

function stateFor(c, goal) {
  return {
    revision: 7, replyRevision: 7, noShare: false,
    whatIds: [...(goal ? goal.whatOptionIds : c.whatOptions.map(w => w.id))],
    requestIds: c.requests.map(r => r.id),
    responses: Object.fromEntries(c.requests.map(r => [r.id, completeYes()])),
    whyText: c.whyStatement, addition: '', tone: null,
    sharedWhy: 'agreed', orgWhyNote: '架空の目的確認',
    finalGoal: { id: goal?.id || 'previous-goal', revision: 7 }
  };
}

function goalLabel(c, goal, suffix = '') {
  return `${c.id} / ${goal.id}${suffix ? ` / ${suffix}` : ''}`;
}

test('01: 36ケースのID、WHYグループ、行動と依頼と目標の参照が整合する', () => {
  assert.deepEqual(cases.map(c => c.id).sort(),
    Array.from({ length: 36 }, (_, i) => `UC-${String(i + 1).padStart(3, '0')}`));
  assert.ok(resourceGoals.length > 0, '資源条件の検証対象が必要');
  assert.ok(allGoals.some(({ goal }) => goal.requiresRequestIds.length === 0),
    '資源回答なしで選べる目標の検証対象が必要');
  const groups = new Map(catalog.whyGroups.map(g => [g.id, g]));
  assert.equal(groups.size, catalog.whyGroups.length, 'WHYグループIDは重複しない');
  const allIds = new Set();
  for (const c of cases) {
    assert.ok(groups.has(c.whyGroupId), `${c.id}: WHYグループが存在する`);
    assert.ok(groups.get(c.whyGroupId).caseIds.includes(c.id), `${c.id}: グループ所属が一致する`);
    const whatIds = new Set(c.whatOptions.map(w => w.id));
    const requestIds = new Set(c.requests.map(r => r.id));
    for (const item of [...c.whatOptions, ...c.requests, ...c.goalOptions]) {
      assert.ok(!allIds.has(item.id), `${item.id}: IDは重複しない`);
      allIds.add(item.id);
    }
    for (const item of [...c.whatOptions, ...c.goalOptions]) {
      for (const id of item.requiresRequestIds) {
        assert.ok(requestIds.has(id), `${item.id}: 依頼 ${id} が存在する`);
      }
    }
    for (const goal of c.goalOptions) {
      for (const id of goal.whatOptionIds) {
        assert.ok(whatIds.has(id), `${goal.id}: 行動 ${id} が存在する`);
      }
    }
    for (const request of c.requests) {
      for (const id of request.forWhatOptionIds) {
        assert.ok(whatIds.has(id), `${request.id}: 対象行動 ${id} が存在する`);
      }
    }
  }
  for (const group of catalog.whyGroups) {
    assert.equal(group.caseCount, group.caseIds.length, `${group.id}: ケース数が一致する`);
    assert.deepEqual([...group.caseIds].sort(),
      cases.filter(c => c.whyGroupId === group.id).map(c => c.id).sort(),
      `${group.id}: 所属ケースが一致する`);
  }
});

for (const [number, status, label] of [
  ['02', 'unknown', '未確認'], ['03', 'no', '不可'], ['04', 'conditional', '条件変更案']
]) {
  test(`${number}: 必要な依頼が一つでも${label}なら、元の資源条件に依存する目標は選べない`, () => {
    for (const { c, goal } of resourceGoals) {
      for (const id of goal.requiresRequestIds) {
        const state = stateFor(c, goal);
        // Other requests remain fully answered: a single unresolved condition must block.
        state.responses[id] = { ...completeYes(), status, detail: '架空の理由または代案' };
        assert.equal(engine.goalAvailability(c, state, goal).enabled, false,
          goalLabel(c, goal, `${id}=${status}`));
      }
    }
  });
}

test('05: yesでも担当・実施時期・確認時期が欠けると、資源条件は成立しない', () => {
  for (const { c, goal } of resourceGoals) {
    for (const id of goal.requiresRequestIds) {
      for (const field of ['owner', 'when', 'review']) {
        for (const missingValue of [undefined, '', '   ']) {
          const state = stateFor(c, goal);
          state.responses[id][field] = missingValue;
          assert.equal(engine.responseReady(state.responses[id]), false,
            goalLabel(c, goal, `${id}: ${field} が未定`));
          assert.equal(engine.goalAvailability(c, state, goal).enabled, false,
            goalLabel(c, goal, `${id}: ${field} が未定`));
        }
      }
    }
  }
});

test('06: 選択した行動と必要条件が揃い、同じ版で完全なyesが返れば目標案を選べる', () => {
  for (const { c, goal } of allGoals) {
    const state = stateFor(c, goal);
    assert.equal(engine.goalAvailability(c, state, goal).enabled, true, goalLabel(c, goal));
    // A resource-free personal goal needs neither a reply nor organization approval.
    if (goal.requiresRequestIds.length === 0) {
      state.noShare = true;
      state.replyRevision = null;
      state.responses = {};
      assert.equal(engine.goalAvailability(c, state, goal).enabled, true,
        goalLabel(c, goal, '本人だけの選択'));
    }
  }
});

test('07: 古い版・回答なし・未選択の依頼や行動では、yesを流用できない', () => {
  for (const { c, goal } of resourceGoals) {
    for (const replyRevision of [null, 6, 8]) {
      const state = stateFor(c, goal);
      state.replyRevision = replyRevision;
      assert.equal(engine.goalAvailability(c, state, goal).enabled, false,
        goalLabel(c, goal, `replyRevision=${replyRevision}`));
    }
    for (const id of goal.requiresRequestIds) {
      const unselected = stateFor(c, goal);
      unselected.requestIds = unselected.requestIds.filter(value => value !== id);
      assert.equal(engine.goalAvailability(c, unselected, goal).enabled, false,
        goalLabel(c, goal, `${id} は提示対象外`));
      const unanswered = stateFor(c, goal);
      delete unanswered.responses[id];
      assert.equal(engine.goalAvailability(c, unanswered, goal).enabled, false,
        goalLabel(c, goal, `${id} の回答なし`));
    }
  }
  for (const { c, goal } of allGoals) {
    for (const id of goal.whatOptionIds) {
      const state = stateFor(c, goal);
      state.whatIds = state.whatIds.filter(value => value !== id);
      assert.equal(engine.goalAvailability(c, state, goal).enabled, false,
        goalLabel(c, goal, `${id} は本人が未選択`));
    }
  }
});

test('08: 非共有と本人だけの経路は組織向けデータを作らず、資源合意を成立させない', () => {
  for (const c of cases) {
    const privateState = stateFor(c);
    privateState.noShare = true;
    assert.equal(engine.buildOrgPayload(c, privateState), null, `${c.id}: 非共有`);
    if (c.personOnlyRoute) {
      // The case-level restriction also holds if UI state is inconsistent.
      assert.equal(engine.buildOrgPayload(c, stateFor(c)), null, `${c.id}: 本人だけの経路`);
    }
  }
  for (const id of ['UC-003', 'UC-006', 'UC-010']) {
    const c = cases.find(item => item.id === id);
    assert.equal(c.personOnlyRoute, true, `${id}: 本人だけの経路を保つ`);
    assert.equal(c.requests.length, 0, `${id}: 依頼を要求しない`);
  }
  for (const { c, goal } of resourceGoals) {
    const state = stateFor(c, goal);
    state.noShare = true;
    assert.equal(engine.goalAvailability(c, state, goal).enabled, false, goalLabel(c, goal));
  }
});

test('09: 組織向けデータには選んだ項目だけを含み、色と私的な生データを含めない', () => {
  for (const c of cases.filter(item => !item.personOnlyRoute)) {
    const state = stateFor(c);
    state.whatIds = c.whatOptions.slice(0, 1).map(w => w.id);
    state.requestIds = c.requests.slice(0, 1).map(r => r.id);
    state.tone = 'PRIVATE_TONE_VALUE';
    state.privateNotes = 'PRIVATE_NOTE_VALUE';
    state.interviewText = 'RAW_INTERVIEW_VALUE';
    const payload = engine.buildOrgPayload(c, state);
    assert.ok(payload, `${c.id}: 提示対象がある`);
    assert.deepEqual(payload.actions.map(w => w.id), state.whatIds, `${c.id}: 選択行動だけ`);
    assert.deepEqual(payload.requests.map(r => r.id), state.requestIds, `${c.id}: 選択依頼だけ`);
    assert.equal(payload.synthetic, true, `${c.id}: 架空のデータ`);
    assert.equal(payload.delivery, 'simulation_only', `${c.id}: 模擬送達のみ`);
    assert.ok(!Object.hasOwn(payload, 'tone'), `${c.id}: tone項目を含まない`);
    const encoded = JSON.stringify(payload);
    for (const secret of ['PRIVATE_TONE_VALUE', 'PRIVATE_NOTE_VALUE', 'RAW_INTERVIEW_VALUE']) {
      assert.ok(!encoded.includes(secret), `${c.id}: ${secret} を含まない`);
    }
  }
});

test('10: 六色と未選択を切り替えても、選択・目標の可否・組織向けデータは変わらない', () => {
  for (const { c, goal } of allGoals) {
    for (const status of ['yes', 'unknown']) {
      const baseline = stateFor(c, goal);
      for (const reply of Object.values(baseline.responses)) reply.status = status;
      const expectedGoal = engine.goalAvailability(c, baseline, goal);
      const expectedPayload = engine.buildOrgPayload(c, baseline);
      for (const tone of [null, 'blue', 'teal', 'green', 'amber', 'rose', 'violet']) {
        const state = { ...clone(baseline), tone };
        const before = clone(state);
        assert.deepEqual(engine.goalAvailability(c, state, goal), expectedGoal,
          goalLabel(c, goal, `${status}, tone=${tone}`));
        assert.deepEqual(engine.buildOrgPayload(c, state), expectedPayload,
          goalLabel(c, goal, `${status}, tone=${tone}: 提示内容`));
        assert.deepEqual(state, before,
          goalLabel(c, goal, `${status}, tone=${tone}: 本人の選択を変更しない`));
      }
    }
  }
});

test('11: clearReplyは旧回答・旧最終案・目的確認を失効させ、次版へ進める', () => {
  for (const c of cases) {
    const goal = c.goalOptions[0];
    const state = stateFor(c, goal);
    const selected = { whatIds: [...state.whatIds], requestIds: [...state.requestIds] };
    engine.clearReply(state);
    assert.deepEqual(state.responses, {}, `${c.id}: 旧回答を消す`);
    assert.equal(state.finalGoal, null, `${c.id}: 旧最終案を消す`);
    assert.equal(state.replyRevision, null, `${c.id}: 回答版を失効させる`);
    assert.equal(state.sharedWhy, 'unconfirmed', `${c.id}: 共通WHYを未確認へ戻す`);
    assert.equal(state.orgWhyNote, '', `${c.id}: 旧組織コメントを消す`);
    assert.equal(state.revision, 8, `${c.id}: 提案の版を進める`);
    assert.deepEqual({ whatIds: state.whatIds, requestIds: state.requestIds }, selected,
      `${c.id}: 本人が選んだ案は勝手に変えない`);
    for (const dependentGoal of c.goalOptions.filter(g => g.requiresRequestIds.length)) {
      assert.equal(engine.goalAvailability(c, state, dependentGoal).enabled, false,
        goalLabel(c, dependentGoal, '旧回答は再利用しない'));
    }
  }
});

test('12: UC-036の休止・終了はW1だけで選べ、再開には新しい資源回答を要する', () => {
  const c = cases.find(item => item.id === 'UC-036');
  const stopConfirmation = c.requests.find(r => r.id === 'UC-036-R1');
  assert.equal(stopConfirmation.requiredForAction, false, '停止確認は本人の休止の前提にしない');
  for (const id of ['UC-036-G1', 'UC-036-G2']) {
    const goal = c.goalOptions.find(item => item.id === id);
    assert.deepEqual(goal.requiresRequestIds, [], `${id}: 組織の許可を要求しない`);
    for (const noShare of [true, false]) {
      const state = stateFor(c, goal);
      state.whatIds = ['UC-036-W1'];
      state.requestIds = [];
      state.responses = {};
      state.replyRevision = null;
      state.noShare = noShare;
      assert.equal(engine.goalAvailability(c, state, goal).enabled, true,
        `${id}: W1だけで休止・終了できる（noShare=${noShare}）`);
    }
  }
  const restart = c.goalOptions.find(goal => goal.id === 'UC-036-G3');
  assert.ok(restart.requiresRequestIds.includes('UC-036-R2'), '再開時の資源確認を保持する');
  const state = stateFor(c, restart);
  state.responses['UC-036-R2'].status = 'unknown';
  assert.equal(engine.goalAvailability(c, state, restart).enabled, false, '未確認なら再開は約束しない');
  state.responses['UC-036-R2'] = completeYes();
  assert.equal(engine.goalAvailability(c, state, restart).enabled, true, '同じ版の完全なyesで再開案を選べる');
});
