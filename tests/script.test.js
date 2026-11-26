import test from 'node:test';
import assert from 'node:assert/strict';
import * as script from '../src/script.js';
import { validateScript } from '../src/timeline.js';

test('the real script is valid', () => assert.deepEqual(validateScript(script), []));
test('the film is 600 seconds in nine scenes', () => {
  assert.equal(script.DURATION, 600); assert.equal(script.SCENES.length, 9);
  assert.deepEqual(script.SCENES.map(s => s.start), [0, 70, 140, 205, 280, 365, 430, 485, 560]);
  assert.equal(script.SCENES.at(-1).end, 600);
});
