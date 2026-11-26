// Helpers shared by the scenes.
import { SCENES, CUES } from '../script.js';
import { el, r1, r2, tf } from '../svg.js';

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
  tf(node, `translate(${cx} ${cy}) scale(${r2(z * 100) / 100}) translate(${r1(-cx - x * depth)} ${r1(-cy - y * depth)})`);
}

/** Centered text drawn in the film itself (title cards). */
export function card(parent, { y = 420, size = 76, text, fill = '#fff6dc', weight = 800, spacing = '0.06em' }) {
  const node = el('text', { x: 800, y, 'text-anchor': 'middle', 'font-size': size, fill, 'font-family': "'Nanum Myeongjo', serif", 'font-weight': weight, 'letter-spacing': spacing, opacity: 0 }, parent);
  node.textContent = text;
  return node;
}

/** Move a figure built by the art functions: they bake position into the node's transform. */
export function place(part, x, y, scale, flip = false) {
  tf(part.node, `translate(${r1(x)} ${r1(y)}) scale(${flip ? -scale : scale} ${scale})`);
}
