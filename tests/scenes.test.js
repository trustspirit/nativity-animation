import test from 'node:test';
import assert from 'node:assert/strict';
import { cueTimes } from '../src/scenes/common.js';

// Scenes hang their action on "the nth subtitle of this scene". If rows are added to or removed
// from NARRATION, this test fails so the scene files get a look before the film is shown.
const EXPECTED = { 1: 8, 2: 8, 3: 5, 4: 6, 5: 12, 6: 9, 7: 7, 8: 10, 9: 3 };

test('each scene still has the number of subtitles its choreography was written for', () => {
  for (const [id, count] of Object.entries(EXPECTED)) {
    assert.equal(cueTimes(Number(id)).count, count, `scene ${id}: update the cue indexes in src/scenes/scene${id}.js, then this number`);
  }
});
test('asking for a subtitle a scene does not have never throws: it falls back to the last one', () => {
  const cues = cueTimes(9);
  assert.deepEqual(cues[40], cues[cues.count - 1]);
  assert.equal(typeof cues[40].start, 'number');
});
