import test from 'node:test';
import assert from 'node:assert/strict';
import * as script from '../src/script.js';
import { validateScript } from '../src/timeline.js';

test('the real script is valid', () => assert.deepEqual(validateScript(script), []));
test('the film is whole film in six scenes', () => {
  assert.equal(script.DURATION, 735); assert.equal(script.SCENES.length, 6);
  assert.deepEqual(script.SCENES.map(s => s.start), [0, 40, 140, 340, 510, 635]);
  assert.equal(script.SCENES.at(-1).end, 735);
});
