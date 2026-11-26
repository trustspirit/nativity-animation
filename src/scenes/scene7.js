// Scene 7 — Simeon in the temple. Morning light between tall columns; an old man takes the Child
// in his arms and gives thanks.
import { el, op } from '../svg.js';
import { seg, smooth, wave, lerp } from '../easing.js';
import { cueTimes, place } from './common.js';
import * as light from '../art/light.js';
import * as props from '../art/props.js';
import * as figures from '../art/figures.js';

const FLOOR = 732;

export function build(root, ctx) {
  const cues = cueTimes(7);
  const lin = (stops, a = { x1: 0, y1: 0, x2: 0, y2: 1 }) => ctx.gradient('linear', a, stops);

  // the court beyond the colonnade, full of morning
  el('rect', { x: -100, y: -100, width: 1800, height: 1100, fill: lin([[0, '#8a5220'], [0.3, '#cf8e3e'], [0.65, '#f2c478'], [1, '#c98a40']]) }, root);
  const far = el('g', { fill: '#9a6226', opacity: 0.6 }, root);
  props.templeColumns(ctx, far, { x: 275, y: 690, count: 4, gap: 350, height: 470 });
  far.querySelectorAll('[fill]').forEach((n) => n.removeAttribute('fill'));
  el('rect', { x: -100, y: 660, width: 1800, height: 80, fill: lin([[0, '#b97a34', 0], [1, '#7a4a1c', 0.8]]) }, root);
  const shafts = [[330, 700], [680, 1050], [1030, 1400], [1380, 1750]].map(([x0, x1], i) => light.shaft(ctx, root, { x0, y0: -60, x1, y1: 760, w0: 60, w1: 150, colour: '#fffdf0', opacity: 0.5 - i * 0.05 }));
  const blessing = light.backlight(ctx, root, { x: 830, y: 400, r: 420, stops: [[0, '#ffffff', 1], [0.3, '#fff6d6', 0.7], [1, '#fff6d6', 0]], breathe: 0.04 });
  const fan = light.rayFan(ctx, root, { x: 830, y: 380, length: 640, opacity: 0.5, rgb: '255,255,240', seed: 19 });

  el('rect', { x: -100, y: FLOOR, width: 1800, height: 300, fill: '#08050d' }, root);
  el('path', { d: `M-100,${FLOOR} H1700 V${FLOOR - 14} H-100Z`, fill: '#08050d' }, root);
  // two great columns frame the court; the figures stand in the open light between them
  props.templeColumns(ctx, root, { x: 90, y: FLOOR - 14, count: 2, gap: 1420, height: 600 });
  // a hanging lamp between the columns
  el('path', { d: 'M400,116 V200 M386,200 h28 l-6,26 h-16Z M1200,116 V200 M1186,200 h28 l-6,26 h-16Z', fill: '#08050d', stroke: '#08050d', 'stroke-width': 3 }, root);

  const joseph = figures.joseph(ctx, root, { x: 400, y: FLOOR - 14, scale: 0.66 });
  const mary = figures.mary(ctx, root, { x: 560, y: FLOOR - 14, scale: 0.7, pose: 'stand' });
  const simeon = figures.robed(ctx, root, { x: 960, y: FLOOR - 14, scale: 0.7, kind: 'elder', flip: true });
  const child = figures.child(ctx, root, { x: 0, y: 0, scale: 0.56 });
  const dust = light.motes(ctx, root, { seed: 21, count: 140, box: [200, 100, 1500, 700], rise: 120, colour: '#fff6d6', size: 2.6 });

  // The Child is never loose: he rests on Mary's hands until Simeon's hands are under him, then on Simeon's.
  const meet = cues[1].start, take = cues[3].start, handover = take - 2.5;
  const BASE = FLOOR - 14, MARY = 0.7, SIMEON = 0.7;
  return (t) => {
    const enter = smooth(seg(t, 0.5, meet - 1)), comeForward = smooth(seg(t, meet - 2, meet + 6));
    const offering = smooth(seg(t, handover - 2.4, handover - 0.2)) * (1 - smooth(seg(t, handover + 0.4, handover + 2.4)));
    const receiving = smooth(seg(t, handover - 2.4, handover - 0.2)), held = smooth(seg(t, handover - 0.35, handover + 0.35));
    const praise = smooth(seg(t, cues[4].start - 1, cues[4].start + 2)), fulfilled = smooth(seg(t, cues[5].start, cues[6].end));
    const jx = lerp(180, 440, enter), mx = lerp(340, 600, enter), sx = lerp(1300, 784, comeForward);

    place(joseph, jx, BASE, 0.66); joseph.update({ stride: enter < 1 ? t * 0.7 : 0, nod: 4 });
    const reach = 8 + 22 * offering;
    place(mary, mx, BASE, MARY); mary.update({ nod: 4 + 6 * offering + 5 * praise + wave(t, 6), reach });

    const raise = lerp(lerp(26, 56, receiving), 96, praise), bend = 22;
    place(simeon, sx, BASE, SIMEON, true);
    simeon.update({ stride: comeForward < 1 ? t * 0.55 : 0, bow: lerp(lerp(12, 16, receiving), 4, praise), nod: lerp(8, -14, praise) + 4 * fulfilled, armRaise: raise + 1.5 * wave(t, 5), elbow: bend, farArm: raise - 8 });

    const [ax, ay] = mary.handAt(reach), [bx, by] = simeon.hand(raise, bend);
    const fromX = mx + ax * MARY + 2, fromY = BASE + ay * MARY - 16;
    const toX = sx - bx * SIMEON + 8, toY = BASE + by * SIMEON - 20;
    place(child, lerp(fromX, toX, held), lerp(fromY, toY, held), 0.56, held > 0.5);
    child.update({ breath: wave(t, 3.4), glow: lerp(0.8, 1.5, praise) });
    blessing.update(t, praise * 0.9); fan.update(t, praise);
    shafts.forEach((s) => s.update(t)); dust.update(t);
  };
}
