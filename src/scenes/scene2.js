// Scene 2 — Gabriel and Mary. A quiet room before dawn; light pours in and an angel stands in it.
import { el, op, tf, r1 } from '../svg.js';
import { seg, smooth, wave, lerp } from '../easing.js';
import { cueTimes, layer } from './common.js';
import * as sky from '../art/sky.js';
import * as light from '../art/light.js';
import * as props from '../art/props.js';
import * as figures from '../art/figures.js';

const FLOOR = 732, INK = '#08050d';

export function build(root, ctx) {
  const cues = cueTimes(2);
  const lin = (stops, a = { x1: 0, y1: 0, x2: 0, y2: 1 }) => ctx.gradient('linear', a, stops);

  // the wall of the room, dim until the light comes
  el('rect', { x: -100, y: -100, width: 1800, height: 1100, fill: lin([[0, '#151030'], [0.55, '#3f3270'], [1, '#7a5e96']]) }, root);
  const warmth = el('rect', { x: -100, y: -100, width: 1800, height: 1100, opacity: 0,
    fill: ctx.gradient('radial', { cx: 0.62, cy: 0.5, r: 0.7 }, [[0, '#fff6d6', 1], [0.35, '#ffd98a', 0.85], [0.75, '#f0a060', 0.45], [1, '#b0607a', 0.2]]) }, root);

  // the window: an arch of early sky
  const win = el('g', {}, root);
  const arch = 'M1060,610 V330 a150,150 0 0 1 300,0 V610Z';
  const clip = ctx.id('clip');
  el('path', { d: arch }, el('clipPath', { id: clip }, ctx.defs));
  const pane = el('g', { 'clip-path': `url(#${clip})` }, win);
  el('rect', { x: 1040, y: 160, width: 340, height: 470, fill: lin([[0, '#1c1a52'], [0.55, '#6a4a9a'], [0.85, '#f0a8a0'], [1, '#ffd8b0']]) }, pane);
  const dawnStars = sky.starField(ctx, pane, { seed: 5, count: 60, yMax: 420, x0: 1050, x1: 1370 });
  el('path', { d: 'M1040,610 C1100,560 1180,580 1240,566 C1300,552 1340,570 1380,556 V640 H1040Z', fill: '#3a2a5c' }, pane);
  const flood = el('path', { d: arch, fill: '#fffbe8', opacity: 0 }, win);
  el('path', { d: arch, fill: 'none', stroke: INK, 'stroke-width': 16 }, win);
  el('rect', { x: 1204, y: 180, width: 12, height: 430, fill: INK }, win);
  el('rect', { x: 1030, y: 604, width: 360, height: 20, fill: INK }, win);

  const beam = light.shaft(ctx, root, { x0: 1210, y0: 300, x1: 760, y1: 760, w0: 110, w1: 330, opacity: 0.34 });
  const aura = light.backlight(ctx, root, { x: 1010, y: 430, r: 420, stops: light.WARM_BACKLIGHT, breathe: 0.04 });
  const fan = light.rayFan(ctx, root, { x: 1010, y: 420, length: 640, opacity: 0.4, seed: 9 });

  // the room in shadow: arch overhead, pillars, floor, a table with a jar, a tall amphora, a stool
  const room = el('g', { fill: INK }, root);
  el('path', { d: 'M-100,-100 H1700 V170 C1320,40 280,40 -100,170Z' }, room);
  for (const x of [40, 1490]) el('path', { d: `M${x},${FLOOR} V150 h-16 v-26 h112 v26 h-16 V${FLOOR}Z` }, room);
  el('rect', { x: -100, y: FLOOR, width: 1800, height: 300 }, room);
  el('path', { d: 'M250,560 H520 V580 H500 L506,732 H486 L480,580 H290 L284,732 H264 L270,580 H250Z' }, room);
  el('path', { d: 'M330,560 C306,540 306,500 328,482 L324,462 H372 L368,482 C390,500 390,540 366,560Z' }, room);
  el('path', { d: 'M420,560 c-6,-18 44,-18 38,0Z' }, room);
  el('path', { d: 'M150,732 C120,690 118,620 150,580 C138,566 140,540 150,530 H196 C206,540 208,566 196,580 C228,620 226,690 196,732Z' }, room);
  el('path', { d: 'M150,548 C120,548 116,584 140,592 M196,548 C226,548 230,584 206,592', fill: 'none', stroke: INK, 'stroke-width': 9 }, room);
  const lamp = props.lantern(ctx, root, { x: 400, y: 96, drop: 70 });

  const mary = figures.mary(ctx, root, { x: 680, y: FLOOR, scale: 0.78, pose: 'stand' });
  const gabriel = figures.angel(ctx, root, { x: 1040, y: 712, scale: 0.86, flip: true });
  const dust = light.motes(ctx, root, { seed: 6, count: 130, box: [640, 240, 1340, 720], rise: 200 });

  const arrive = cues[2].start, leave = cues[7].end;
  return (t) => {
    const here = smooth(seg(t, arrive - 3, arrive - 0.3)) * (1 - smooth(seg(t, leave + 1.5, leave + 6)));
    const afterglow = 0.35 * smooth(seg(t, leave + 1.5, leave + 6));
    op(warmth, 0.9 * here + afterglow);
    op(flood, 0.85 * here + 0.4 * afterglow);
    beam.update(t, here + afterglow); aura.update(t, here); fan.update(t, here); dust.update(t, here + afterglow);
    dawnStars.update(t); lamp.update(t);
    gabriel.node.setAttribute('transform', `translate(1040 ${r1(712 + 8 * wave(t, 6))}) scale(-0.86 0.86)`);
    gabriel.update({ glow: here, arm: 62 + 10 * wave(t, 5), sway: 1.2 * wave(t, 7) });
    const startled = smooth(seg(t, arrive - 2.2, arrive - 0.6)) * (1 - smooth(seg(t, cues[3].start, cues[3].start + 3)));
    const yielded = smooth(seg(t, cues[6].start, cues[7].start + 2));
    mary.node.setAttribute('transform', `translate(${r1(680 - 26 * startled)} ${FLOOR}) scale(0.78)`);
    mary.update({ reach: 26 * startled - 6 * yielded, nod: lerp(2 + 1.5 * wave(t, 6), 17, yielded) - 6 * startled });
  };
}
