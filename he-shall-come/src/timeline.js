// Pure timeline logic: which scene and which subtitle belong to a moment, and script validation.
import { DURATION, SCENES, CUES } from './script.js';

const SYLLABLES_PER_SECOND = 4;
const MIN_GAP = 0.6;
const MAX_LINES = 2;
const MAX_LINE_LENGTH = 24;
const DEFAULT_SYLLABLE_BUDGET = 1800;
const EPS = 1e-6;

export function sceneAt(t, scenes = SCENES) {
  const end = scenes[scenes.length - 1].end;
  const time = Math.max(0, Math.min(end, t));
  let index = scenes.findIndex((s) => time >= s.start && time < s.end);
  if (index < 0) index = scenes.length - 1;
  const scene = scenes[index];
  const duration = scene.end - scene.start;
  const localT = time - scene.start;
  return { scene, index, localT, duration, progress: localT / duration };
}

export const cueAt = (t, cues = CUES) => cues.find((c) => t >= c.start && t < c.end) ?? null;
export const nextCueAfter = (t, cues = CUES) => cues.find((c) => c.start > t) ?? null;
export const prevCue = (t, cues = CUES) => cues.findLast((c) => c.end <= t) ?? null;
export const cueByNumber = (n, cues = CUES) => {
  const cue = cues.find((c) => c.n === n);
  if (!cue) throw new Error(`No cue numbered ${n}`);
  return cue;
};
export const cueStart = (n, cues = CUES) => cueByNumber(n, cues).start;

/**
 * The cue to jump to when stepping one subtitle forward (+1) or back (−1).
 * A jump parks the playhead `preRoll` seconds before a cue, so "where we are" is the last cue whose
 * run-up has begun — otherwise stepping back from a fresh jump would skip a cue.
 */
export function cueStep(t, direction, cues = CUES, preRoll = 0) {
  const here = cues.findLastIndex((c) => c.start - preRoll <= t + EPS);
  const target = Math.max(0, Math.min(cues.length - 1, here + direction));
  return cues[target] ?? null;
}

/** Number of Hangul syllable blocks — the unit a reader's pace is measured in. */
export const syllables = (text) => [...text].filter((ch) => ch >= '가' && ch <= '힣').length;

export function validateScript({ DURATION: duration, SCENES: scenes, ROLES: roles, CUES: cues, syllableBudget = DEFAULT_SYLLABLE_BUDGET }) {
  const errors = [];
  scenes.forEach((s, i) => {
    const expected = i === 0 ? 0 : scenes[i - 1].end;
    if (s.start !== expected) errors.push(`scene ${s.id}: starts at ${s.start}, expected ${expected}`);
  });
  if (scenes[scenes.length - 1].end !== duration) errors.push(`scene ${scenes.at(-1).id}: must end at ${duration}`);

  let total = 0;
  cues.forEach((c, i) => {
    const tag = `cue ${c.n}`;
    const count = syllables(c.text);
    total += count;
    if (!roles[c.role]) errors.push(`${tag}: unknown role "${c.role}"`);
    const lines = c.text.split('\n');
    if (lines.length > MAX_LINES) errors.push(`${tag}: too many lines (${lines.length})`);
    if (lines.some((l) => l.length > MAX_LINE_LENGTH)) errors.push(`${tag}: line too long (over ${MAX_LINE_LENGTH})`);
    if (c.end - c.start + EPS < count / SYLLABLES_PER_SECOND) errors.push(`${tag}: pace too fast (${count} syllables in ${(c.end - c.start).toFixed(1)}s)`);
    const prev = cues[i - 1];
    if (prev) {
      if (c.start < prev.end - EPS) errors.push(`${tag}: overlaps cue ${prev.n}`);
      else if (c.start - prev.end + EPS < MIN_GAP) errors.push(`${tag}: gap after cue ${prev.n} is under ${MIN_GAP}s`);
    }
    const scene = scenes.find((s) => c.start >= s.start && c.start < s.end);
    if (!scene || c.end > scene.end + EPS) errors.push(`${tag}: runs outside its scene`);
    if (c.source !== undefined && typeof c.verified !== 'boolean') errors.push(`${tag}: scripture cue needs a verified flag`);
    if (c.role === 'lord' && !c.source) errors.push(`${tag}: words of the Lord need a scripture source`);
    if (!c.text.trim()) errors.push(`${tag}: empty text`);
  });
  // the Lord's words are one verse split across cues: nothing may come between them
  const lord = cues.map((c, i) => (c.role === 'lord' ? i : -1)).filter((i) => i >= 0);
  if (lord.length && lord.at(-1) - lord[0] + 1 !== lord.length) errors.push('words of the Lord are interrupted by another speaker');
  if (total > syllableBudget) errors.push(`script is over budget: ${total} syllables (limit ${syllableBudget})`);
  return errors;
}

const stamp = (s) => {
  const ms = Math.round(s * 1000);
  const p = (v, n = 2) => String(v).padStart(n, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
export const toSrt = (cues) => cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join('\n');

export { DURATION };

/** How long a line has on screen, which is how long the reading should take: "6.5초". */
export const seconds = (cue) => `${(Math.round((cue.end - cue.start) * 10) / 10).toFixed(1)}초`;
