// Scene 3 — the road to Bethlehem. Joseph leads the donkey that carries Mary while the day
// turns to dusk and the country slides past; at the end the lights of Bethlehem come into view.
import { el, op, tf, r1, rng } from '../svg.js';
import { seg, smooth, wave, lerp } from '../easing.js';
import { cueTimes, layer } from './common.js';
import * as sky from '../art/sky.js';
import * as light from '../art/light.js';
import * as land from '../art/land.js';
import * as plants from '../art/plants.js';
import * as figures from '../art/figures.js';
import * as animals from '../art/animals.js';

const GROUND = 732, SPEED = 62;   // pixels of road per second

export function build(root, ctx) {
  const cues = cueTimes(3);
  const lin = (stops) => ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, stops);
  const rand = rng(33);
  const skyL = layer(root), farL = layer(root), midL = layer(root), roadL = layer(root), frontL = layer(root);

  sky.skyGradient(ctx, skyL, [[0, '#1c2f7a'], [0.4, '#6a5aa8'], [0.68, '#f0a060'], [0.86, '#ffe0a0']]);
  const dusk = sky.skyGradient(ctx, skyL, [[0, '#07061e'], [0.38, '#2a1866'], [0.62, '#8a3a7c'], [0.78, '#e0705a'], [0.88, '#ffb870']]);
  const stars = sky.starField(ctx, skyL, { seed: 9, count: 380 });
  const sun = el('g', {}, skyL);
  el('circle', { r: 330, fill: ctx.gradient('radial', {}, [[0, '#fff6d0', 0.95], [0.18, '#ffd98a', 0.6], [0.55, '#ff9a5a', 0.16], [1, '#ff9a5a', 0]]) }, sun);
  el('circle', { r: 46, fill: '#fff8dc' }, sun);
  const clouds = [
    sky.nebula(ctx, skyL, { seed: 41, rgb: [255, 214, 170], opacity: 0.7, band: [0.3, 0.84], streak: 4, period: 160 }),
    sky.nebula(ctx, skyL, { seed: 44, rgb: [200, 120, 220], opacity: 0.4, band: [0.05, 0.6], drift: -50 }),
  ];
  const birds = Array.from({ length: 6 }, (_, i) => ({ path: el('path', { fill: 'none', stroke: '#2a1440', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, skyL), x: 1700 + i * 70 + rand() * 60, y: 230 + rand() * 140 + i * 12, phase: rand(), size: 10 + rand() * 6 }));

  land.hill(ctx, farL, { seed: 21, y: 560, amp: 46, fill: lin([[0, '#d0808a'], [1, '#8a4a80']]), x1: 2600 });
  light.haze(ctx, farL, { y: 600, colour: '#ffd0a0', opacity: 0.28 });
  land.hill(ctx, midL, { seed: 22, y: 628, amp: 30, fill: lin([[0, '#8a3f7a'], [1, '#3f1f5c']]), x1: 3400 });
  [[300, 70], [380, 54], [900, 80], [1500, 64], [1570, 90], [2050, 60]].forEach(([x, h]) => plants.cypress(ctx, midL, { x, base: 630, height: h }));
  // Bethlehem waits on the middle ridge, a little ahead of where the road ends
  land.town(ctx, midL, { seed: 23, x: 2120, base: 624, count: 18, fill: '#2a1440', lit: '#ffd98a', scale: 1.15 });
  const starAhead = sky.bethlehemStar(ctx, midL, { x: 2360, y: 250, scale: 0.4 });
  light.haze(ctx, midL, { y: 660, height: 80, colour: '#ff9a70', opacity: 0.2 });

  // the road: one long strip of ground with trees, scrub and stones passing by
  const length = SPEED * 65 + 2200;
  land.ground(ctx, roadL, { y: GROUND, x1: length, seed: 4 });
  const swaying = [];
  for (let x = 380, i = 0; x < length - 200; x += 420 + rand() * 300, i++) {
    const kind = i % 3;
    if (kind === 0) swaying.push(plants.palm(ctx, roadL, { x, base: GROUND + 10, height: 300 + rand() * 90, lean: (rand() - 0.5) * 140, seed: 40 + i }));
    else if (kind === 1) plants.olive(ctx, roadL, { x, base: GROUND + 14, size: 0.7 + rand() * 0.3, seed: 50 + i });
    else { plants.shrub(ctx, roadL, { x, base: GROUND + 6, size: 0.9 + rand() * 0.5, seed: 60 + i }); el('path', { d: `M${x + 90},${GROUND + 8} q20,-34 54,-22 q30,-14 46,22Z`, fill: '#08050d' }, roadL); }
  }
  plants.grass(ctx, roadL, { x0: -60, x1: length, y: GROUND + 8, seed: 5, tall: 0.75 });

  // the travellers hold their place while the land moves
  const party = layer(root);
  const donkey = animals.donkey(ctx, party, { x: 640, y: GROUND, scale: 0.77 });
  const rider = layer(party);
  const mary = figures.mary(ctx, rider, { x: 626, y: GROUND - 196, scale: 0.66 });
  const joseph = figures.joseph(ctx, party, { x: 930, y: GROUND, scale: 0.7 });
  const dust = light.motes(ctx, frontL, { seed: 8, count: 70, box: [200, 560, 1400, 760], rise: 80, colour: '#ffe0b0' });

  const sight = cues[4].start;
  return (t) => {
    const road = SPEED * t;
    tf(farL, `translate(${r1(-road * 0.08)} 0)`); tf(midL, `translate(${r1(-road * 0.25)} 0)`); tf(roadL, `translate(${r1(-road)} 0)`);
    const evening = smooth(seg(t, 12, 50));
    op(dusk.node, evening); op(stars.node, smooth(seg(t, 28, 56))); stars.update(t);
    tf(sun, `translate(${r1(1180 - 60 * evening)} ${r1(lerp(400, 650, evening))})`); op(sun, 1 - 0.5 * evening);
    clouds.forEach((c) => c.update(t));
    for (const b of birds) {
      const flap = wave(t, 0.7, b.phase) * b.size * 0.6, bx = b.x - 46 * t, by = b.y + 6 * wave(t, 5, b.phase);
      b.path.setAttribute('d', `M${r1(bx - b.size)},${r1(by - flap)} Q${r1(bx - b.size / 2)},${r1(by - flap * 0.2 - 3)} ${r1(bx)},${r1(by)} Q${r1(bx + b.size / 2)},${r1(by - flap * 0.2 - 3)} ${r1(bx + b.size)},${r1(by - flap)}`);
    }
    starAhead.update(t, seg(t, sight + 1, sight + 9));
    swaying.forEach((p) => p.update(t));
    const stride = t * 0.72;
    donkey.update({ stride, ear: Math.max(0, wave(t, 6, 0.1) - 0.85) * 80, headDip: 4 });
    joseph.update({ stride, nod: 3 });
    tf(rider, `translate(0 ${r1(2.5 * Math.sin(stride * Math.PI * 4))})`);
    mary.update({ nod: 4 + 2 * wave(t, 5) });
    dust.update(t);
  };
}
