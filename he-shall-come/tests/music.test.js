import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutTracks, duckWindows, musicLevel, DUCK } from '../src/music.js';
import { CUES } from '../src/script.js';

test('whole tracks are laid end to end so the last one finishes exactly with the film', () => {
  const plan = layoutTracks([151.9, 150.44, 131.63, 173.95], 600);
  assert.equal(plan.starts[0], 0);
  assert.ok(Math.abs(plan.starts[3] + 173.95 - 600) < 1e-6);
});
test('the spare time is shared equally between the joins as overlap', () => {
  const plan = layoutTracks([151.9, 150.44, 131.63, 173.95], 600);
  assert.ok(Math.abs(plan.overlap - (607.92 - 600) / 3) < 1e-6);
  for (let i = 1; i < 4; i++) assert.ok(Math.abs(plan.starts[i - 1] + [151.9, 150.44, 131.63][i - 1] - plan.starts[i] - plan.overlap) < 1e-6);
});
test('music that is too short for the film, or far too long, is refused rather than badly stretched', () => {
  assert.throws(() => layoutTracks([100, 100], 600), /short/);
  assert.throws(() => layoutTracks([400, 400], 600), /long/);
});
test('a single track must simply cover the film', () => {
  assert.deepEqual(layoutTracks([600], 600).starts, [0]);
});

// ---- the recordings end in several seconds of silence, so the real music is shorter than the film ----
test('when the pieces are a little short, the spare time becomes an equal pause between them', () => {
  const plan = layoutTracks([146, 146, 126.5, 169.3], 600, { lead: 2.5, trail: 2 });
  assert.equal(plan.starts[0], 2.5);
  assert.ok(Math.abs(plan.starts[3] + 169.3 - 598) < 1e-6);
  assert.ok(plan.overlap < 0 && plan.overlap > -3, `pause of ${-plan.overlap}s`);
});
test('a pause too long to feel like a breath between pieces is refused', () => {
  assert.throws(() => layoutTracks([140, 140, 140, 140], 600), /short/);
});

// ---- streaming: which recording, and where in it, belongs to a moment of the film ----
import { musicAt, PLAN, TRACKS } from '../src/music.js';
import { DURATION } from '../src/script.js';

test('the plan covers the film with the three choir pieces, a breath apart', () => {
  assert.equal(PLAN.starts.length, TRACKS.length);
  assert.equal(PLAN.starts[0], 2.5);
  assert.ok(Math.abs(PLAN.starts.at(-1) + TRACKS.at(-1).length - (DURATION - 2)) < 1e-6);
  assert.ok(PLAN.overlap < 0 && PLAN.overlap > -5);
});
test('before the music begins and after it ends there is nothing to play', () => {
  assert.equal(musicAt(0).index, -1);
  assert.equal(musicAt(DURATION - 0.5).index, -1);
});
test('inside a piece we get that piece and how far into it we are', () => {
  const at = musicAt(PLAN.starts[1] + 30);
  assert.equal(at.index, 1);
  assert.ok(Math.abs(at.offset - 30) < 1e-6);
});
test('in the pause between two pieces nothing plays, and the next piece is named so it can be made ready', () => {
  const pause = PLAN.starts[0] + TRACKS[0].length + 0.5;
  assert.deepEqual(musicAt(pause), { index: -1, offset: 0, next: 1 });
  assert.equal(musicAt(0).next, 0);
});

test('the music dips under every spoken line and comes back in the pauses', () => {
  const w = duckWindows();
  for (const c of CUES) assert.equal(musicLevel((c.start + c.end) / 2, w), DUCK.level);
  assert.equal(musicLevel(0, w), 1);                       // before anyone speaks
  // a long pause between lines lets the choir come back up fully
  const gaps = w.slice(1).map(([from], i) => [w[i][1], from]).filter(([a, b]) => b - a > DUCK.release + DUCK.attack + 0.5);
  assert.ok(gaps.length > 0);
  for (const [a, b] of gaps) assert.equal(musicLevel((a + DUCK.release + b - DUCK.attack) / 2, w), 1);
});
test('lines close together share one dip instead of bobbing in the breaths between them', () => {
  const w = duckWindows([{ start: 1, end: 3 }, { start: 4, end: 6 }, { start: 12, end: 14 }]);
  assert.deepEqual(w, [[1, 6], [12, 14]]);
  assert.equal(musicLevel(3.5, w), DUCK.level);
  assert.ok(musicLevel(0.8, w) < 1 && musicLevel(0.8, w) > DUCK.level);   // easing in just before a line
});
