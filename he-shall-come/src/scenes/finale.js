// The finale: after everyone reads the last line, the night comes down, the star blazes out with
// turning rays, and every witness of the film — prophets of both lands, Mary with the Child, the
// shepherds and wise men, Joseph Smith, an apostle and a family of today — steps out one by one
// under it, while gold paper stars drift down and the title returns.
import { el, op, tf, r1, rng, C } from '../svg.js';
import { figure, child } from '../art/figures.js';
import { CAST } from '../art/cast.js';
import { nameTag } from '../art/tags.js';
import * as S from '../art/backdrops.js';
import { pop, card } from './common.js';
import { CLOSING } from '../script.js';
import { seg, smooth } from '../easing.js';

const STAR = [800, 210];

// [label, cast, x, y, scale, extra]; the back row first so the front row stands in front of it.
const BACK = [
  ['이사야', CAST.isaiah, 150], ['미가', CAST.micah, 330], ['니파이', CAST.nephi, 510], ['베냐민 왕', CAST.benjamin, 690],
  ['앨마', CAST.alma, 910], ['사무엘', CAST.samuel, 1090], ['조셉 스미스', CAST.josephSmith, 1270], ['사도', CAST.apostle, 1450],
].map(([l, c, x]) => [l, c, x, 700, 0.6]);
const FRONT = [
  ['박사', { ...CAST.magi2, pose: 'hold' }, 230, 850, 0.72], ['목자', { ...CAST.shepherdOld, pose: 'hold' }, 420, 856, 0.72],
  ['요셉', { ...CAST.joseph, face: 1 }, 620, 860, 0.76], ['마리아', { ...CAST.mary, pose: 'hold', baby: true }, 800, 864, 0.8],
  ['가브리엘', { ...CAST.gabriel, pose: 'open', face: -1 }, 980, 860, 0.76], ['어머니', { ...CAST.mother, face: -1 }, 1170, 856, 0.72],
  ['딸', { ...CAST.girl, face: -1, child: true }, 1290, 862, 0.8], ['아버지', { ...CAST.father, face: -1, pose: 'wave' }, 1390, 856, 0.72],
];
// the order they step out: from the edges toward Mary and the Child at the centre
const ORDER = ['이사야', '사도', '미가', '조셉 스미스', '니파이', '사무엘', '베냐민 왕', '앨마', '박사', '아버지', '목자', '딸', '어머니', '요셉', '가브리엘', '마리아'];

export function buildFinale(parent, fx) {
  const g = el('g', { opacity: 0 }, parent);
  el('rect', { x: -60, y: -60, width: 1720, height: 1020, fill: fx.linear([[0, '#0b1230'], [0.6, '#1d2a52'], [1, '#3a3a5e']]) }, g);
  const sky = el('g', {}, g);
  S.stars(sky, rng(77), 140, { x: 0, y: 0, w: 1600, h: 620 });

  // rays of light turning slowly around the star
  const rays = el('g', { opacity: 0 }, g);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, b = a + 0.06;
    el('path', { d: `M0,0 L${r1(Math.cos(a) * 1300)},${r1(Math.sin(a) * 1300)} L${r1(Math.cos(b) * 1300)},${r1(Math.sin(b) * 1300)}Z`, fill: i % 2 ? '#ffe9a8' : '#fff6d8', opacity: i % 2 ? 0.16 : 0.1 }, rays);
  }
  const halo = el('circle', { cx: STAR[0], cy: STAR[1], r: 320, fill: fx.glow, opacity: 0 }, g);
  const star = el('g', {}, g);
  S.newStar(star, fx, STAR[0], STAR[1], 46);

  S.hills(g, fx, 760, '#24304a', { seed: 5, amp: 26, step: 220 });
  const people = new Map();
  for (const [label, cast, x, y, s] of [...BACK, ...FRONT]) {
    const one = el('g', { opacity: 0 }, g);
    const make = cast.child ? child : figure;
    const fig = make(one, fx, { ...cast, x, y, s: cast.child ? s * 1.4 : s, mood: 'joy', blinkOffset: x / 300 });
    nameTag(one, fx, { x, top: fig.top, label, s: Math.max(0.8, s * 1.1) });
    people.set(label, { g: one, x, y: y - 100 * s });
  }
  S.hills(g, fx, 880, '#1a2238', { seed: 9, amp: 10 });

  // gold paper stars drifting down
  const rand = rng(31);
  const flakes = Array.from({ length: 46 }, () => {
    const size = 5 + rand() * 9, node = el('polygon', {
      points: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k / 8) * Math.PI * 2, r = k % 2 ? size * 0.4 : size; return `${r1(Math.cos(a) * r)},${r1(Math.sin(a) * r)}`; }).join(' '),
      fill: rand() < 0.7 ? C.goldLight : C.cream, filter: fx.far, opacity: 0 }, g);
    return { node, x: rand() * 1600, y0: rand() * 1000, speed: 28 + rand() * 40, sway: rand() * 6, spin: rand() * 90 - 45 };
  });

  const title = card(g, { y: 420, size: 92, text: CLOSING.title, stroke: '#1d2a52' });
  const source = card(g, { y: 478, size: 32, text: CLOSING.source, fill: C.goldLight, weight: 400, spacing: '0.2em', stroke: '#1d2a52' });

  /** `t` is seconds since the finale began. */
  return (t) => {
    op(g, smooth(seg(t, 0, 1.6)));
    if (t <= 0) return;
    const burst = smooth(seg(t, 1, 3));
    op(rays, burst);
    tf(rays, `translate(${STAR[0]} ${STAR[1]}) rotate(${r1(t * 4)})`);
    op(halo, 0.9 * burst);
    const beat = 1 + 0.4 * burst + 0.04 * Math.sin(t * 2.4);
    tf(star, `translate(${STAR[0]} ${STAR[1]}) scale(${beat.toFixed(3)}) translate(${-STAR[0]} ${-STAR[1]})`);
    ORDER.forEach((label, i) => { const p = people.get(label); pop(p.g, t, 2 + i * 0.34, p.x, p.y + 100, { dur: 0.6, scale0: 0.3 }); });
    for (const f of flakes) {
      const y = ((f.y0 + f.speed * t) % 1040) - 40;
      tf(f.node, `translate(${r1(f.x + Math.sin(t + f.y0) * f.sway * 4)} ${r1(y)}) rotate(${r1(f.spin * t)})`);
      op(f.node, 0.9 * smooth(seg(t, 3, 5)));
    }
    const name = smooth(seg(t, 8.2, 9.8));
    op(title, name); op(source, smooth(seg(t, 9, 10.5)));
    tf(title, `translate(0 ${r1(14 * (1 - name))})`);
  };
}
