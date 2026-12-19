import test from 'node:test';
import assert from 'node:assert/strict';
import { groupByReader, togetherGroup } from '../src/print.js';
import { CUES } from '../src/script.js';
import { partTakes } from '../src/takes.js';
import { practicePhase, litLetters, taskState } from '../src/tasks.js';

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

test('a practice run counts down 3·2·1, then runs for exactly the line\'s time', () => {
  assert.deepEqual(practicePhase(0.2, 6), { phase: 'ready', count: 3, progress: 0, left: 6 });
  assert.equal(practicePhase(2.5, 6).count, 1);
  const mid = practicePhase(6, 6);
  assert.equal(mid.phase, 'read'); assert.equal(mid.progress, 0.5); assert.equal(mid.left, 3);
  assert.equal(practicePhase(9, 6).phase, 'done');
});

test('karaoke: letters colour in with the line and are all coloured a breath before it ends', () => {
  assert.equal(litLetters(20, 0), 0);
  assert.equal(litLetters(20, 0.45), 10);
  assert.equal(litLetters(20, 0.9), 20);
  assert.equal(litLetters(20, 1), 20);
});
test('the to-do list counts a line done only when this reader has sent their own voice for it', () => {
  const cues = [{ n: 1, role: 'micah' }, { n: 2, role: 'all' }, { n: 3, role: 'micah' }];
  const keyOf = (c) => `${c.n}:${c.role === 'all' ? 'micah' : c.role}`;
  const someoneElse = { '2:isaiah': {} };                 // Isaiah's voice on the shared line is not mine
  assert.deepEqual(taskState(cues, someoneElse, keyOf).todo.map((c) => c.n), [1, 2, 3]);
  const s = taskState(cues, { '1:micah': {}, '2:micah': {} }, keyOf);
  assert.deepEqual(s.done.map((c) => c.n), [1, 2]);
  assert.equal(s.next.n, 3);
});

test('partTakes lists a part\'s lines with their takes; shared lines only for the first part', async () => {
  const { partTakes, takeKey } = await import('../src/takes.js');
  const cues = [{ n: 1, role: 'micah' }, { n: 2, role: 'narr1' }, { n: 3, role: 'all' }, { n: 4, role: 'micah' }];
  const takes = { [takeKey(1, 'micah')]: { path: 'a' }, [takeKey(3, 'micah')]: { path: 'b' }, [takeKey(3, 'narr1')]: { path: 'c' } };
  const mine = partTakes(cues, 'micah', takes);
  assert.deepEqual(mine.map((x) => [x.cue.n, x.take && x.take.path]), [[1, 'a'], [3, 'b'], [4, null]]);
  assert.deepEqual(partTakes(cues, 'micah', takes, { shared: false }).map((x) => x.cue.n), [1, 4]);
});

test('togetherGroup: only the lines read together, recorded under the part all', () => {
  const g = togetherGroup(CUES);
  assert.deepEqual(g.keys, ['all']);
  assert.ok(g.cues.length > 0 && g.cues.every((c) => c.role === 'all'));
  assert.deepEqual(partTakes(CUES, 'all', { [`${g.cues[0].n}:all`]: { path: 'x' } }).map((x) => !!x.take), g.cues.map((_, i) => i === 0));
});

test('filmTakes: own part per line; lines read together get the group take first, then every reader', async () => {
  const { filmTakes, takeGains } = await import('../src/takes.js');
  const cues = [{ n: 1, role: 'micah' }, { n: 2, role: 'all' }, { n: 3, role: 'all' }, { n: 4, role: 'magi' }];
  const takes = { '1:micah': { cue: 1, role: 'micah' }, '2:micah': { cue: 2, role: 'micah' }, '2:all': { cue: 2, role: 'all' },
    '2:magi': { cue: 2, role: 'magi' }, '3:micah': { cue: 3, role: 'micah' }, '3:magi': { cue: 3, role: 'magi' } };
  const lines = filmTakes(cues, takes);
  assert.deepEqual(lines.map((x) => x.takes.map((t) => t.role)), [['micah'], ['all', 'micah', 'magi'], ['micah', 'magi'], []]);
  // the group take and the readers share the line half and half; in total as loud as one voice
  const power = (g) => g.reduce((sum, x) => sum + x * x, 0);
  assert.deepEqual(takeGains(lines[1].takes).map((g) => +(g * g).toFixed(3)), [0.5, 0.25, 0.25]);
  for (const line of lines.slice(0, 3)) assert.ok(Math.abs(power(takeGains(line.takes)) - 1) < 1e-9);
});
