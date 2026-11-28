// Helpers shared by the scenes.
import { SCENES, CUES } from '../script.js';
import { el, r1, r2, tf, op } from '../svg.js';
import { POSES, setArms } from '../art/figures.js';
import { seg, smooth, lerp } from '../easing.js';

/**
 * Start/end of each subtitle in a scene, in seconds from the scene's start. Beats hang off these
 * by position ("the fourth subtitle of this scene"). The list is padded with its last entry so that
 * a scene never fails to draw if a row is removed from the script; `count` is the real number, and
 * tests/scenes.test.js fails when it changes so the choreography gets checked.
 */
export function cueTimes(sceneId) {
  const scene = SCENES[sceneId - 1];
  const times = CUES.filter((c) => c.start >= scene.start && c.start < scene.end).map((c) => ({ start: c.start - scene.start, end: c.end - scene.start }));
  const count = times.length, last = times[count - 1] ?? { start: 0, end: 0 };
  while (times.length < 48) times.push(last);
  times.count = count;
  return times;
}

export const layer = (parent, attrs = {}) => el('g', attrs, parent);

/**
 * Camera for a parallax layer. `depth` 0 = infinitely far (does not move), 1 = the plane of the play.
 * The camera looks at (x, y) offset from the home view and zooms about (cx, cy).
 */
export function look(node, depth, { x = 0, y = 0, zoom = 1, cx = 800, cy = 600 } = {}) {
  const z = 1 + (zoom - 1) * depth;
  tf(node, `translate(${cx} ${cy}) scale(${r2(z * 1000) / 1000}) translate(${r1(-cx - x * depth)} ${r1(-cy - y * depth)})`);
}

/** Point the camera at all layers of a set at once: { sky: 0, far: 0.3, mid: 0.7, near: 1 }. */
export function shoot(layers, depths, cam) {
  for (const key in depths) if (layers[key]) look(layers[key], depths[key], cam);
}

/** Interpolate camera keys [[t, {x, y, zoom}], ...] with smooth easing between neighbours. */
export function camAt(keys, t) {
  let i = keys.findLastIndex(([k]) => t >= k);
  if (i < 0) return { ...keys[0][1] };
  if (i === keys.length - 1) return { ...keys[i][1] };
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], u = smooth(seg(t, t0, t1));
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = lerp(a[k] ?? (k === 'zoom' ? 1 : 0), b[k] ?? (k === 'zoom' ? 1 : 0), u);
  return out;
}

/** Drive a figure's arms through pose keys [[t, 'raise1'], ...], easing over `ease` seconds at each change. */
export function poseAt(fig, keys, t, ease = 0.9) {
  let i = keys.findLastIndex(([k]) => t >= k);
  if (i < 0) i = 0;
  const now = POSES[keys[i][1]], before = POSES[keys[Math.max(0, i - 1)][1]];
  const u = i === 0 ? 1 : smooth(seg(t, keys[i][0], keys[i][0] + ease));
  setArms(fig, lerp(before[0], now[0], u), lerp(before[1], now[1], u));
}

/** Pop a node in: grows from `scale0` with a little overshoot, about (x, y). */
export function pop(node, t, at, x, y, { dur = 0.7, scale0 = 0.2 } = {}) {
  const u = seg(t, at, at + dur);
  const back = 1.7, e = u === 0 ? 0 : 1 + (back + 1) * Math.pow(u - 1, 3) + back * Math.pow(u - 1, 2);
  const s = lerp(scale0, 1, e);
  tf(node, `translate(${x} ${y}) scale(${r2(s * 100) / 100}) translate(${-x} ${-y})`);
  op(node, smooth(seg(t, at, at + dur * 0.4)));
}

/** Centered text drawn in the film itself (title cards). */
export function card(parent, { y = 420, size = 76, text, fill = '#fff6dc', weight = 700, spacing = '0.06em', stroke }) {
  const node = el('text', { x: 800, y, 'text-anchor': 'middle', 'font-size': size, fill, 'font-family': "'Gowun Batang', serif", 'font-weight': weight, 'letter-spacing': spacing, opacity: 0,
    stroke, 'stroke-width': stroke ? 8 : undefined, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, parent);
  node.textContent = text;
  return node;
}
