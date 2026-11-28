import test from 'node:test';
import assert from 'node:assert/strict';
import { cueTimes } from '../src/scenes/common.js';

// Scenes hang their action on "the nth subtitle of this scene". If rows are added to or removed
// from NARRATION, this test fails so the scene files get a look before the film is shown.
const EXPECTED = { 1: 3, 2: 13, 3: 26, 4: 21, 5: 18, 6: 11 };

test('each scene still has the number of subtitles its choreography was written for', () => {
  for (const [id, count] of Object.entries(EXPECTED)) {
    assert.equal(cueTimes(Number(id)).count, count, `scene ${id}: update the cue indexes in src/scenes/scene${id}.js, then this number`);
  }
});
test('asking for a subtitle a scene does not have never throws: it falls back to the last one', () => {
  const cues = cueTimes(6);
  assert.deepEqual(cues[40], cues[cues.count - 1]);
  assert.equal(typeof cues[40].start, 'number');
});
