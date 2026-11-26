// The stable at night: the picture at the heart of the film. Scenes 4 and 9 both stage it.
import { el, op } from '../svg.js';
import { wave, clamp } from '../easing.js';
import { layer, look } from './common.js';
import * as sky from '../art/sky.js';
import * as light from '../art/light.js';
import * as land from '../art/land.js';
import * as plants from '../art/plants.js';
import * as props from '../art/props.js';
import * as figures from '../art/figures.js';
import * as animals from '../art/animals.js';

const GROUND = 732;

/**
 * Build the nativity tableau. Returns update(t, view) where view = { y, zoom, bloom, glow }:
 * y is how far the camera is tilted up toward the sky (pixels), bloom opens the Star (0–1),
 * glow scales the light from the manger.
 */
export function mangerTableau(ctx, root, { visitors = false } = {}) {
  const lin = (stops) => ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, stops);
  const skyL = layer(root), landL = layer(root), playL = layer(root), frontL = layer(root);
  const live = [];

  // sky
  sky.skyGradient(ctx, skyL, [[0, '#04030f'], [0.28, '#120c42'], [0.5, '#3a1f74'], [0.66, '#8a3a7c'], [0.78, '#e0705a'], [0.86, '#ffc070']]);
  live.push(sky.nebula(ctx, skyL, { seed: 4, rgb: [64, 190, 242], opacity: 0.42, band: [0, 0.62] }));
  live.push(sky.nebula(ctx, skyL, { seed: 21, rgb: [216, 102, 242], opacity: 0.5, band: [0, 0.66], drift: -50 }));
  live.push(sky.starField(ctx, skyL, { seed: 1, count: 520 }));
  live.push(sky.meteor(ctx, skyL, { period: 23, offset: 4 }));
  live.push(sky.nebula(ctx, skyL, { seed: 11, rgb: [255, 200, 158], opacity: 0.6, band: [0.42, 0.86], streak: 3.5, period: 260 }));
  const star = sky.bethlehemStar(ctx, skyL, { x: 800, y: 150 });

  // land
  land.hill(ctx, landL, { seed: 1, y: 566, amp: 30, fill: lin([[0, '#c8607a'], [1, '#7a3a78']]) });
  light.haze(ctx, landL, { y: 585, opacity: 0.22 });
  land.town(ctx, landL, { seed: 3, x: 40, base: 566, count: 13, fill: '#5a2a6a', lit: '#ffe2a0' });
  land.town(ctx, landL, { seed: 5, x: 1170, base: 548, count: 14, fill: '#5a2a6a', lit: '#ffe2a0' });
  land.hill(ctx, landL, { seed: 2, y: 626, amp: 22, fill: lin([[0, '#8a3f7a'], [1, '#3f1f5c']]) });
  light.haze(ctx, landL, { y: 650, height: 80, colour: '#ff9a70', opacity: 0.16 });
  land.town(ctx, landL, { seed: 7, x: -30, base: 632, count: 8 });
  land.town(ctx, landL, { seed: 9, x: 1350, base: 624, count: 9 });
  [[40, 636, 70], [118, 628, 54], [330, 640, 62], [1338, 628, 76], [1392, 622, 56], [1560, 630, 84]].forEach(([x, base, height]) => plants.cypress(ctx, landL, { x, base, height }));
  land.hill(ctx, landL, { seed: 3, y: 688, amp: 10, fill: lin([[0, '#4a2260'], [1, '#1c0e30']]) });

  // the light behind the play
  const back = light.backlight(ctx, playL, { x: 800, y: 600, r: 430, stops: light.WARM_BACKLIGHT });
  const fan = light.rayFan(ctx, playL, { x: 800, y: 640 });
  const beam = light.shaft(ctx, playL, { x0: 800, y0: -400, x1: 800, y1: 640, w0: 10, w1: 150, opacity: 0.2 });
  light.haze(ctx, playL, { y: 726, height: 56, colour: '#ffd08a', opacity: 0.5 });

  // the play
  land.ground(ctx, playL, { y: GROUND });
  props.stable(ctx, playL, { x: 800, y: GROUND + 4, width: 1156 });
  const lamp = props.lantern(ctx, playL, { x: 430, y: 466 });
  const donkey = animals.donkey(ctx, playL, { x: 436, y: GROUND, scale: 0.69 });
  const mary = figures.mary(ctx, playL, { x: 676, y: GROUND, scale: 0.63 });
  const crib = props.manger(ctx, playL, { x: 820, y: GROUND, scale: 0.62 });
  const child = figures.child(ctx, playL, { x: 820 + crib.bed[0] * 0.62, y: GROUND + crib.bed[1] * 0.62, scale: 0.62 });
  crib.front();
  const joseph = figures.joseph(ctx, playL, { x: 976, y: GROUND, scale: 0.62, flip: true });
  const ewe = animals.sheep(ctx, playL, { x: 1150, y: GROUND, scale: 0.62, flip: true });
  const lamb = animals.sheep(ctx, playL, { x: 1066, y: GROUND, scale: 0.4, flip: true, lying: true, seed: 11 });
  let guests = [];
  if (visitors) {
    guests = [
      figures.robed(ctx, playL, { x: 1238, y: GROUND, scale: 0.56, kind: 'shepherd', staff: true, flip: true }),
      figures.robed(ctx, playL, { x: 300, y: GROUND, scale: 0.54, kind: 'youth' }),
    ];
  }
  const palm = plants.palm(ctx, playL, { x: 30, base: GROUND + 10, height: 350, lean: 78, seed: 1 });
  plants.olive(ctx, playL, { x: 1498, base: GROUND + 14, size: 1, seed: 4 });
  plants.shrub(ctx, playL, { x: 250, base: GROUND + 6, size: 0.7 });
  plants.shrub(ctx, playL, { x: 1336, base: GROUND + 6, size: 0.8, seed: 5 });
  plants.grass(ctx, playL, { x0: -60, x1: 1680, y: GROUND + 8, short: [300, 1290] });

  // light in front of the play
  const flecks = light.bokeh(ctx, frontL, {});
  const dust = light.motes(ctx, frontL, { count: 150 });
  const halo = el('circle', { cx: 815, cy: 628, r: 150, fill: ctx.gradient('radial', {}, light.SOFT_HALO), opacity: 0.5 }, frontL);

  return (t, { y = 0, zoom = 1, bloom = 1, glow = 1 } = {}) => {
    const view = { y: -y, zoom };
    look(skyL, 0.25, view); look(landL, 0.6, view); look(playL, 1, view); look(frontL, 1, view);
    for (const part of live) part.update(t);
    star.update(t, bloom);
    back.update(t, glow); fan.update(t, glow); beam.update(t, clamp(bloom) * glow); flecks.update(t, glow); dust.update(t, glow);
    op(halo, 0.5 * glow);
    lamp.update(t); palm.update(t);
    mary.update({ nod: 5 + 2.5 * wave(t, 7) });
    joseph.update({ nod: 6 + 1.5 * wave(t, 9, 0.3) });
    child.update({ breath: wave(t, 3.6), glow });
    donkey.update({ ear: Math.max(0, wave(t, 7, 0.2) - 0.86) * 90, headDip: 3 + 2 * wave(t, 11) });
    ewe.update({ headBob: 4 * wave(t, 6, 0.4) }); lamb.update({ headBob: 3 * wave(t, 8) });
    guests.forEach((g, i) => g.update({ kneel: i === 1 ? 1 : 0, bow: 8 + 2 * wave(t, 8, i * 0.3), nod: 6 }));
  };
}
