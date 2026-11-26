// Scene 5 — shepherds and angels. A quiet fire and a flock; then one angel, then the whole sky.
import { el, op, r1, rng } from '../svg.js';
import { seg, smooth, wave, lerp, clamp } from '../easing.js';
import { cueTimes, layer, place } from './common.js';
import * as sky from '../art/sky.js';
import * as light from '../art/light.js';
import * as land from '../art/land.js';
import * as plants from '../art/plants.js';
import * as props from '../art/props.js';
import * as figures from '../art/figures.js';
import * as animals from '../art/animals.js';

const GROUND = 732;

export function build(root, ctx) {
  const cues = cueTimes(5);
  const lin = (stops) => ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, stops);
  const rand = rng(55);

  sky.skyGradient(ctx, root, [[0, '#03051a'], [0.4, '#0c1746'], [0.7, '#27377a'], [0.88, '#5d5a90']]);
  const glory = sky.skyGradient(ctx, root, [[0, '#7a4a20'], [0.3, '#e09a3a'], [0.6, '#ffd98a'], [0.85, '#fff6d6']]);
  const mist = [sky.nebula(ctx, root, { seed: 61, rgb: [90, 150, 255], opacity: 0.45, band: [0, 0.65] }), sky.nebula(ctx, root, { seed: 63, rgb: [170, 120, 255], opacity: 0.3, band: [0.1, 0.7], drift: -40 })];
  const stars = sky.starField(ctx, root, { seed: 12, count: 560 });
  const shooting = sky.meteor(ctx, root, { period: 19, offset: 9, x: 500, y: 90 });
  const farStar = sky.bethlehemStar(ctx, root, { x: 1330, y: 210, scale: 0.34 });
  const gloryFan = light.rayFan(ctx, root, { x: 800, y: -60, length: 1150, count: 26, seed: 14, opacity: 0.6, speed: 1.1 });

  land.hill(ctx, root, { seed: 51, y: 590, amp: 36, fill: lin([[0, '#3a3f86'], [1, '#232760']]) });
  land.town(ctx, root, { seed: 52, x: 1150, base: 588, count: 14, fill: '#1a1d4c', lit: '#ffd98a' });
  light.haze(ctx, root, { y: 630, colour: '#8a9aff', opacity: 0.16 });
  land.hill(ctx, root, { seed: 53, y: 656, amp: 22, fill: lin([[0, '#1f2356'], [1, '#101230']]) });
  plants.cypress(ctx, root, { x: 1010, base: 650, height: 70, fill: '#101230' });

  // the heavenly host: rows of small bright figures across the whole sky
  const hostL = layer(root), host = [];
  for (let row = 0; row < 4; row++) {
    const n = 7 + row * 2;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = 90 + u * 1420 + (rand() - 0.5) * 60, y = 170 + row * 82 - Math.sin(u * Math.PI) * 70 + (rand() - 0.5) * 24, s = 0.15 + row * 0.035;
      host.push({ fig: figures.angel(ctx, hostL, { x, y: y + 60, scale: s, simple: true, flip: x > 800 }), delay: rand() * 3.2 + Math.abs(u - 0.5) * 2, phase: rand() });
    }
  }

  const angelLight = light.backlight(ctx, root, { x: 1010, y: 380, r: 520, stops: light.WARM_BACKLIGHT, breathe: 0.04 });
  const fire = props.campfire(ctx, root, { x: 520, y: GROUND + 2, scale: 0.55 });
  land.ground(ctx, root, { y: GROUND });
  const logs = el('path', { d: 'M482,736 L552,720 L554,728 L484,744Z M558,736 L488,720 L486,728 L556,744Z', fill: '#08050d' }, root);
  void logs;
  plants.olive(ctx, root, { x: 1490, base: GROUND + 14, size: 0.9, seed: 9 });
  plants.shrub(ctx, root, { x: 150, base: GROUND + 6, size: 1, seed: 4 });
  el('path', { d: `M210,${GROUND + 8} q30,-56 90,-36 q50,-26 80,36Z`, fill: '#08050d' }, root);

  const flock = [[900, 0.5, false, false], [990, 0.42, true, true], [1090, 0.52, true, false], [1200, 0.44, false, true], [1290, 0.5, true, false], [1380, 0.4, false, false], [830, 0.34, true, true]]
    .map(([x, scale, flip, lying], i) => ({ animal: animals.sheep(ctx, root, { x, y: GROUND, scale, flip, lying, seed: 20 + i }), phase: i * 0.19 }));
  const elder = figures.robed(ctx, root, { x: 360, y: GROUND, scale: 0.62, kind: 'shepherd', staff: true });
  const second = figures.robed(ctx, root, { x: 660, y: GROUND, scale: 0.6, kind: 'shepherd' });
  const boy = figures.robed(ctx, root, { x: 770, y: GROUND, scale: 0.5, kind: 'youth' });
  const herald = figures.angel(ctx, root, { x: 1010, y: 560, scale: 0.82, flip: true });
  plants.grass(ctx, root, { x0: -60, x1: 1680, y: GROUND + 8, seed: 7, short: [320, 1420] });
  const dust = light.motes(ctx, root, { seed: 12, count: 150, box: [200, 120, 1500, 700], rise: 160 });

  const appear = cues[1].start, hostIn = cues[6].start, hostOut = cues[9].start - 1.5, leave = cues[11].start;
  return (t) => {
    const present = smooth(seg(t, appear - 1.2, appear + 1.2)) * (1 - smooth(seg(t, hostOut, hostOut + 3)));
    const many = smooth(seg(t, hostIn, hostIn + 5)) * (1 - smooth(seg(t, hostOut, hostOut + 3)));
    op(glory.node, 0.18 * present + 0.7 * many);
    op(stars.node, 1 - 0.75 * many); stars.update(t); mist.forEach((m) => m.update(t)); shooting.update(t);
    gloryFan.update(t, many);
    farStar.update(t, 0.4 + 0.6 * smooth(seg(t, hostOut + 1, hostOut + 5)));
    angelLight.update(t, present); dust.update(t, clamp(present + many));
    fire.update(t, 1 - 0.3 * many);
    for (const h of host) {
      const shown = smooth(seg(t, hostIn + h.delay, hostIn + h.delay + 2.2)) * (1 - smooth(seg(t, hostOut, hostOut + 3)));
      h.fig.update({ glow: shown, arm: 70 + 20 * wave(t, 4, h.phase), sway: 2 * wave(t, 5, h.phase) });
    }
    place(herald, 1010, 560 + 9 * wave(t, 6), 0.82, true);
    herald.update({ glow: present, arm: lerp(70, 120, many) + 8 * wave(t, 5), sway: 1.2 * wave(t, 7) });

    const fear = smooth(seg(t, appear - 0.6, appear + 1)) * (1 - smooth(seg(t, cues[2].start + 1, cues[2].start + 5)));
    const kneel = smooth(seg(t, cues[2].start + 2, cues[2].start + 6)) * (1 - smooth(seg(t, hostOut + 1, hostOut + 4)));
    const going = Math.max(0, t - leave), walk = going * 1.5, travelled = 150 * going;
    const still = going === 0, toFire = still && t < appear - 0.8;   // they turn from the fire to face the angel
    place(elder, 360 + travelled, GROUND, 0.62, false);
    elder.update({ stride: still ? 0 : walk, bow: -10 * fear + 10 * kneel, kneel: kneel * 0.9, nod: -12 * kneel - 8 * fear, armRaise: still ? lerp(36, 130, fear) : null });
    place(second, 660 + travelled, GROUND, 0.6, toFire);
    second.update({ stride: still ? 0 : walk + 0.3, bow: -12 * fear + 12 * kneel, kneel, nod: -14 * kneel, armRaise: still ? lerp(10, 150, fear) + 60 * kneel * (1 - fear) : null, farArm: still ? 130 * fear + 50 * kneel : null });
    place(boy, 770 + travelled * 1.15, GROUND, 0.5, toFire);
    boy.update({ stride: still ? 0 : walk * 1.2 + 0.6, bow: -8 * fear + 8 * kneel, kneel, nod: -16 * kneel, armRaise: still ? 150 * fear + 20 : null, farArm: still ? 140 * fear : null });
    for (const { animal, phase } of flock) animal.update({ headBob: 5 * wave(t, 5, phase) - 14 * present });
  };
}
