import test from 'node:test';
import assert from 'node:assert/strict';
import { CUES, SCENES } from '../src/script.js';
import { VERSES } from '../src/scripture.js';
import { syllables } from '../src/timeline.js';

const flat = (text) => text.replace(/\n/g, ' ');

test('every verified quotation appears word for word in the official verse', () => {
  const wrong = CUES.filter((c) => c.verified === true && !(VERSES[c.source] ?? '').includes(flat(c.text)));
  assert.deepEqual(wrong.map((c) => `cue ${c.n} (${c.source})`), []);
});
test('the voice of the Lord is 3 Nephi 1:13, whole and unaltered', () => {
  const spoken = CUES.filter((c) => c.role === 'lord').map((c) => flat(c.text)).join(' ');
  assert.equal(spoken, VERSES['제3니파이 1:13']);
  assert.ok(CUES.filter((c) => c.role === 'lord').every((c) => c.source === '제3니파이 1:13' && c.verified === true));
});
test('every scene has narration and the script is a full film, not placeholders', () => {
  for (const s of SCENES) assert.ok(CUES.some((c) => c.start >= s.start && c.end <= s.end), `scene ${s.id} has no cues`);
  const total = CUES.reduce((sum, c) => sum + syllables(c.text), 0);
  assert.ok(total >= 1200 && total <= 1800, `total syllables ${total}`);
});
test('no woman is given a speaking role; the heavenly host is read by everyone', () => {
  assert.ok(CUES.some((c) => c.role === 'all' && c.source === '누가복음 2:14'));
  assert.ok(!CUES.some((c) => /mary|anna/.test(c.role)));
});
