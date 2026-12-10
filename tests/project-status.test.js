const test = require('node:test');
const assert = require('node:assert/strict');
const { PROJECT_STATUS, STATUS_LABELS } = require('../src/shared/constants/project-status');
const ROLES = require('../src/shared/constants/roles');

 test('project status values have a human-readable label', () => {
  for (const status of Object.values(PROJECT_STATUS)) {
    assert.equal(typeof STATUS_LABELS[status], 'string');
    assert.ok(STATUS_LABELS[status].length > 0);
  }
});

test('portal defines the three account roles used by the workflow', () => {
  assert.deepEqual(Object.values(ROLES).sort(), ['program', 'student', 'supervisor']);
});
