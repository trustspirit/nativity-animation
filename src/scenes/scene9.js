// Scene 9 — the Light of the world. Back at the manger with those who came; the light from it
// grows until it fills the frame, and the closing words stand in it.
import { el, op, tf, r1 } from '../svg.js';
import { seg, smooth, lerp } from '../easing.js';
import { CLOSING } from '../script.js';
import { cueTimes, card } from './common.js';
import { mangerTableau } from './tableau.js';

export function build(root, ctx) {
  const cues = cueTimes(9);
  const tableau = mangerTableau(ctx, root, { visitors: true });
  const flood = el('circle', { cx: 815, cy: 628, r: 100, opacity: 0,
    fill: ctx.gradient('radial', {}, [[0, '#ffffff', 1], [0.45, '#fff6d6', 1], [0.8, '#ffe2a0', 0.9], [1, '#ffcf7a', 0]]) }, root);
  const wash = el('rect', { x: -100, y: -100, width: 1800, height: 1100, fill: '#fff6d6', opacity: 0 }, root);
  const title = card(root, { y: 430, size: 96, text: CLOSING.title, fill: '#3a2408' });
  const source = card(root, { y: 500, size: 30, text: CLOSING.source, fill: '#8a5a1a', weight: 700, spacing: '0.3em' });
  const credit = card(root, { y: 610, size: 30, text: CLOSING.credit, fill: '#5a3a10', weight: 700, spacing: '0.2em' });

  const swell = cues[2].end + 0.5;
  return (t, duration) => {
    const grow = smooth(seg(t, swell - 4, swell + 3.5));
    tableau(t, { zoom: lerp(1.1, 1, smooth(seg(t, 0, swell))), glow: 1 + 0.6 * grow });
    op(flood, grow > 0 ? 1 : 0); tf(flood, `translate(815 628) scale(${r1(1 + 22 * grow * grow)}) translate(-815 -628)`);
    op(wash, smooth(seg(t, swell + 0.5, swell + 3.5)));
    const words = smooth(seg(t, swell + 2.6, swell + 4.6)) * (1 - smooth(seg(t, duration - 3.2, duration - 1.6)));
    op(title, words); op(source, words); op(credit, CLOSING.credit ? words : 0);
    tf(title, `translate(0 ${r1(12 * (1 - words))})`);
  };
}
