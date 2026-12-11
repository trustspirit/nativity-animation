import test from 'node:test';
import assert from 'node:assert/strict';
import { CUES, SCENES, ROLES, ERAS, PLACES } from '../src/script.js';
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
test('every scene has narration and the script is the full approved draft', () => {
  for (const s of SCENES) assert.ok(CUES.some((c) => c.start >= s.start && c.end <= s.end), `scene ${s.id} has no cues`);
  const total = CUES.reduce((sum, c) => sum + syllables(c.text), 0);
  assert.ok(total >= 1700 && total <= 2300, `total syllables ${total}`);
});
test('eighteen readers: every role speaks, and everyone reads the last line together', () => {
  const speakers = Object.keys(ROLES).filter((k) => k !== 'all');
  assert.equal(speakers.length, 18);
  for (const k of speakers) assert.ok(CUES.some((c) => c.role === k), `${k} has no lines`);
  assert.equal(CUES.at(-1).role, 'all');
});
test('time bar places point at real subtitles and real eras, in order', () => {
  PLACES.forEach((p, i) => {
    assert.ok(CUES.some((c) => c.n === p.cue), `place ${p.caption}`);
    assert.ok(ERAS[p.era], `era ${p.era}`);
    if (i) assert.ok(p.cue > PLACES[i - 1].cue && p.era >= PLACES[i - 1].era);
  });
});
