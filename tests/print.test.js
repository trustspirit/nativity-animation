import test from 'node:test';
import assert from 'node:assert/strict';
import { groupByReader } from '../src/print.js';

const roles = {
  narr1: { label: '해설 1', reader: '김' }, isaiah: { label: '이사야', reader: '김' },
  samuel: { label: '사무엘', reader: '' }, gabriel: { label: '가브리엘', reader: '' },
  all: { label: '전원', reader: '' },
};
const cues = [
  { n: 1, role: 'narr1', start: 1, end: 2, text: 'a' }, { n: 2, role: 'samuel', start: 3, end: 4, text: 'b' },
  { n: 3, role: 'isaiah', start: 5, end: 6, text: 'c' }, { n: 4, role: 'all', start: 7, end: 8, text: 'd' },
  { n: 5, role: 'narr1', start: 9, end: 10, text: 'e' },
];

test('roles sharing a reader merge into one entry, in time order', () => {
  const kim = groupByReader(cues, roles).find((g) => g.reader === '김');
  assert.deepEqual(kim.roles, ['해설 1', '이사야']);
  assert.deepEqual(kim.cues.map((c) => c.n), [1, 3, 4, 5]);
});
test('roles without a reader stay separate and are named by the role', () => {
  const groups = groupByReader(cues, roles);
  assert.deepEqual(groups.map((g) => g.reader), ['김', '사무엘']);
  assert.deepEqual(groups[1].cues.map((c) => c.n), [2, 4]);
});
test('lines read by everyone appear in every entry, and "everyone" is not an entry itself', () => {
  const groups = groupByReader(cues, roles);
  assert.ok(groups.every((g) => g.cues.some((c) => c.n === 4)));
  assert.ok(!groups.some((g) => g.reader === '전원'));
});
test('a role with no lines produces no entry', () => {
  assert.ok(!groupByReader(cues, roles).some((g) => g.reader === '가브리엘'));
});

test('reader names are matched without regard to stray spaces', () => {
  const spaced = { ...roles, isaiah: { label: '이사야', reader: ' 김 ' } };
  assert.deepEqual(groupByReader(cues, spaced).map((g) => g.reader), ['김', '사무엘']);
});
