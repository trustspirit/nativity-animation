// The time bar along the bottom of the picture and the place caption in the top corner.
// Both follow PLACES in the script: from a place's subtitle on, the marker glides to its era.
import { ERAS, PLACES, CUES, DURATION, FINALE } from './script.js';
import { el, r1, op, tf, C } from './svg.js';
import { makeFx } from './art/paper.js';
import { seg, smooth, lerp } from './easing.js';

const X0 = 110, X1 = 1490, Y = 852, GLIDE = 1.6, CAPTION = 7;
const LEAD = 1;   // the bar moves a moment before the subtitle that names the new time
const starts = PLACES.map((p) => CUES.find((c) => c.n === p.cue).start - LEAD);

export function buildTimebar(root) {
  const fx = makeFx(root);
  const bar = el('g', {}, root);
  el('path', { d: `M${X0 - 34},${Y - 20} L${X1 + 30},${Y - 24} L${X1 + 32},${Y + 22} L${X0 - 32},${Y + 26}Z`, fill: C.cream, filter: fx.lift, opacity: 0.95 }, bar);
  el('line', { x1: X0, y1: Y, x2: X1, y2: Y, stroke: C.stone, 'stroke-width': 3, 'stroke-linecap': 'round' }, bar);
  const marker = el('g', {}, bar);
  const pill = el('rect', { x: -40, y: -16, width: 80, height: 32, rx: 5, fill: C.brick, filter: fx.far }, marker);
  const labels = ERAS.map(([label, at]) => {
    const x = X0 + at * (X1 - X0), w = label.length * 16 + 20;
    const g = el('g', { transform: `translate(${r1(x)},${Y})` }, bar);
    const chip = el('rect', { x: -w / 2, y: -14, width: w, height: 28, rx: 4, fill: C.cream }, g);
    const text = el('text', { y: 7, 'text-anchor': 'middle', 'font-family': 'Gowun Dodum', 'font-size': 19, fill: '#6b5e4c' }, g);
    text.textContent = label;
    return { chip, text, w };
  });
  // marker sits under the labels so the active label can turn white on it
  bar.insertBefore(marker, labels[0].chip.parentNode);

  const caption = el('g', {}, root);
  const tag = el('path', { fill: C.cream, filter: fx.lift }, caption);
  const ctext = el('text', { x: 64, y: 82, 'font-family': 'Gowun Batang', 'font-weight': 700, 'font-size': 30, fill: '#4a3f33' }, caption);

  let shownCaption = null;
  return function update(t) {
    let i = starts.findLastIndex((s) => t >= s);
    // the bar steps aside for the finale
    op(bar, Math.min(smooth(seg(t, starts[0] - 1, starts[0])), 1 - smooth(seg(t, DURATION - FINALE, DURATION - FINALE + 1.5))));
    if (i < 0) { op(caption, 0); return; }
    const from = i > 0 ? ERAS[PLACES[i - 1].era][1] : ERAS[PLACES[0].era][1];
    const at = lerp(from, ERAS[PLACES[i].era][1], smooth(seg(t, starts[i], starts[i] + GLIDE)));
    tf(marker, `translate(${r1(X0 + at * (X1 - X0))},${Y})`);
    const w = labels[PLACES[i].era].w + 8;
    pill.setAttribute('x', -w / 2); pill.setAttribute('width', w);
    labels.forEach((l, k) => {
      const on = k === PLACES[i].era;
      l.text.setAttribute('fill', on ? C.white : '#6b5e4c');
      l.chip.setAttribute('opacity', on ? 0 : 1);
    });
    const cap = PLACES[i].caption;
    if (cap !== shownCaption) {
      shownCaption = cap;
      ctext.textContent = cap;
      const w = ctext.getComputedTextLength?.() || cap.length * 26;
      tag.setAttribute('d', `M40,46 L${r1(88 + w)},42 L${r1(94 + w)},98 L44,102Z`);
    }
    const age = t - starts[i];
    op(caption, Math.min(smooth(seg(age, 0.2, 1)), 1 - smooth(seg(age, CAPTION - 1, CAPTION))));
  };
}
