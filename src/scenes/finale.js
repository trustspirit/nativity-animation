// The finale: after everyone reads the last line, the night comes down, the star blazes out with
// turning rays, and every witness of the film — prophets of both lands, Lehi's family, the angels,
// Mary with the Child, the shepherds and wise men, Joseph Smith, the apostles and a family of today —
// steps out under it, family by family, near and far, while gold paper stars drift down and the title returns.
import { el, op, tf, r1, rng, C } from '../svg.js';
import { figure, child } from '../art/figures.js';
import { CAST } from '../art/cast.js';
import { nameTag } from '../art/tags.js';
import * as S from '../art/backdrops.js';
import { pop, card } from './common.js';
import { CLOSING } from '../script.js';
import { seg, smooth } from '../easing.js';

const STAR = [800, 210];

// Three rows by depth: the farther the row, the higher it stands and the smaller the figures.
const ROWS = { far: { y: 640, s: 0.42 }, mid: { y: 712, s: 0.52 }, front: { y: 884, s: 0.74 } };
const SKY = { y: 500, s: 0.42 };     // the angels stand in the light beside the star
const kid = (c) => ({ ...c, child: true });
const ANGEL2 = { ...CAST.gabriel, hair: 'curly', hairColor: C.hairBrown, skin: C.skin2 };

// Who stands where. Families and companions stand together under one tag; [cast, x] per person.
// Listed back to front so nearer rows overlap the farther ones.
const GROUPS = [
  { label: '이사야', row: 'far', people: [[CAST.isaiah, 400]] },
  { label: '미가', row: 'far', people: [[CAST.micah, 540]] },
  { label: '베냐민 왕', row: 'far', people: [[CAST.benjamin, 680]] },
  { label: '앨마', row: 'far', people: [[CAST.alma, 820]] },
  { label: '사무엘', row: 'far', people: [[CAST.samuel, 960]] },
  { label: '선지자 니파이', row: 'far', people: [[CAST.nephi3, 1100]] },
  { label: '시현의 천사', row: SKY, people: [[{ ...ANGEL2, face: 1, pose: 'open' }, 150]] },
  { label: '주의 사자와 천군', row: SKY, people: [[{ ...CAST.angel, face: -1, pose: 'open' }, 1410], [{ ...CAST.angel, hair: 'short', hairColor: C.hairBlond, face: -1 }, 1480]] },
  { label: '리하이 가족', row: 'mid', people: [[CAST.townswoman, 70], [CAST.lehi, 125], [CAST.nephi, 185], [CAST.sam, 240], [{ ...CAST.laman, face: -1 }, 300], [{ ...CAST.lemuel, face: -1 }, 355]] },
  { label: '조셉 스미스', row: 'mid', people: [[CAST.josephSmith, 1200], [{ outfit: 'coat1830', coat: '#3e4652', vest: '#d9cdb5', hair: 'part', hairColor: C.hairGrey, beard: C.hairGrey, beardStyle: 'short', skin: C.skin1, face: -1 }, 1255]] },
  { label: '사도들', row: 'mid', people: [[{ ...CAST.apostle, hair: 'bald', face: -1 }, 1360], [{ ...CAST.apostle, face: -1 }, 1420], [{ ...CAST.apostle, hairColor: C.hairBrown, tie: C.brick, face: -1 }, 1480], [{ ...CAST.apostle, tie: C.robeGreen, face: -1 }, 1540]] },
  { label: '동방 박사들', row: 'front', people: [[CAST.magi1, 80], [{ ...CAST.magi2, pose: 'hold' }, 160], [CAST.magi3, 240]] },
  { label: '목자들', row: 'front', people: [[{ ...CAST.shepherdOld, pose: 'hold' }, 360], [CAST.shepherdYoung, 440], [kid(CAST.shepherdBoy), 505]] },
  { label: '요셉', row: 'front', people: [[{ ...CAST.joseph, face: 1 }, 650]] },
  { label: '마리아', row: 'front', people: [[{ ...CAST.mary, pose: 'hold', baby: true }, 800]], scale: 1.22 },
  { label: '가브리엘', row: 'front', people: [[{ ...CAST.gabriel, pose: 'open', face: -1 }, 950]] },
  { label: '오늘의 가족', row: 'front', people: [[{ ...CAST.father, face: -1, pose: 'wave' }, 1160], [{ ...CAST.mother, face: -1 }, 1245], [kid({ ...CAST.girl, face: -1 }), 1320], [kid({ ...CAST.boy, face: -1, pose: 'wave' }), 1385]] },
];
// the order they step out: the far prophets, the angels, then everyone from the edges toward Mary
const ORDER = ['이사야', '미가', '베냐민 왕', '앨마', '사무엘', '선지자 니파이', '시현의 천사', '주의 사자와 천군',
  '리하이 가족', '사도들', '조셉 스미스', '동방 박사들', '오늘의 가족', '목자들', '가브리엘', '요셉', '마리아'];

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

  const people = new Map();
  const hill = { far: () => S.hills(g, fx, 652, '#2c3858', { seed: 4, amp: 18, step: 260 }),
    mid: () => S.hills(g, fx, 722, '#24304a', { seed: 5, amp: 20, step: 220 }),
    front: () => S.hills(g, fx, 890, '#1a2238', { seed: 9, amp: 10 }) };
  let lastRow = null;
  for (const grp of GROUPS) {
    const row = typeof grp.row === 'string' ? ROWS[grp.row] : grp.row;
    if (grp.row !== lastRow && hill[grp.row]) hill[grp.row]();
    lastRow = grp.row;
    const one = el('g', { opacity: 0 }, g), s = row.s * (grp.scale || 1);
    let top = Infinity;
    for (const [cast, x] of grp.people) {
      const make = cast.child ? child : figure;
      const fig = make(one, fx, { ...cast, x, y: row.y, s: cast.child ? s * 1.4 : s, mood: 'joy', blinkOffset: x / 300 });
      top = Math.min(top, fig.top);
      // the Child in Mary's arms: a soft light so He reads at a glance
      if (cast.baby) el('circle', { cx: x + 50 * s, cy: row.y - 120 * s, r: 70 * s, fill: fx.glow, opacity: 0.9 }, one);
    }
    const xs = grp.people.map(([, x]) => x), x = (Math.min(...xs) + Math.max(...xs)) / 2;
    nameTag(one, fx, { x, top, label: grp.label, s: Math.max(0.8, s * 1.1) });
    people.set(grp.label, { g: one, x, y: row.y - 100 * s });
  }
  // the near ground covers the front row's feet
  S.hills(g, fx, 900, '#141b2e', { seed: 10, amp: 8 });

  // gold paper stars drifting down
  const rand = rng(31);
  const flakes = Array.from({ length: 46 }, () => {
    const size = 5 + rand() * 9, node = el('polygon', {
      points: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k / 8) * Math.PI * 2, r = k % 2 ? size * 0.4 : size; return `${r1(Math.cos(a) * r)},${r1(Math.sin(a) * r)}`; }).join(' '),
      fill: rand() < 0.7 ? C.goldLight : C.cream, filter: fx.far, opacity: 0 }, g);
    return { node, x: rand() * 1600, y0: rand() * 1000, speed: 28 + rand() * 40, sway: rand() * 6, spin: rand() * 90 - 45 };
  });

  const title = card(g, { y: 372, size: 92, text: CLOSING.title, stroke: '#1d2a52' });
  const source = card(g, { y: 428, size: 32, text: CLOSING.source, fill: C.goldLight, weight: 400, spacing: '0.2em', stroke: '#1d2a52' });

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
    ORDER.forEach((label, i) => { const p = people.get(label); pop(p.g, t, 2 + i * 0.33, p.x, p.y + 100, { dur: 0.6, scale0: 0.3 }); });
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
