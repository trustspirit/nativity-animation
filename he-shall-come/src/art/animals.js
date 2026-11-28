// Cut-paper animals. Feet at (0,0), facing right.
import { el, shade, placed, C } from '../svg.js';

const eye = (g, cx, cy, r = 3.2) => el('circle', { cx, cy, r, fill: '#1e1814' }, g);
const legs = (g, xs, top, w, color, hoof) => xs.forEach((x, i) => {
  el('path', { d: `M${x - w / 2},${top} L${x + w / 2},${top} L${x + w / 2 - 1},-2 L${x - w / 2 + 1},-2Z`, fill: i % 2 ? shade(color, -14) : color }, g);
  if (hoof) el('rect', { x: x - w / 2, y: -7, width: w, height: 7, rx: 2, fill: hoof }, g);
});

export function sheep(parent, fx, { wool = C.cream, head = '#3b342e', ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  legs(g, [-26, -12, 14, 26], -30, 7, head);
  el('circle', { cx: -44, cy: -48, r: 8, fill: shade(wool, -14) }, g);
  const puffs = [[-34, -42, 16], [-20, -56, 17], [0, -60, 18], [20, -56, 17], [34, -44, 16], [26, -30, 16], [6, -28, 18], [-14, -28, 17], [-30, -32, 15]];
  for (const [cx, cy, r] of puffs) el('circle', { cx, cy, r, fill: shade(wool, -10) }, g);
  el('ellipse', { cx: 0, cy: -44, rx: 40, ry: 22, fill: wool }, g);
  for (const [cx, cy, r] of [[-16, -54, 9], [8, -56, 10], [20, -40, 9], [-6, -36, 8]]) el('circle', { cx, cy, r, fill: shade(wool, 6) }, g);
  el('ellipse', { cx: 50, cy: -50, rx: 15, ry: 11, fill: head, transform: 'rotate(-18 50 -50)' }, g);
  el('ellipse', { cx: 38, cy: -58, rx: 10, ry: 4.5, fill: shade(head, -10), transform: 'rotate(32 38 -58)' }, g);
  el('circle', { cx: 40, cy: -62, r: 9, fill: wool }, g);
  eye(g, 54, -54, 2.6);
  return g;
}

export const lamb = (parent, fx, o) => sheep(parent, fx, { wool: C.white, ...o, s: (o.s || 1) * 0.62 });

export function donkey(parent, fx, { color = '#8d8a86', ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const light = '#ddd5c8';
  el('path', { d: 'M-50,-78 C-62,-70 -64,-50 -60,-36', stroke: color, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g);
  el('ellipse', { cx: -60, cy: -34, rx: 5, ry: 8, fill: '#3b342e' }, g);
  legs(g, [-38, -24, 28, 42], -64, 10, color, '#3b342e');
  el('path', { d: 'M-52,-74 C-54,-94 -30,-104 0,-102 C24,-102 42,-100 50,-88 L52,-66 C40,-56 -40,-54 -52,-74Z', fill: color }, g);
  el('path', { d: 'M-40,-62 C-10,-56 20,-56 44,-64 L46,-60 C20,-50 -10,-50 -40,-58Z', fill: light }, g);
  el('path', { d: 'M34,-96 C42,-114 52,-128 60,-136 L76,-124 C68,-110 58,-94 52,-80Z', fill: color }, g);
  el('path', { d: 'M38,-100 C44,-114 52,-126 58,-132 L54,-138 C46,-128 38,-114 32,-100Z', fill: '#4a4440' }, g);
  el('path', { d: 'M58,-148 L50,-182 L68,-150Z', fill: shade(color, -16) }, g);
  el('path', { d: 'M64,-146 L62,-182 L74,-146Z', fill: color }, g);
  el('path', { d: 'M54,-140 C64,-152 84,-146 98,-122 C102,-112 96,-104 86,-106 C76,-108 64,-116 56,-126Z', fill: color }, g);
  el('ellipse', { cx: 93, cy: -114, rx: 10, ry: 8, fill: light }, g);
  el('circle', { cx: 97, cy: -116, r: 1.8, fill: '#3b342e' }, g);
  eye(g, 74, -132);
  return g;
}

export function ox(parent, fx, { color = '#8a5a3a', ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  el('path', { d: 'M-60,-90 C-70,-80 -70,-60 -66,-44', stroke: color, 'stroke-width': 5, fill: 'none' }, g);
  legs(g, [-46, -30, 32, 48], -64, 15, color, '#2e2520');
  el('path', { d: 'M-62,-92 C-62,-110 -40,-114 0,-112 C36,-112 56,-108 62,-92 L64,-60 C50,-48 -50,-48 -64,-60Z', fill: color }, g);
  el('path', { d: 'M-30,-110 C-10,-118 20,-118 40,-110 C20,-104 -10,-104 -30,-110Z', fill: shade(color, 14) }, g);
  el('path', { d: 'M56,-106 C70,-114 88,-106 92,-86 C94,-72 86,-62 76,-64 C66,-66 58,-78 54,-94Z', fill: shade(color, -8) }, g);
  el('ellipse', { cx: 86, cy: -70, rx: 11, ry: 9, fill: '#d8c0a8' }, g);
  el('path', { d: 'M62,-108 C56,-126 64,-136 78,-134 C68,-128 66,-120 70,-108Z', fill: C.cream }, g);
  el('ellipse', { cx: 56, cy: -98, rx: 10, ry: 5, fill: shade(color, -20), transform: 'rotate(-20 56 -98)' }, g);
  eye(g, 74, -92);
  return g;
}

export function camel(parent, fx, { color = '#c69b62', blanket = C.robeRed, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  el('path', { d: 'M-56,-122 C-64,-110 -64,-96 -62,-86', stroke: color, 'stroke-width': 4, fill: 'none' }, g);
  legs(g, [-42, -28, 30, 44], -112, 10, color, shade(color, -40));
  for (const x of [-42, -28, 30, 44]) el('circle', { cx: x, cy: -56, r: 7, fill: shade(color, -10) }, g);
  el('path', { d: 'M-58,-120 C-58,-138 -38,-144 -22,-150 C-12,-180 18,-180 26,-152 C40,-148 56,-140 58,-122 C54,-106 -52,-104 -58,-120Z', fill: color }, g);
  if (blanket) {
    el('path', { d: 'M-30,-148 C-20,-172 16,-172 24,-150 L30,-112 L-34,-112Z', fill: blanket }, g);
    el('path', { d: 'M-34,-120 L30,-120 L30,-112 L-34,-112Z', fill: C.gold }, g);
  }
  el('path', { d: 'M46,-138 C66,-132 74,-152 76,-184 L94,-186 C94,-152 86,-120 54,-112Z', fill: color }, g);
  el('path', { d: 'M74,-194 C82,-204 104,-202 118,-188 C122,-180 116,-174 106,-176 L90,-176 C82,-178 72,-184 74,-194Z', fill: color }, g);
  el('ellipse', { cx: 78, cy: -198, rx: 5, ry: 8, fill: shade(color, -22) }, g);
  eye(g, 94, -192);
  return g;
}

export function dove(parent, fx, { color = C.white, ...o }) {
  const g = placed(parent, o, { filter: fx.far });
  el('path', { d: 'M-24,0 L-48,-10 L-46,10Z', fill: shade(color, -14) }, g);
  el('ellipse', { cx: 0, cy: 0, rx: 28, ry: 12, fill: color }, g);
  el('circle', { cx: 26, cy: -6, r: 10, fill: color }, g);
  el('path', { d: 'M34,-6 L44,-3 L34,-1Z', fill: C.ochre }, g);
  eye(g, 29, -8, 1.8);
  const wing = el('path', { d: 'M-8,-6 C-14,-44 8,-62 32,-56 C16,-40 8,-22 6,-4Z', fill: shade(color, -6) }, g);
  el('animateTransform', { attributeName: 'transform', type: 'rotate', values: '0 0 -4;28 0 -4;0 0 -4', dur: '0.9s', repeatCount: 'indefinite' }, wing);
  return g;
}

export function bird(parent, fx, { color = C.ink, ...o }) {
  const g = placed(parent, o);
  el('path', { d: 'M-16,0 Q-8,-8 0,0 Q8,-8 16,0 Q8,-4 0,2 Q-8,-4 -16,0Z', fill: color }, g);
  return g;
}
