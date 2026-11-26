import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutTracks } from '../src/music.js';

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
