// Name tags that hang above a character, and the little sound waves shown while they speak.
import { el, shade, C } from '../svg.js';

/** A paper luggage tag on a string above the head. Swings gently; returns { g, card, sway }. */
export function nameTag(parent, fx, { x, top, label, s = 1 }) {
  const k = Math.max(0.75, Math.min(1.1, s));
  const w = label.length * 22 * k + 34 * k, h = 38 * k, y = top - 46 * k;
  const g = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, parent);
  const sway = el('g', {}, g);
  el('animateTransform', { attributeName: 'transform', type: 'rotate', values: '-3 0 -18;3 0 -18;-3 0 -18', dur: `${(3.2 + (label.length % 3) * 0.4).toFixed(1)}s`, repeatCount: 'indefinite' }, sway);
  el('path', { d: `M0,${-18 * k} L0,${-2 * k}`, stroke: shade(C.wood, 10), 'stroke-width': 2, 'stroke-linecap': 'round' }, sway);
  const card = el('g', { filter: fx.far }, sway);
  const body = el('path', { d: `M${-w / 2 + 10 * k},0 L${w / 2},0 L${w / 2},${h} L${-w / 2 + 10 * k},${h} L${-w / 2},${h / 2}Z`, fill: C.cream }, card);
  el('circle', { cx: -w / 2 + 12 * k, cy: h / 2, r: 4 * k, fill: shade(C.cream, -40) }, card);
  const text = el('text', { x: 6 * k, y: h * 0.7, 'text-anchor': 'middle', 'font-family': 'Gowun Dodum', 'font-size': 22 * k, fill: '#4a3f33' }, card);
  text.textContent = label;
  // string runs from the tag down to the head
  el('path', { d: `M0,${h} L0,${46 * k - 4}`, stroke: shade(C.wood, 10), 'stroke-width': 1.6, 'stroke-dasharray': '3 3', opacity: 0.7 }, g);
  return { g, card, body, text, k, w, h };
}

/** Three curved sound waves in front of the mouth; they ripple outward on the film clock. */
export function voiceMarks(parent, { mouth, face = 1, s = 1 }) {
  const k = Math.max(0.8, s);
  const g = el('g', { transform: `translate(${mouth[0].toFixed(1)} ${mouth[1].toFixed(1)}) scale(${face * k} ${k})`, opacity: 0 }, parent);
  [12, 22, 32].forEach((r, i) => {
    const arc = el('path', { d: `M${r * 0.55},${-r * 0.75} Q${r * 1.15},0 ${r * 0.55},${r * 0.75}`, stroke: C.white, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('path', { d: arc.getAttribute('d'), stroke: '#2a2018', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', opacity: 0.35 }, g).after(arc);
    el('animate', { attributeName: 'opacity', values: '0.15;1;0.15', dur: '1.1s', begin: `${(i * 0.22).toFixed(2)}s`, repeatCount: 'indefinite' }, arc);
  });
  return g;
}
