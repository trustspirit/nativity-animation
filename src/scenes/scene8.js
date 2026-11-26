// Scene 8 — the wise men. A caravan crosses the desert under the Star; then the house,
// where they kneel before the Child and open their treasures.
import { el, op, tf, r1, rng } from '../svg.js';
import { seg, smooth, wave, lerp, clamp } from '../easing.js';
import { cueTimes, layer, place } from './common.js';
import * as sky from '../art/sky.js';
import * as light from '../art/light.js';
import * as land from '../art/land.js';
import * as plants from '../art/plants.js';
import * as props from '../art/props.js';
import * as figures from '../art/figures.js';
import * as animals from '../art/animals.js';

const GROUND = 732, SPEED = 54;

export function build(root, ctx) {
  const cues = cueTimes(8);
  const lin = (stops) => ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, stops);
  const rand = rng(88);

  // one sky over both halves of the scene
  sky.skyGradient(ctx, root, [[0, '#020616'], [0.45, '#0a1a4a'], [0.72, '#1f3a7a'], [0.9, '#6a78b8']]);
  const mist = [sky.nebula(ctx, root, { seed: 91, rgb: [70, 170, 255], opacity: 0.5, band: [0, 0.66] }), sky.nebula(ctx, root, { seed: 93, rgb: [120, 230, 220], opacity: 0.28, band: [0.1, 0.7], drift: -40 }), sky.nebula(ctx, root, { seed: 95, rgb: [200, 170, 255], opacity: 0.4, band: [0.45, 0.9], streak: 3.5 })];
  const stars = sky.starField(ctx, root, { seed: 18, count: 620 });
  const shooting = sky.meteor(ctx, root, { period: 17, offset: 3, x: 620, y: 70 });
  const star = sky.bethlehemStar(ctx, root, { x: 1180, y: 170, scale: 0.72 });

  // ---- first half: the journey ----
  const journey = layer(root);
  const farL = layer(journey), midL = layer(journey), roadL = layer(journey);
  land.hill(ctx, farL, { seed: 101, y: 590, amp: 50, fill: lin([[0, '#3a4f96'], [1, '#1c2a66']]), x1: 2400 });
  light.haze(ctx, farL, { y: 620, colour: '#8ab0ff', opacity: 0.18 });
  // Jerusalem, where they first ask their question, slips behind them
  const city = el('g', { opacity: 0.95 }, midL);
  props.cityWall(ctx, city, { x: 260, y: 660, width: 760, height: 150, seed: 7 });
  city.querySelectorAll('g').forEach((g) => g.setAttribute('fill', '#0e1638'));
  land.town(ctx, midL, { seed: 102, x: 300, base: 512, count: 22, fill: '#0e1638', lit: '#ffd98a' });
  land.hill(ctx, midL, { seed: 103, y: 650, amp: 34, fill: lin([[0, '#1a2658'], [1, '#0c1230']]), x1: 3000 });
  const length = SPEED * 46 + 2200;
  land.ground(ctx, roadL, { y: GROUND, x1: length, seed: 6 });
  const swaying = [];
  for (let x = 300, i = 0; x < length - 200; x += 520 + rand() * 380, i++) {
    if (i % 2) swaying.push(plants.palm(ctx, roadL, { x, base: GROUND + 10, height: 300 + rand() * 80, lean: (rand() - 0.5) * 120, seed: 110 + i }));
    else { plants.shrub(ctx, roadL, { x, base: GROUND + 6, size: 0.9 + rand() * 0.4, seed: 120 + i }); el('path', { d: `M${x + 80},${GROUND + 8} q24,-40 64,-26 q34,-16 52,26Z`, fill: '#08050d' }, roadL); }
  }
  plants.grass(ctx, roadL, { x0: -60, x1: length, y: GROUND + 8, seed: 19, tall: 0.5 });
  const caravan = [0, 1, 2].map((v) => animals.camel(ctx, journey, { x: 1080 - v * 400, y: GROUND, scale: 0.6, variant: v }));

  // ---- second half: the house ----
  const arrival = layer(root);
  land.hill(ctx, arrival, { seed: 131, y: 596, amp: 30, fill: lin([[0, '#34448c'], [1, '#1a2460']]) });
  land.town(ctx, arrival, { seed: 132, x: 40, base: 596, count: 16, fill: '#141c4e', lit: '#ffd98a' });
  land.hill(ctx, arrival, { seed: 133, y: 660, amp: 16, fill: lin([[0, '#172052'], [1, '#0b1030']]) });
  const beam = light.shaft(ctx, arrival, { x0: 1180, y0: 180, x1: 1090, y1: 430, w0: 8, w1: 120, opacity: 0.3 });
  const home = props.house(ctx, arrival, { x: 1140, y: GROUND + 4, scale: 0.86 });
  const doorLight = light.backlight(ctx, arrival, { x: 1010, y: 610, r: 330, stops: light.WARM_BACKLIGHT, breathe: 0.04 });
  land.ground(ctx, arrival, { y: GROUND, seed: 9 });
  [animals.camel(ctx, arrival, { x: 150, y: GROUND, scale: 0.46, rider: false }), animals.camel(ctx, arrival, { x: -30, y: GROUND, scale: 0.42, rider: false })].forEach((c) => c.update({ stride: 0 }));
  const palm = plants.palm(ctx, arrival, { x: 1420, base: GROUND + 10, height: 360, lean: 70, seed: 30 });
  plants.shrub(ctx, arrival, { x: 330, base: GROUND + 6, size: 0.9, seed: 31 });
  const mary = figures.mary(ctx, arrival, { x: 1040, y: GROUND, scale: 0.6, flip: true });
  const child = figures.child(ctx, arrival, { x: 1040 - mary.hands[0] * 0.6 - 6, y: GROUND + mary.hands[1] * 0.6 - 16, scale: 0.44, flip: true });
  const magi = [0, 1, 2].map((v) => figures.robed(ctx, arrival, { x: 0, y: GROUND, scale: 0.58, kind: 'magus', gift: true, variant: v }));
  plants.grass(ctx, arrival, { x0: -60, x1: 1680, y: GROUND + 8, seed: 23, short: [380, 1320], tall: 0.6 });

  const dust = light.motes(ctx, root, { seed: 24, count: 110, box: [200, 200, 1500, 720], rise: 120, colour: '#dfe8ff' });
  const dip = el('rect', { x: -100, y: -100, width: 1800, height: 1100, fill: '#030208', opacity: 0 }, root);

  const cut = cues[7].start - 3.4, kneelAt = cues[8].start;
  return (t) => {
    stars.update(t); mist.forEach((m) => m.update(t)); shooting.update(t);
    star.update(t, 0.45 + 0.55 * smooth(seg(t, cues[4].start - 3, cues[4].start + 2)));
    dust.update(t);
    op(dip, clamp(1 - Math.abs(t - cut) / 1.3));
    const second = t >= cut;
    journey.setAttribute('display', second ? 'none' : 'inline'); arrival.setAttribute('display', second ? 'inline' : 'none');
    if (!second) {
      const road = SPEED * t;
      tf(farL, `translate(${r1(-road * 0.1)} 0)`); tf(midL, `translate(${r1(-road * 0.3)} 0)`); tf(roadL, `translate(${r1(-road)} 0)`);
      swaying.forEach((p) => p.update(t));
      caravan.forEach((c, i) => { place(c, 1080 - i * 400, GROUND + 1.5 * Math.sin((t * 0.5 + i * 0.3) * Math.PI * 4), 0.6); c.update({ stride: t * 0.5 + i * 0.3 }); });
      return;
    }
    home.update(t); doorLight.update(t); beam.update(t); palm.update(t);
    mary.update({ nod: 6 + 2 * wave(t, 6) }); child.update({ breath: wave(t, 3.6), glow: 1.1 });
    magi.forEach((m, i) => {
      const walked = smooth(seg(t, cut + 0.4, kneelAt - 0.6 + i * 0.5));
      const x = lerp(250 + i * 150, 840 - i * 170, walked), k = smooth(seg(t, kneelAt + i * 1.3, kneelAt + 2.4 + i * 1.3));
      place(m, x, GROUND, 0.58);
      m.update({ stride: walked < 1 ? t * 0.8 + i * 0.3 : 0, kneel: k, bow: 14 * k + 2 * wave(t, 6, i * 0.3), nod: 8 * k, armRaise: lerp(62, 84, k) });
    });
  };
}
