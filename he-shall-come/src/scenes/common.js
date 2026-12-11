// Helpers shared by the scenes.
import { SCENES, CUES } from '../script.js';
import { el, r1, r2, tf, op } from '../svg.js';
import { POSES, setArms } from '../art/figures.js';
import { nameTag, speechBubble } from '../art/tags.js';
import { seg, smooth, lerp } from '../easing.js';

/**
 * Start/end of each subtitle in a scene, in seconds from the scene's start. Beats hang off these
 * by position ("the fourth subtitle of this scene"). The list is padded with its last entry so that
 * a scene never fails to draw if a row is removed from the script; `count` is the real number, and
 * tests/scenes.test.js fails when it changes so the choreography gets checked.
 */
export function cueTimes(sceneId) {
  const scene = SCENES[sceneId - 1];
  const times = CUES.filter((c) => c.start >= scene.start && c.start < scene.end).map((c) => ({ start: c.start - scene.start, end: c.end - scene.start, role: c.role }));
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

/** The role whose subtitle is showing at scene time t, or null between subtitles. */
export function speakerAt(cues, t) {
  for (let i = 0; i < cues.count; i++) if (t >= cues[i].start && t < cues[i].end) return cues[i].role;
  return null;
}

/**
 * Name tags and voice marks for a set's characters: list of [figure, label, role?].
 * Returns update(t, cues): the speaker's tag lifts and turns gold, and a paper speech bubble pops up by the mouth.
 */
export function actors(fx, list) {
  const items = list.map(([fig, label, role]) => {
    const layer = fig.g.parentNode;
    const tag = nameTag(layer, fx, { x: fig.x, top: fig.top, label, s: fig.s });
    const voice = role ? speechBubble(layer, fx, fig) : null;
    return { tag, voice, role, on: 0 };
  });
  return (t, cues) => {
    // ease each speaker's glow in and out around their lines
    for (const it of items) {
      if (!it.role) continue;
      const near = cues.slice(0, cues.count).filter((c) => c.role === it.role);
      let level = 0;
      for (const c of near) level = Math.max(level, Math.min(smooth(seg(t, c.start - 0.3, c.start + 0.2)), 1 - smooth(seg(t, c.end, c.end + 0.5))));
      op(it.voice.g, level);
      const grow = 0.3 + 0.7 * smooth(Math.min(1, level * 1.4));
      it.voice.pop.setAttribute('transform', `translate(6 -2) scale(${grow.toFixed(3)}) translate(-6 2)`);
      const sc = 1 + 0.14 * level, lift = -6 * level * it.tag.k;
      it.tag.card.setAttribute('transform', `translate(0 ${lift.toFixed(1)}) scale(${sc.toFixed(3)})`);
      it.tag.body.setAttribute('fill', level > 0.5 ? '#ffe39a' : '#f3ead6');
    }
  };
}

/** Fade a whole set in or out; fully hidden sets are taken out of rendering. */
export function show(node, v) {
  op(node, v);
  node.style.display = v <= 0.001 ? 'none' : '';
}
