import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp, lerp, seg, smooth, pulse, wave } from '../src/easing.js';

test('seg maps the middle of a range to 0.5', () => assert.equal(seg(5, 0, 10), 0.5));
test('seg clamps outside the range', () => { assert.equal(seg(-1, 0, 10), 0); assert.equal(seg(11, 0, 10), 1); });
test('smooth keeps the endpoints and the midpoint', () => { assert.equal(smooth(0), 0); assert.equal(smooth(1), 1); assert.equal(smooth(0.5), 0.5); });
test('pulse is 0 outside its window and 1 in the middle', () => {
  assert.equal(pulse(0, 2, 8, 1), 0); assert.equal(pulse(9, 2, 8, 1), 0); assert.equal(pulse(5, 2, 8, 1), 1);
});
test('clamp and lerp behave', () => { assert.equal(clamp(2), 1); assert.equal(clamp(-2), 0); assert.equal(lerp(10, 20, 0.25), 12.5); });
test('wave stays within [-1, 1] and starts at 0', () => { assert.equal(wave(0, 4), 0); assert.ok(Math.abs(wave(1, 4) - 1) < 1e-9); });
