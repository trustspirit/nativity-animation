// Skies, land and sea. Each fills the whole 1600x900 frame or a band of it.
import { el, shade, rng, r1, W, H, C } from '../svg.js';

/** Backdrops reach this far past every edge, so the camera can pan and zoom out a little. */
const PAD = 420;

const SKIES = {
  night: [[0, C.night1], [0.7, C.night2], [1, C.teal]],
  day: [[0, '#8fbac6'], [0.65, '#cfe0d6'], [1, '#efe6cc']],
  dusk: [[0, '#3a4a6a'], [0.45, '#b9705a'], [0.8, '#eaa25e'], [1, '#f6d27a']],
  dawn: [[0, '#6d84a6'], [0.6, '#e9b8a0'], [1, '#f6e0b2']],
  sign: [[0, '#f6d27a'], [0.55, '#f3b866'], [1, '#e48e55']],
  spring: [[0, '#a2cbd6'], [0.7, '#e3ecdc'], [1, '#f2efd9']],
};

/** Sky gradient; night skies get stars. */
export function sky(svg, fx, kind = 'night', { seed = 1, stars: count = 90 } = {}) {
  const g = el('g', {}, svg);
  el('rect', { x: -PAD, y: -PAD, width: W + 2 * PAD, height: H + 2 * PAD, fill: fx.linear(SKIES[kind]) }, g);
  if (kind === 'night') stars(g, rng(seed), count, { x: -PAD, y: -PAD, w: W + 2 * PAD, h: 460 + PAD });
  return g;
}

export function stars(g, rand, n, area, color = C.cream) {
  for (let i = 0; i < n; i++) {
    const s = el('circle', { cx: r1(area.x + rand() * area.w), cy: r1(area.y + rand() * area.h), r: r1(1.4 + rand() * 2.6), fill: color, opacity: r1(0.5 + rand() * 0.5) }, g);
    if (rand() < 0.35) el('animate', { attributeName: 'opacity', values: '0.9;0.25;0.9', dur: `${r1(2 + rand() * 3)}s`, repeatCount: 'indefinite', begin: `${r1(rand() * 3)}s` }, s);
  }
}

/** The new star: an eight-pointed paper star in a soft glow. */
export function newStar(g, fx, x, y, size = 24) {
  el('circle', { cx: x, cy: y, r: size * 5, fill: fx.glow }, g);
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const r = i % 4 === 0 ? size * 1.6 : i % 2 === 0 ? size * 0.75 : size * 0.38;
    pts.push(`${r1(x + Math.cos(a) * r)},${r1(y + Math.sin(a) * r)}`);
  }
  el('polygon', { points: pts.join(' '), fill: C.goldLight, filter: fx.rough }, g);
}

export function moon(g, fx, x, y, r = 54, back = C.night1) {
  el('circle', { cx: x, cy: y, r, fill: C.cream, filter: fx.lift }, g);
  el('circle', { cx: x + r * 0.42, cy: y - r * 0.2, r: r * 0.9, fill: back }, g);
}

export function sun(g, fx, x, y, r = 70, color = '#fbe3a0') {
  el('circle', { cx: x, cy: y, r: r * 2.4, fill: fx.glow, opacity: 0.6 }, g);
  el('circle', { cx: x, cy: y, r, fill: color, filter: fx.rough }, g);
}

export function cloud(g, fx, x, y, s = 1, color = C.white) {
  const c = el('g', { transform: `translate(${x},${y}) scale(${s})`, filter: fx.far }, g);
  el('path', { d: 'M-120,0 C-130,-30 -90,-44 -70,-30 C-60,-64 -10,-70 6,-40 C24,-66 74,-56 74,-24 C104,-30 126,-10 116,0Z', fill: color, opacity: 0.92 }, c);
  return c;
}

/** Rolling hills: a band of paper from y down to the bottom. */
export function hills(g, fx, y, color, { seed = 2, amp = 40, step = 160, filter = 'lift' } = {}) {
  const rand = rng(seed);
  let d = `M${-PAD},${H + PAD} L${-PAD},${y}`;
  for (let x = -PAD; x <= W + PAD; x += step) d += ` Q${x + step / 2},${r1(y - amp * (0.4 + rand()))} ${x + step},${r1(y + (rand() - 0.5) * amp * 0.5)}`;
  return el('path', { d: `${d} L${W + PAD + step},${H + PAD}Z`, fill: color, filter: fx[filter] }, g);
}

/** Sea in layered scalloped bands. */
export function sea(g, fx, y, { color = '#3f6f86', bands = 4 } = {}) {
  for (let i = 0; i < bands; i++) {
    const top = y + i * ((H - y) / bands);
    let d = `M${-PAD},${H + PAD} L${-PAD},${top}`;
    for (let x = -PAD; x <= W + PAD; x += 80) d += ` Q${x + 40},${top - 16} ${x + 80},${top}`;
    el('path', { d: `${d} L${W + PAD + 80},${H + PAD}Z`, fill: shade(color, -i * 10), filter: fx.far }, g);
    for (let x = 30 + i * 37; x < W; x += 210) el('path', { d: `M${x},${top + 26} q20,-10 40,0`, stroke: shade(color, 40), 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, g);
  }
}
