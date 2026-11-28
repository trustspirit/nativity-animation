import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneAt, cueAt, nextCueAfter, prevCue, cueStart, cueByNumber, syllables, validateScript, toSrt } from '../src/timeline.js';

const SCENES = [{ id: 1, key: 'a', title: 'A', start: 0, end: 10 }, { id: 2, key: 'b', title: 'B', start: 10, end: 20 }];
const ROLES = { narr1: { label: '해설 1', color: '#fff', reader: '' }, lord: { label: '주의 음성', color: '#fff', reader: '' } };
const good = () => ({
  DURATION: 20, SCENES, ROLES,
  CUES: [
    { n: 1, role: 'narr1', start: 1, end: 4, text: '가나다라마바사' },
    { n: 2, role: 'narr1', start: 5, end: 9, text: '가나다라\n마바사아' },
    { n: 3, role: 'lord', start: 11, end: 15, text: '가나다라', source: '제3니파이 1:13', verified: false },
  ],
});
const errs = (mut) => { const d = good(); mut(d); return validateScript(d); };

test('sceneAt resolves the first scene at 0', () => assert.equal(sceneAt(0).scene.id, 1));
test('a boundary time belongs to the later scene', () => { const s = sceneAt(40); assert.equal(s.scene.id, 2); assert.equal(s.localT, 0); });
test('the end of the film is the last scene, fully progressed', () => { const s = sceneAt(660); assert.equal(s.scene.id, 6); assert.equal(s.progress, 1); });
test('out-of-range times clamp instead of throwing', () => { assert.equal(sceneAt(-5).scene.id, 1); assert.equal(sceneAt(999).scene.id, 6); });
test('cueAt returns null in a gap and the cue inside it', () => {
  const c = good().CUES; assert.equal(cueAt(4.5, c), null); assert.equal(cueAt(2, c).n, 1); assert.equal(cueAt(4, c), null);
});
test('nextCueAfter and prevCue find neighbours', () => {
  const c = good().CUES; assert.equal(nextCueAfter(2, c).n, 2); assert.equal(nextCueAfter(16, c), null); assert.equal(prevCue(6, c).n, 1); assert.equal(prevCue(0.5, c), null);
});
test('cueStart returns the start and throws on an unknown number', () => {
  const c = good().CUES; assert.equal(cueStart(2, c), 5); assert.equal(cueByNumber(3, c).role, 'lord'); assert.throws(() => cueStart(99, c), /99/);
});
test('syllables counts Hangul syllables only', () => assert.equal(syllables('맏아들을 낳아'), 6));
test('toSrt formats times and keeps line breaks', () => {
  assert.equal(toSrt([{ n: 1, start: 6, end: 13.5, text: '가\n나' }]), '1\n00:00:06,000 --> 00:00:13,500\n가\n나\n');
});

test('a valid script has no errors', () => assert.deepEqual(validateScript(good()), []));
test('overlap is reported with the cue number', () => assert.match(errs(d => { d.CUES[1].start = 3.5; }).join('|'), /cue 2/));
test('a gap under 0.6 s is reported', () => assert.match(errs(d => { d.CUES[1].start = 4.3; }).join('|'), /cue 2.*gap/));
test('a cue too short for its syllables is reported', () => assert.match(errs(d => { d.CUES[0].end = 2; }).join('|'), /cue 1.*pace/));
test('an unknown role is reported', () => assert.match(errs(d => { d.CUES[0].role = 'nobody'; }).join('|'), /cue 1.*role/));
test('more than two lines is reported', () => assert.match(errs(d => { d.CUES[1].text = '가\n나\n다'; }).join('|'), /cue 2.*lines/));
test('a line over 24 characters is reported', () => assert.match(errs(d => { d.CUES[0].text = '가'.repeat(25); d.CUES[0].end = 4.4; d.CUES[0].start = 0; d.CUES[0].end = 4.4; }).join('|'), /cue 1.*long/));
test('a cue outside its scene is reported', () => assert.match(errs(d => { d.CUES[1].end = 10.5; d.CUES[2].start = 11.2; }).join('|'), /cue 2.*scene/));
test('scenes that are not contiguous are reported', () => assert.match(errs(d => { d.SCENES = [SCENES[0], { ...SCENES[1], start: 11 }]; }).join('|'), /scene/));
test('a scripture cue without a verified flag is reported', () => assert.match(errs(d => { delete d.CUES[2].verified; }).join('|'), /cue 3.*verified/));
test('a lord cue without a source is reported', () => assert.match(errs(d => { delete d.CUES[2].source; delete d.CUES[2].verified; }).join('|'), /cue 3.*source/));
test('a script over the syllable budget is reported', () => assert.match(errs(d => { d.CUES[0].text = '가'.repeat(12) + '\n' + '가'.repeat(12); d.syllableBudget = 20; }).join('|'), /budget/));

// ---- findings from the final review ----
import { cueStep } from '../src/timeline.js';

test('stepping back from a cue we just jumped to lands on the cue before it, not two back', () => {
  const c = good().CUES;                       // cues start at 1, 5, 11
  const parked = c[1].start - 2;               // where a jump to cue 2 leaves the playhead
  assert.equal(cueStep(parked, -1, c, 2).n, 1);
  assert.equal(cueStep(parked, +1, c, 2).n, 3);
});
test('stepping from inside a cue goes to its neighbours', () => {
  const c = good().CUES;
  assert.equal(cueStep(6, +1, c, 2).n, 3);
  assert.equal(cueStep(6, -1, c, 2).n, 1);
});
test('stepping past either end stays on the first or last cue', () => {
  const c = good().CUES;
  assert.equal(cueStep(0, -1, c, 2).n, 1);
  assert.equal(cueStep(19, +1, c, 2).n, 3);
});
test('a quotation with no words is reported', () => assert.match(errs(d => { d.CUES[2].text = ''; }).join('|'), /cue 3.*empty/));
test('words of the Lord interrupted by another speaker are reported', () => {
  const found = errs(d => { d.CUES[0].role = 'lord'; d.CUES[0].source = 's'; d.CUES[0].verified = true; });   // lord, narrator, lord
  assert.match(found.join('|'), /Lord.*interrupted/);
});
