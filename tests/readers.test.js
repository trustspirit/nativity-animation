import test from 'node:test';
import assert from 'node:assert/strict';
import { castSummary, peopleNeeded, applyReaders } from '../src/readers.js';
import { CUES, ROLES, SCENES } from '../src/script.js';

test('the cast sheet lists all 18 speaking parts, in order of first appearance', () => {
  const { parts, everyone } = castSummary(CUES, ROLES, SCENES);
  assert.equal(parts.length, 18);
  assert.equal(parts[0].key, 'narr1');
  assert.equal(parts.reduce((n, p) => n + p.lines, 0) + everyone.length, CUES.length);
  assert.ok(everyone.length > 0);
});
test('one person may take several parts: the count is of different names', () => {
  const parts = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];
  assert.deepEqual(peopleNeeded(parts, { a: '김', b: ' 김 ', c: '' }), { named: 1, open: 1 });
});
test('saved names go into ROLES, blank ones are ignored', () => {
  const roles = { narr1: { reader: '' }, isaiah: { reader: '' } };
  applyReaders(roles, { narr1: ' 박 ', isaiah: '  ', nobody: '이' });
  assert.equal(roles.narr1.reader, '박'); assert.equal(roles.isaiah.reader, '');
});
