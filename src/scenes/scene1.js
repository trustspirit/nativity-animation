// Scene 1 — the old promise. Isaiah writes by lamplight in Jerusalem; then the view crosses
// the sea to Samuel the Lamanite on the city wall, pointing to where a new star will rise.
import { el, op, tf, r1, rng } from '../svg.js';
import { seg, smooth, pulse, wave, lerp } from '../easing.js';
import { cueTimes, layer, look, card } from './common.js';
import * as sky from '../art/sky.js';
import * as light from '../art/light.js';
import * as land from '../art/land.js';
import * as plants from '../art/plants.js';
import * as props from '../art/props.js';
import * as figures from '../art/figures.js';

const GROUND = 732, PAN = 2000;

export function build(root, ctx) {
  const cues = cueTimes(1);
  const lin = (stops) => ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, stops);
  const skyL = layer(root), landL = layer(root), playL = layer(root), frontL = layer(root);

  // two skies: Jerusalem's teal night, and the amber dusk of the promised land
  sky.skyGradient(ctx, skyL, [[0, '#020814'], [0.4, '#062a3a'], [0.7, '#1f6a6a'], [0.88, '#7ac0a0']]);
  const dusk = sky.skyGradient(ctx, skyL, [[0, '#0a0620'], [0.4, '#3a1560'], [0.7, '#b04a5a'], [0.88, '#ffb060']]);
  const mist = [
    sky.nebula(ctx, skyL, { seed: 31, rgb: [80, 220, 200], opacity: 0.4, band: [0, 0.6] }),
    sky.nebula(ctx, skyL, { seed: 12, rgb: [150, 120, 255], opacity: 0.35, band: [0.05, 0.7], drift: -40 }),
    sky.nebula(ctx, skyL, { seed: 17, rgb: [255, 190, 140], opacity: 0.5, band: [0.45, 0.88], streak: 3.5 }),
  ];
  const stars = sky.starField(ctx, skyL, { seed: 8, count: 480, x0: -100, x1: 2100 });
  const moon = el('g', { transform: 'translate(330 190)' }, skyL);
  el('circle', { r: 120, fill: ctx.gradient('radial', {}, [[0, '#eafff6', 0.5], [1, '#eafff6', 0]]) }, moon);
  el('path', { d: 'M0,-46 A46,46 0 1 0 0,46 A34,46 0 1 1 0,-46Z', fill: '#f2fff8' }, moon);
  const vision = sky.bethlehemStar(ctx, skyL, { x: 1040, y: 170, scale: 0.42 });
  const newStar = sky.bethlehemStar(ctx, skyL, { x: 1080, y: 150, scale: 0.5 });

  // far land: each shore has its own hills, and they give way to one another as the view crosses the sea
  const homeLand = layer(landL), newLand = layer(landL);
  land.hill(ctx, homeLand, { seed: 4, y: 590, amp: 34, fill: lin([[0, '#1c5a5c'], [1, '#0e3540']]), x1: 4200 });
  land.town(ctx, homeLand, { seed: 13, x: 80, base: 590, count: 16, fill: '#0c2c36', lit: '#ffe2a0' });
  land.town(ctx, homeLand, { seed: 14, x: 760, base: 600, count: 12, fill: '#0c2c36', lit: '#ffe2a0' });
  light.haze(ctx, homeLand, { y: 640, height: 90, colour: '#7ac0a0', opacity: 0.2 });
  land.hill(ctx, newLand, { seed: 6, y: 600, amp: 40, fill: lin([[0, '#a04a6a'], [1, '#4a1f50']]), x1: 4200 });
  land.hill(ctx, newLand, { seed: 9, y: 656, amp: 20, fill: lin([[0, '#5a2456'], [1, '#22102e']]), x1: 4200 });

  // Isaiah's terrace
  const lampGlow = light.backlight(ctx, playL, { x: 720, y: 560, r: 400, stops: [[0, '#fff2c8', 0.95], [0.3, '#ffcf74', 0.5], [0.7, '#e0a04e', 0.14], [1, '#e0a04e', 0]], breathe: 0.03, period: 3 });
  // the sea between the two lands
  el('rect', { x: 1500, y: 690, width: 1100, height: 300, fill: lin([[0, '#2a8a86'], [0.4, '#0e3a44'], [1, '#061820']]) }, playL);
  const glints = [], rand = rng(5);
  for (let i = 0; i < 46; i++) glints.push({ line: el('rect', { x: r1(1520 + rand() * 1040), y: r1(700 + rand() * 60), width: r1(18 + rand() * 50), height: 1.6, fill: '#c8fff0' }, playL), period: 2 + rand() * 3, phase: rand() });
  // Samuel's city
  const wallGlow = light.backlight(ctx, playL, { x: 3240, y: 400, r: 460, stops: light.WARM_BACKLIGHT });
  const fan = light.rayFan(ctx, playL, { x: 3240, y: 420, length: 620, opacity: 0.35 });

  land.ground(ctx, playL, { y: GROUND, x1: 1560 });
  land.ground(ctx, playL, { y: GROUND, x0: 2420, x1: 4400, seed: 8 });
  plants.olive(ctx, playL, { x: 210, base: GROUND + 12, size: 0.95, seed: 14 });
  plants.shrub(ctx, playL, { x: 420, base: GROUND + 6, size: 0.8, seed: 3 });
  plants.shrub(ctx, playL, { x: 1240, base: GROUND + 6, size: 1, seed: 7 });
  plants.cypress(ctx, playL, { x: 1380, base: GROUND - 20, height: 300, fill: '#08050d' });
  plants.grass(ctx, playL, { x0: -40, x1: 1540, y: GROUND + 8, short: [520, 1060], seed: 2 });
  const desk = props.scrollDesk(ctx, playL, { x: 860, y: GROUND, scale: 1 });
  const isaiah = figures.robed(ctx, playL, { x: 650, y: GROUND, scale: 0.72, kind: 'prophet' });

  const palms = [plants.palm(ctx, playL, { x: 2500, base: GROUND + 10, height: 380, lean: 60, seed: 3 }), plants.palm(ctx, playL, { x: 3720, base: GROUND + 10, height: 320, lean: -70, seed: 6 })];
  const wall = props.cityWall(ctx, playL, { x: 2960, y: GROUND, width: 900, height: 300 });
  const samuel = figures.robed(ctx, playL, { x: 3260, y: wall.top, scale: 0.5, kind: 'nephite', flip: true });
  const crowd = [[2600, 0.5, false], [2690, 0.46, false], [2770, 0.52, false], [2850, 0.47, false], [2540, 0.44, false], [2905, 0.5, false]]
    .map(([x, scale, flip], i) => ({ fig: figures.robed(ctx, playL, { x, y: GROUND, scale, kind: i % 3 === 1 ? 'youth' : 'nephite', flip, staff: i === 2 }), phase: i * 0.17 }));
  plants.grass(ctx, playL, { x0: 2430, x1: 3000, y: GROUND + 8, seed: 12, short: [2520, 2940] });

  const dust = light.motes(ctx, frontL, { seed: 3, count: 90, box: [560, 300, 1100, 640], rise: 220 });
  const title = card(root, { y: 410, size: 84, text: '예수 그리스도의 탄생' });
  const subtitle = card(root, { y: 478, size: 28, text: '오래전부터 약속된 이야기', weight: 700, spacing: '0.3em', fill: '#e9c26b' });

  const panStart = cues[5].start - 3.5;
  return (t) => {
    const pan = smooth(seg(t, panStart, panStart + 8)), x = PAN * pan;
    look(skyL, 0.15, { x }); look(landL, 0.5, { x }); look(playL, 1, { x }); look(frontL, 1, { x });
    op(dusk.node, pan); op(homeLand, 1 - pan); op(newLand, pan);
    mist.forEach((m) => m.update(t)); stars.update(t);
    op(moon, 1 - pan);
    const seen = pulse(t, cues[2].start, cues[4].end + 2.5, 3);
    vision.update(t, 0.75 * seen); dust.update(t, seen);
    newStar.update(t, seg(t, cues[7].start, cues[7].start + 4));
    lampGlow.update(t); desk.update(t); wallGlow.update(t, pan); fan.update(t, pan);
    for (const g of glints) op(g.line, 0.25 + 0.4 * wave(t, g.period, g.phase));
    isaiah.update({ bow: 13 + wave(t, 6), armRaise: 46 + 5 * wave(t, 1.3), nod: 8 + 6 * seen });
    samuel.update({ armRaise: lerp(40, 152, smooth(seg(t, cues[6].start - 1, cues[6].start + 1.5))) + 3 * wave(t, 2.2), farArm: 46 + 4 * wave(t, 3) });
    for (const { fig, phase } of crowd) fig.update({ nod: -10, armRaise: 28 + 100 * Math.max(0, wave(t, 2.6, phase)) * (phase > 0.4 ? 1 : 0.25), bow: -4 });
    palms.forEach((p) => p.update(t));
    const show = pulse(t, 0.8, 6.4, 1.2);
    op(title, show); op(subtitle, show);
    tf(title, `translate(0 ${r1(10 * (1 - show))})`);
  };
}
