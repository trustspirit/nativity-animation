// Scene 6 — the sign in the land of Nephi. Nephi prays through the day; the voice of the Lord
// comes as light; the sun goes down and the night stays bright; a new star appears.
import { el, op, tf, r1 } from '../svg.js';
import { seg, smooth, wave, lerp, pulse } from '../easing.js';
import { cueTimes } from './common.js';
import * as sky from '../art/sky.js';
import * as light from '../art/light.js';
import * as land from '../art/land.js';
import * as plants from '../art/plants.js';
import * as props from '../art/props.js';
import * as figures from '../art/figures.js';

const GROUND = 732;

export function build(root, ctx) {
  const cues = cueTimes(6);
  const lin = (stops) => ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, stops);

  sky.skyGradient(ctx, root, [[0, '#1a1450'], [0.4, '#7a3a8a'], [0.66, '#f07a4a'], [0.86, '#ffd070']]);
  const gloom = sky.skyGradient(ctx, root, [[0, '#060418'], [0.5, '#20124a'], [0.85, '#5a2a5a']]);
  const day = sky.skyGradient(ctx, root, [[0, '#f0b040'], [0.35, '#ffd470'], [0.7, '#fff0b8'], [0.9, '#fffbe8']]);
  const clouds = [sky.nebula(ctx, root, { seed: 71, rgb: [255, 226, 170], opacity: 0.75, band: [0.2, 0.8], streak: 4, period: 150 }), sky.nebula(ctx, root, { seed: 74, rgb: [255, 150, 120], opacity: 0.4, band: [0.05, 0.6], drift: -50 })];
  const stars = sky.starField(ctx, root, { seed: 15, count: 260 });
  const sun = el('g', {}, root);
  el('circle', { r: 340, fill: ctx.gradient('radial', {}, [[0, '#fff6d0', 0.95], [0.18, '#ffd98a', 0.6], [0.55, '#ff9a5a', 0.16], [1, '#ff9a5a', 0]]) }, sun);
  el('circle', { r: 52, fill: '#fff8dc' }, sun);
  const newStar = sky.bethlehemStar(ctx, root, { x: 930, y: 160, scale: 0.6 });

  land.hill(ctx, root, { seed: 81, y: 584, amp: 44, fill: lin([[0, '#b0607a'], [1, '#5a2a66']]) });
  light.haze(ctx, root, { y: 620, colour: '#ffd0a0', opacity: 0.3 });
  land.hill(ctx, root, { seed: 82, y: 650, amp: 26, fill: lin([[0, '#4a2260'], [1, '#1c0e30']]) });

  // the voice: a column of light on the one who prays
  const column = light.shaft(ctx, root, { x0: 420, y0: -160, x1: 420, y1: 740, w0: 70, w1: 210, colour: '#fffbe8', opacity: 0.55 });
  const presence = light.backlight(ctx, root, { x: 420, y: 520, r: 380, stops: [[0, '#ffffff', 1], [0.25, '#fff4cc', 0.8], [0.6, '#ffd98a', 0.25], [1, '#ffd98a', 0]], breathe: 0.05, period: 4 });
  const signLight = light.backlight(ctx, root, { x: 800, y: 640, r: 900, stops: [[0, '#fffbe8', 0.9], [0.4, '#ffe9a8', 0.5], [1, '#ffe9a8', 0]], breathe: 0.02 });

  land.ground(ctx, root, { y: GROUND });
  el('path', { d: `M180,${GROUND + 8} C260,${GROUND - 52} 560,${GROUND - 60} 680,${GROUND + 8}Z`, fill: '#08050d' }, root);   // the rise Nephi kneels on
  props.steppedCity(ctx, root, { x: 1180, y: GROUND + 4, scale: 0.82 });
  const palms = [plants.palm(ctx, root, { x: 60, base: GROUND + 10, height: 400, lean: 70, seed: 21 }), plants.palm(ctx, root, { x: 760, base: GROUND + 10, height: 300, lean: -50, seed: 22 }), plants.palm(ctx, root, { x: 1540, base: GROUND + 10, height: 360, lean: -60, seed: 23 })];
  plants.shrub(ctx, root, { x: 640, base: GROUND + 4, size: 0.9, seed: 13 });
  const nephi = figures.robed(ctx, root, { x: 420, y: GROUND - 46, scale: 0.6, kind: 'nephite' });
  const people = [[860, 0.4, false], [930, 0.36, false], [1400, 0.4, true], [1470, 0.36, true], [1010, 0.3, false]]
    .map(([x, scale, flip], i) => ({ fig: figures.robed(ctx, root, { x, y: GROUND, scale, kind: i % 2 ? 'youth' : 'nephite', flip }), phase: i * 0.21 }));
  plants.grass(ctx, root, { x0: -60, x1: 1680, y: GROUND + 8, seed: 17, short: [760, 1560], tall: 0.8 });
  const dust = light.motes(ctx, root, { seed: 16, count: 120, box: [300, 80, 560, 700], rise: 180, colour: '#fffbe8' });

  const voiceIn = cues[3].start, voiceOut = cues[6].end, sign = cues[7].start, starIn = cues[8].start;
  return (t) => {
    const voice = pulse(t, voiceIn - 2, voiceOut + 2, 2.2);
    const sunset = smooth(seg(t, voiceOut - 6, sign + 1));
    const dimming = pulse(t, voiceOut - 2, sign + 2.5, 2.5) * 0.45;          // the dusk everyone expected
    const bright = smooth(seg(t, sign, sign + 3.5));                         // …and the night that did not come
    tf(sun, `translate(1150 ${r1(lerp(520, 800, sunset))})`); op(sun, 1 - 0.3 * sunset);
    op(gloom.node, dimming * (1 - bright)); op(day.node, 0.62 * bright);
    op(stars.node, 0.5 * smooth(seg(t, sign - 2, starIn))); stars.update(t);
    clouds.forEach((c) => c.update(t));
    signLight.update(t, bright * 0.8);
    column.update(t, voice); presence.update(t, voice); dust.update(t, voice);
    newStar.update(t, seg(t, starIn, starIn + 4));
    palms.forEach((p) => p.update(t));
    const lifted = smooth(seg(t, voiceIn, voiceIn + 3));                     // "Lift up your head and be of good cheer"
    nephi.update({ kneel: 1, bow: lerp(24, 2, lifted), nod: lerp(22, -16, lifted), armRaise: lerp(96, 122, lifted) + 3 * wave(t, 4), farArm: lerp(90, 116, lifted) });
    const wonder = smooth(seg(t, sign + 1, sign + 4));
    for (const { fig, phase } of people) fig.update({ nod: -18 * wonder, armRaise: 10 + 130 * wonder * (0.6 + 0.4 * Math.abs(wave(t, 3, phase))), farArm: 100 * wonder * (phase > 0.3 ? 1 : 0.2), bow: -4 * wonder });
  };
}
