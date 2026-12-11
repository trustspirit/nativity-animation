// Stage sets: each draws a whole place into parallax layers and returns its actors.
// make(parent) gives { root, sky, far, mid, near }; scenes move the layers with shoot().
// The gallery draws the same sets, so what is reviewed there is what plays in the film.
import { el, C } from '../svg.js';
import { figure, child, baby } from '../art/figures.js';
import { CAST } from '../art/cast.js';
import * as A from '../art/animals.js';
import * as B from '../art/buildings.js';
import * as N from '../art/nature.js';
import * as S from '../art/backdrops.js';

export function makeLayers(parent) {
  const root = el('g', {}, parent);
  const names = ['sky', 'far', 'mid', 'near'];
  const layers = { root };
  for (const n of names) layers[n] = el('g', {}, root);
  return layers;
}

const still = { blink: true };

export function jerusalem(L, fx) {
  S.sky(L.sky, fx, 'day');
  S.sun(L.sky, fx, 1380, 150, 60);
  S.cloud(L.sky, fx, 300, 170, 1.1); S.cloud(L.sky, fx, 900, 120, 0.8);
  S.hills(L.far, fx, 500, '#9fb08c', { seed: 3, filter: 'far' });
  B.cityWall(L.far, fx, { x: 1050, y: 560, w: 900, s: 0.7 });
  B.templeJerusalem(L.far, fx, { x: 1150, y: 520, s: 0.7 });
  B.house(L.far, fx, { x: 720, y: 560, s: 0.7 }); B.house(L.far, fx, { x: 860, y: 560, w: 120, h: 150, s: 0.7, color: C.stoneLight });
  S.hills(L.mid, fx, 620, '#c9a86e', { seed: 8, amp: 20 });
  N.olive(L.mid, fx, { x: 140, y: 700, s: 1.1 }); N.olive(L.mid, fx, { x: 1480, y: 690, s: 0.9, seed: 9 });
  S.hills(L.near, fx, 720, '#b08d55', { seed: 5, amp: 14 });
  const isaiah = figure(L.near, fx, { ...CAST.isaiah, x: 560, y: 800, s: 1.2, ...still });
  const man = figure(L.near, fx, { ...CAST.townsman, x: 820, y: 810, s: 1, face: -1, blinkOffset: 0.6 });
  const woman = figure(L.near, fx, { ...CAST.townswoman, x: 940, y: 815, s: 0.95, face: -1, blinkOffset: 1 });
  const boy = child(L.near, fx, { ...CAST.shepherdBoy, x: 1040, y: 820, face: -1, mood: 'awe', blinkOffset: 1.7 });
  N.grass(L.near, fx, { x: 300, y: 820 }); N.grass(L.near, fx, { x: 1300, y: 830, s: 1.2 });
  return { isaiah, man, woman, boy, cast: [[isaiah, '이사야', 'isaiah']] };
}

/** A hill above the little town of Bethlehem, from day into night (Micah). */
export function micahHill(L, fx) {
  const day = S.sky(L.sky, fx, 'dusk');
  const night = S.sky(L.sky, fx, 'night', { seed: 9, stars: 110 });
  const sun = el('g', {}, L.sky);
  S.sun(sun, fx, 1180, 470, 70, '#fbd38a');
  S.hills(L.far, fx, 520, '#8a7a8a', { seed: 61, amp: 50, step: 240, filter: 'far' });
  const town = el('g', {}, L.far);
  const lit = el('g', {}, L.far);
  for (const [x, w, h] of [[1060, 80, 70], [1130, 64, 96], [1200, 96, 72], [1290, 70, 84], [1350, 60, 60]]) {
    B.house(town, fx, { x, y: 540, w, h, s: 0.75, color: '#c8a878', door: false, beams: false });
    B.house(lit, fx, { x, y: 540, w, h, s: 0.75, color: '#4a5a70', lit: true, door: false, beams: false });
  }
  S.hills(L.mid, fx, 600, '#b98a5a', { seed: 62, amp: 30 });
  N.olive(L.mid, fx, { x: 820, y: 640, s: 0.7, seed: 12 });
  N.cypress(L.mid, fx, { x: 960, y: 640, h: 200 });
  el('path', { d: 'M-40,900 L-40,640 Q220,600 520,680 Q640,720 700,900Z', fill: '#9a6f45', filter: fx.lift }, L.near);
  const micah = figure(L.near, fx, { ...CAST.micah, x: 360, y: 700, s: 1.15, ...still });
  N.bush(L.near, fx, { x: 120, y: 690, w: 140, color: C.leafDark });
  N.grass(L.near, fx, { x: 560, y: 760, s: 1.3 });
  return { micah, day, night, sun, town, lit, cast: [[micah, '미가', 'micah']] };
}

export function wilderness(L, fx) {
  S.sky(L.sky, fx, 'dusk');
  S.sun(L.sky, fx, 980, 520, 80, '#fbd38a');
  S.hills(L.far, fx, 560, '#c98a5a', { seed: 11, amp: 60, step: 260, filter: 'far' });
  S.hills(L.mid, fx, 650, '#d9a066', { seed: 12, amp: 40, step: 300 });
  B.tent(L.mid, fx, { x: 1240, y: 690, s: 1.2 }); B.tent(L.mid, fx, { x: 1440, y: 660, s: 0.8, color: C.robeOchre });
  N.palm(L.mid, fx, { x: 120, y: 720, h: 420, lean: 70 }); N.palm(L.mid, fx, { x: 1560, y: 690, h: 280, lean: -50, seed: 4 });
  S.hills(L.near, fx, 740, '#b9773f', { seed: 13, amp: 16 });
  const camel = A.camel(L.near, fx, { x: 1180, y: 800, s: 1.1, face: -1 });
  // Laman and Lemuel a little apart by the camel, half turned away; Sam beside Nephi
  const laman = figure(L.near, fx, { ...CAST.laman, x: 1000, y: 816, s: 1.05, face: 1, pose: 'rest', blinkOffset: 0.4 });
  const lemuel = figure(L.near, fx, { ...CAST.lemuel, x: 1100, y: 822, s: 1.0, face: -1, pose: 'rest', blinkOffset: 1.7 });
  const lehi = figure(L.near, fx, { ...CAST.lehi, x: 400, y: 820, s: 1.1, pose: 'rest' });
  const sariah = figure(L.near, fx, { ...CAST.townswoman, x: 290, y: 824, s: 0.95, blinkOffset: 2 });
  const nephi = figure(L.near, fx, { ...CAST.nephi, x: 590, y: 820, s: 1.05, face: -1, blinkOffset: 1 });
  const sam = figure(L.near, fx, { ...CAST.sam, x: 730, y: 822, s: 1.0, face: -1, blinkOffset: 2.6 });
  return { lehi, nephi, sariah, sam, laman, lemuel, camel, cast: [[sariah, '새라이아'], [lehi, '리하이'], [nephi, '니파이', 'nephi'], [sam, '샘'], [laman, '레이맨'], [lemuel, '레뮤엘']] };
}

/** Nephi's vision: a mountain at night, the angel of the vision, and a paper window opening onto Nazareth. */
export function vision(L, fx) {
  S.sky(L.sky, fx, 'night', { seed: 14, stars: 120 });
  S.hills(L.far, fx, 560, '#26324a', { seed: 111, amp: 80, step: 300, filter: 'far' });
  // the window into the vision: Nazareth by day, with Mary (`mary`, then `motherAndChild`)
  const win = el('g', {}, L.mid);
  const clip = el('clipPath', { id: 'vision-window' }, win);
  el('circle', { cx: 1060, cy: 380, r: 250 }, clip);
  const inside = el('g', { 'clip-path': 'url(#vision-window)' }, win);
  el('rect', { x: 800, y: 120, width: 520, height: 520, fill: fx.linear([[0, '#bcd6d6'], [1, '#f3e6c4']]) }, inside);
  S.hills(inside, fx, 470, '#b8a878', { seed: 112, amp: 24 });
  for (const [x, w, h] of [[900, 90, 70], [990, 70, 90], [1210, 100, 66]]) B.house(inside, fx, { x, y: 480, w, h, s: 0.8, color: '#e0cca6', door: false, beams: false });
  S.hills(inside, fx, 560, '#c9aa6e', { seed: 113, amp: 10 });
  const mary = el('g', {}, inside), motherAndChild = el('g', { opacity: 0 }, inside);
  figure(mary, fx, { ...CAST.mary, x: 1080, y: 610, s: 1, mood: 'calm', blinkOffset: 0.6 });
  figure(motherAndChild, fx, { ...CAST.mary, x: 1080, y: 610, s: 1, pose: 'hold', baby: true, mood: 'joy', blinkOffset: 0.6 });
  el('circle', { cx: 1060, cy: 380, r: 250, fill: 'none', stroke: C.cream, 'stroke-width': 18, filter: fx.lift }, win);
  el('circle', { cx: 1060, cy: 380, r: 300, fill: fx.glow, opacity: 0.35 }, L.sky);
  el('path', { d: 'M-500,900 L-500,640 Q100,560 420,600 Q640,640 760,900Z', fill: '#3a4660', filter: fx.lift }, L.near);
  N.rock(L.near, fx, { x: 140, y: 700, w: 120, color: '#2e3a50' });
  const nephi = figure(L.near, fx, { ...CAST.nephi, x: 300, y: 690, s: 1.1, mood: 'awe' });
  const angelG = el('g', {}, L.near);
  const angel = figure(angelG, fx, { ...CAST.gabriel, hair: 'curly', hairColor: C.hairBrown, skin: C.skin2, x: 520, y: 660, s: 1.05, face: -1, pose: 'point', mood: 'calm', blinkOffset: 1.2 });
  return { win, mary, motherAndChild, nephi, angel, angelG, cast: [[nephi, '니파이'], [angel, '시현의 천사', 'visionAngel']] };
}

/** King Benjamin on his tower; the people in tents with their doors toward him. */
export function benjaminTower(L, fx) {
  S.sky(L.sky, fx, 'day');
  S.cloud(L.sky, fx, 300, 150, 1); S.cloud(L.sky, fx, 1300, 110, 0.8);
  S.hills(L.far, fx, 520, '#9cb08a', { seed: 121, filter: 'far' });
  B.steppedTemple(L.far, fx, { x: 1320, y: 560, s: 0.6 });
  S.hills(L.mid, fx, 640, '#b8a070', { seed: 122, amp: 20 });
  for (const [x, y, s, c] of [[180, 700, 0.8, C.robeBrown], [380, 690, 0.7, C.robeOchre], [1180, 690, 0.7, C.robeTeal], [1400, 700, 0.8, C.robeBrown]]) B.tent(L.mid, fx, { x, y, s, color: c });
  const tower = el('g', { filter: fx.lift }, L.mid);
  for (const x of [700, 900]) el('rect', { x: x - 10, y: 470, width: 20, height: 260, fill: C.woodDark }, tower);
  for (const y of [560, 650]) el('path', { d: `M700,${y} L900,${y + 60} L900,${y + 70} L700,${y + 10}Z`, fill: C.wood }, tower);
  el('rect', { x: 660, y: 456, width: 280, height: 24, fill: C.wood }, tower);
  el('rect', { x: 660, y: 410, width: 280, height: 10, fill: C.woodLight }, tower);
  for (let x = 670; x <= 930; x += 52) el('rect', { x, y: 410, width: 8, height: 50, fill: C.woodLight }, tower);
  const benjamin = figure(L.mid, fx, { ...CAST.benjamin, x: 800, y: 458, s: 0.95, mood: 'calm' });
  S.hills(L.near, fx, 760, '#a88a58', { seed: 123, amp: 8 });
  const crowd = [];
  for (const [x, y, s, o] of [[250, 850, 1, { ...CAST.nephiteMan }], [380, 856, 0.95, { ...CAST.nephiteWoman }], [1180, 852, 1, { ...CAST.townsman, skin: C.skin3 }], [1320, 858, 0.95, { ...CAST.nephiteWoman, robe: C.robePlum }]]) {
    crowd.push(figure(L.near, fx, { ...o, x, y, s, face: x > 800 ? -1 : 1, mood: 'awe', blinkOffset: x / 400 }));
  }
  child(L.near, fx, { ...CAST.shepherdBoy, skin: C.skin3, x: 480, y: 860, s: 1.1, mood: 'joy' });
  return { benjamin, cast: [[benjamin, '베냐민 왕', 'benjamin']] };
}

/** Alma teaching the people of Gideon. */
export function gideon(L, fx) {
  S.sky(L.sky, fx, 'spring');
  S.cloud(L.sky, fx, 500, 140, 1.1);
  S.hills(L.far, fx, 540, '#8fa880', { seed: 131, filter: 'far' });
  B.thatchHouse(L.mid, fx, { x: 260, y: 650, s: 0.9 }); B.thatchHouse(L.mid, fx, { x: 1300, y: 640, s: 0.8, w: 150 });
  N.palm(L.mid, fx, { x: 1500, y: 670, h: 300, lean: -40, seed: 6 }); N.bush(L.mid, fx, { x: 480, y: 660, w: 140 });
  S.hills(L.near, fx, 720, '#c2a070', { seed: 132, amp: 10 });
  const alma = figure(L.near, fx, { ...CAST.alma, x: 560, y: 830, s: 1.15, pose: 'open', mood: 'calm' });
  const people = [[800, 840, 1, CAST.nephiteWoman], [930, 846, 1.05, CAST.nephiteMan], [1060, 842, 0.95, { ...CAST.townswoman, skin: C.skin3 }]].map(([x, y, s, o]) =>
    figure(L.near, fx, { ...o, x, y, s, face: -1, mood: 'awe', blinkOffset: x / 300 }));
  child(L.near, fx, { ...CAST.nephiteWoman, x: 1160, y: 850, s: 1.1, face: -1, mood: 'joy' });
  return { alma, people, cast: [[alma, '앨마', 'alma']] };
}

/** Samuel the Lamanite on the wall of Zarahemla; Nephites below. `glow` and `starSketch` foretell the signs. */
export function samuelWall(L, fx) {
  S.sky(L.sky, fx, 'dusk');
  const glow = el('rect', { x: -500, y: -500, width: 2600, height: 1300, fill: '#ffe2a0', opacity: 0 }, L.sky);
  const starSketch = el('g', { opacity: 0 }, L.sky);
  S.newStar(starSketch, fx, 1300, 150, 26);
  S.hills(L.far, fx, 540, '#7a6070', { seed: 141, filter: 'far' });
  B.steppedTemple(L.far, fx, { x: 300, y: 580, s: 0.7, color: '#a8805a' });
  B.cityWall(L.mid, fx, { x: 1050, y: 760, w: 900, h: 220, color: '#a8957a', gate: true });
  const samuel = figure(L.mid, fx, { ...CAST.samuel, x: 1050, y: 512, s: 0.95, face: -1, pose: 'raise1', mood: 'calm' });
  S.hills(L.near, fx, 780, '#8a6a4a', { seed: 142, amp: 6 });
  const crowd = [[260, 850, 1, CAST.nephiteMan], [400, 856, 1, { ...CAST.townsman, skin: C.skin3 }], [540, 852, 0.95, CAST.nephiteWoman], [180, 860, 1.05, { ...CAST.nephiteMan, robe: C.robeRed }]].map(([x, y, s, o], i) =>
    figure(L.near, fx, { ...o, x, y, s, mood: i % 2 ? 'awe' : 'sorrow', pose: i === 0 ? 'point' : 'rest', blinkOffset: x / 300 }));
  return { samuel, glow, starSketch, crowd, cast: [[samuel, '사무엘', 'samuel']] };
}

export function sea(L, fx) {
  S.sky(L.sky, fx, 'day');
  S.cloud(L.sky, fx, 260, 140, 1); S.cloud(L.sky, fx, 1200, 200, 1.3); S.cloud(L.sky, fx, 700, 90, 0.7);
  S.sea(L.far, fx, 600);
  const boat = el('g', {}, L.mid);
  B.ship(boat, fx, { x: 800, y: 720, s: 1.2 });
  el('animateTransform', { attributeName: 'transform', type: 'rotate', values: '-1.5 800 720;1.5 800 720;-1.5 800 720', dur: '6s', repeatCount: 'indefinite' }, boat);
  for (const [x, y, s] of [[300, 300, 1], [360, 270, 0.8], [1320, 360, 0.9]]) A.bird(L.sky, fx, { x, y, s, color: '#3a4a5a' });
  S.sea(L.near, fx, 780, { color: '#2f5f76', bands: 2 });
  return { boat, cast: [] };
}

/** Nazareth in the morning: Mary at her door, and the angel Gabriel in light (shown with `gabrielG`). */
export function nazareth(L, fx) {
  S.sky(L.sky, fx, 'dawn');
  S.cloud(L.sky, fx, 420, 160, 0.9, '#f8ecdc'); S.cloud(L.sky, fx, 1240, 110, 0.7, '#f8ecdc');
  S.hills(L.far, fx, 520, '#a9a08a', { seed: 41, amp: 50, step: 220, filter: 'far' });
  for (const [x, w, h] of [[980, 90, 70], [1080, 70, 90], [1170, 100, 66], [1300, 80, 80]]) B.house(L.far, fx, { x, y: 540, w, h, s: 0.7, color: '#d8c4a0', door: false, beams: false });
  S.hills(L.mid, fx, 640, '#c9b07a', { seed: 42, amp: 24 });
  N.cypress(L.mid, fx, { x: 1460, y: 680, h: 260 }); N.olive(L.mid, fx, { x: 120, y: 690, s: 0.8, seed: 5 });
  S.hills(L.near, fx, 760, '#b8955c', { seed: 43, amp: 10 });
  B.house(L.near, fx, { x: 360, y: 780, w: 260, h: 220, color: C.sandLight });
  N.flowers(L.near, fx, { x: 560, y: 790 }); N.grass(L.near, fx, { x: 1320, y: 800, s: 1.2 });
  const mary = figure(L.near, fx, { ...CAST.mary, x: 620, y: 812, s: 1.1, mood: 'awe', ...still });
  const gabrielG = el('g', {}, L.near);
  const gabriel = figure(gabrielG, fx, { ...CAST.gabriel, x: 1040, y: 790, s: 1.18, face: -1, pose: 'open', mood: 'calm', blinkOffset: 1.3 });
  return { mary, gabriel, gabrielG, cast: [[mary, '마리아'], [gabriel, '가브리엘', 'gabriel']] };
}

/** The road to Bethlehem at dusk; Joseph leads the donkey with Mary on it. Move `travelers`. */
export function journey(L, fx) {
  S.sky(L.sky, fx, 'dusk');
  S.sun(L.sky, fx, 300, 470, 60, '#fbd38a');
  S.hills(L.far, fx, 500, '#8a7a8a', { seed: 51, amp: 40, step: 260, filter: 'far' });
  for (const [x, w, h] of [[1180, 80, 70], [1250, 64, 96], [1320, 96, 72], [1410, 70, 84]]) B.house(L.far, fx, { x, y: 510, w, h, s: 0.7, color: '#c8a878', door: false, beams: false });
  S.hills(L.mid, fx, 620, '#c08a58', { seed: 52, amp: 30 });
  N.palm(L.mid, fx, { x: 220, y: 660, h: 300, lean: 40, seed: 3 }); N.palm(L.mid, fx, { x: 1500, y: 650, h: 260, lean: -30, seed: 8 });
  S.hills(L.near, fx, 740, '#a8743f', { seed: 53, amp: 8 });
  el('path', { d: 'M-500,790 Q600,750 2100,770 L2100,830 Q600,810 -500,850Z', fill: '#c9a06a', filter: fx.far }, L.near);
  const travelers = el('g', {}, L.near);
  A.donkey(travelers, fx, { x: 0, y: 800, s: 1.4 });
  const mary = figure(travelers, fx, { ...CAST.mary, x: -24, y: 700, s: 0.85, kneel: true, mood: 'calm', blinkOffset: 0.8 });
  const joseph = figure(travelers, fx, { ...CAST.joseph, x: 250, y: 806, s: 1.05, pose: 'hold', staff: true, mood: 'calm', blinkOffset: 1.6 });
  N.rock(L.near, fx, { x: 1380, y: 830 }); N.grass(L.near, fx, { x: 120, y: 840, s: 1.2 });
  return { travelers, mary, joseph, cast: [[mary, '마리아'], [joseph, '요셉']] };
}

/** The stable in Bethlehem under the star: the Child in the manger, Mary, Joseph, the animals, and the shepherds who come (`shepherdsWalk`, then `shepherdsKneel`). */
export function stableNight(L, fx) {
  S.sky(L.sky, fx, 'night', { seed: 7, stars: 120 });
  const star = el('g', {}, L.sky);
  S.newStar(star, fx, 900, 130, 30);
  const beam = el('path', { d: 'M880,150 L920,150 L1040,560 L760,560Z', fill: fx.glow, opacity: 0.35 }, L.sky);
  S.hills(L.far, fx, 520, '#2b3d52', { seed: 71, filter: 'far' });
  for (const [x, w, h] of [[140, 90, 80], [240, 70, 110], [1340, 110, 80], [1460, 80, 95]]) B.house(L.far, fx, { x, y: 530, w, h, s: 0.75, color: '#4a5a70', lit: true, door: false, beams: false });
  S.hills(L.mid, fx, 640, '#33485a', { seed: 72, amp: 20 });
  B.inn(L.mid, fx, { x: 300, y: 690, s: 0.9, color: '#8a8070' });
  S.hills(L.near, fx, 760, '#3d4a4a', { seed: 73, amp: 6 });
  el('ellipse', { cx: 900, cy: 700, rx: 420, ry: 260, fill: fx.glow, opacity: 0.8 }, L.near);
  B.stable(L.near, fx, { x: 900, y: 800, w: 560, manger: false });
  A.ox(L.near, fx, { x: 1060, y: 780, s: 0.8, face: -1 });
  A.donkey(L.near, fx, { x: 760, y: 785, s: 0.75 });
  const joseph = figure(L.near, fx, { ...CAST.joseph, x: 1010, y: 830, s: 1.05, face: -1, staff: true, mood: 'joy', blinkOffset: 1.2 });
  el('path', { d: 'M820,790 L980,790 L955,840 L845,840Z', fill: C.wood, filter: fx.lift }, L.near);
  el('path', { d: 'M815,792 Q900,770 985,792 L980,802 L820,802Z', fill: C.straw, filter: fx.lift }, L.near);
  const infant = baby(L.near, fx, { x: 895, y: 786, s: 0.95 });
  const mary = figure(L.near, fx, { ...CAST.mary, x: 760, y: 846, s: 1.05, kneel: true, pose: 'hold', mood: 'joy', blinkOffset: 0.4 });
  const shepherdsWalk = el('g', {}, L.near), shepherdsKneel = el('g', { opacity: 0 }, L.near);
  const walk = [
    figure(shepherdsWalk, fx, { ...CAST.shepherdOld, x: 470, y: 850, s: 1.05, mood: 'awe' }),
    figure(shepherdsWalk, fx, { ...CAST.shepherdYoung, x: 340, y: 856, s: 1, mood: 'joy', blinkOffset: 1 }),
    child(shepherdsWalk, fx, { ...CAST.shepherdBoy, x: 560, y: 860, s: 1.1, mood: 'joy', blinkOffset: 2 }),
  ];
  const kneel = [
    figure(shepherdsKneel, fx, { ...CAST.shepherdOld, x: 470, y: 850, s: 1.05, kneel: true, pose: 'pray', mood: 'calm' }),
    figure(shepherdsKneel, fx, { ...CAST.shepherdYoung, x: 340, y: 856, s: 1, kneel: true, pose: 'pray', mood: 'joy' }),
    child(shepherdsKneel, fx, { ...CAST.shepherdBoy, x: 570, y: 860, s: 1.1, kneel: true, pose: 'pray', mood: 'joy' }),
  ];
  A.lamb(shepherdsWalk, fx, { x: 620, y: 866 }); A.lamb(shepherdsKneel, fx, { x: 630, y: 866 });
  return { star, beam, mary, joseph, infant, shepherdsWalk, shepherdsKneel,
    cast: [[mary, '마리아'], [joseph, '요셉']],
    shepherdCast: { walk: [[walk[0], '목자'], [walk[1], '목자'], [walk[2], '목동']], kneel: [[kneel[0], '목자'], [kneel[1], '목자'], [kneel[2], '목동']] } };
}

export function shepherdsField(L, fx) {
  S.sky(L.sky, fx, 'night', { seed: 4 });
  S.newStar(L.sky, fx, 360, 120, 20);
  S.hills(L.far, fx, 470, '#2b3d52', { seed: 21, filter: 'far' });
  for (const [x, w, h] of [[180, 90, 80], [270, 70, 110], [360, 110, 80], [470, 80, 95]]) B.house(L.far, fx, { x, y: 470, w, h, s: 0.7, color: '#4a5a70', lit: true, door: false, beams: false });
  // the heavenly host: figures of light across the sky, no wings
  const host = el('g', {}, L.far);
  const SPOTS = [[700, 330, 0.5], [860, 280, 0.55], [1020, 250, 0.6], [1380, 260, 0.55], [1520, 320, 0.5], [600, 400, 0.45], [1640, 400, 0.45], [1260, 210, 0.5], [920, 190, 0.45]];
  const hostFigs = SPOTS.map(([x, y, s], i) => {
    const g = el('g', {}, host);
    figure(g, fx, { ...CAST.angel, hair: ['curly', 'short', 'long', 'short'][i % 4], hairColor: [C.hairBrown, C.hair, C.hairBlond, C.hairGrey][i % 4],
      skin: [C.skin1, C.skin2, C.skin3, C.skin4][i % 4], x, y, s, pose: i % 2 ? 'raise' : 'open', mood: 'joy', face: x > 1120 ? -1 : 1, blinkOffset: i * 0.37 });
    return { g, x, y: y - 120 * s };
  });
  // the glory of the Lord shone round about them: a warm light that spreads from the angel over the field
  const glory = el('g', { opacity: 0 }, L.root);
  el('rect', { x: -500, y: -500, width: 2600, height: 1900, fill: '#ffe7a8', opacity: 0.16 }, glory);
  el('ellipse', { cx: 1120, cy: 460, rx: 760, ry: 560, fill: fx.glow }, glory);
  S.hills(L.mid, fx, 600, '#2f5a5e', { seed: 22, amp: 60 });
  const angelG = el('g', {}, L.mid);
  const angel = figure(angelG, fx, { ...CAST.angel, x: 1120, y: 560, s: 1.15, face: -1, pose: 'open', mood: 'joy' });
  S.hills(L.near, fx, 720, '#244a55', { seed: 23, amp: 20 });
  for (const [x, y, s, f] of [[250, 760, 1, 1], [380, 790, 0.9, 1], [520, 770, 0.85, -1], [180, 820, 1.1, 1], [640, 810, 0.8, 1]]) A.sheep(L.near, fx, { x, y, s, face: f });
  A.lamb(L.near, fx, { x: 450, y: 830 });
  const old = figure(L.near, fx, { ...CAST.shepherdOld, x: 790, y: 830, s: 1.1, mood: 'awe' });
  const young = figure(L.near, fx, { ...CAST.shepherdYoung, x: 920, y: 836, s: 1.05, mood: 'awe', blinkOffset: 1 });
  const boy = child(L.near, fx, { ...CAST.shepherdBoy, x: 690, y: 840, s: 1.1, mood: 'awe', blinkOffset: 2 });
  L.root.appendChild(glory);
  return { angel, angelG, host, hostFigs, glory, old, young, boy, cast: [[angel, '주의 사자', 'angel'], [old, '목자'], [young, '목자'], [boy, '목동']] };
}

export function signNight(L, fx) {
  S.sky(L.sky, fx, 'sign');
  const sun = el('g', {}, L.sky);
  S.sun(sun, fx, 380, 470, 64, '#fbe3a0');
  const star = el('g', {}, L.sky);
  S.newStar(star, fx, 1180, 160, 28);
  S.hills(L.far, fx, 520, '#d79a5e', { seed: 31, filter: 'far' });
  B.steppedTemple(L.far, fx, { x: 1160, y: 600, s: 0.95 });
  B.thatchHouse(L.mid, fx, { x: 300, y: 620, s: 0.9 }); B.thatchHouse(L.mid, fx, { x: 520, y: 600, w: 130, s: 0.75 });
  N.palm(L.mid, fx, { x: 760, y: 640, h: 300, lean: 30, seed: 7 });
  S.hills(L.near, fx, 680, '#b97a45', { seed: 32, amp: 20 });
  const nephi = figure(L.near, fx, { ...CAST.nephi3, x: 640, y: 830, s: 1.15, pose: 'raise', mood: 'joy' });
  const man = figure(L.near, fx, { ...CAST.nephiteMan, x: 820, y: 830, s: 1.05, pose: 'point', mood: 'awe', blinkOffset: 1 });
  const woman = figure(L.near, fx, { ...CAST.nephiteWoman, x: 940, y: 834, s: 1, mood: 'awe', blinkOffset: 1.5 });
  const kid = child(L.near, fx, { ...CAST.nephiteWoman, x: 1040, y: 840, s: 1.1, mood: 'joy', pose: 'wave', blinkOffset: 2 });
  const other = figure(L.near, fx, { ...CAST.nephiteMan, x: 400, y: 840, s: 1.05, mood: 'awe', skin: C.skin2, robe: C.robeRed, blinkOffset: 0.4 });
  return { nephi, man, woman, kid, other, sun, star, cast: [[nephi, '니파이']] };
}

/** Zarahemla at dusk, the day set apart: Nephi prays alone (`kneeling`), then rises with joy (`risen`). */
export function zarahemla(L, fx) {
  S.sky(L.sky, fx, 'dusk');
  S.hills(L.far, fx, 540, '#8a6a6a', { seed: 81, filter: 'far' });
  B.steppedTemple(L.far, fx, { x: 1200, y: 600, s: 0.8, color: '#a8805a' });
  B.thatchHouse(L.mid, fx, { x: 240, y: 640, s: 0.85, color: '#a89a80' }); B.thatchHouse(L.mid, fx, { x: 430, y: 620, w: 130, s: 0.7, color: '#a89a80' });
  N.palm(L.mid, fx, { x: 1500, y: 660, h: 300, lean: -30, seed: 5 });
  S.hills(L.near, fx, 700, '#8a5a3a', { seed: 82, amp: 14 });
  const light = el('path', { d: 'M640,-400 L800,-400 L900,840 L540,840Z', fill: '#fff1c0', style: 'mix-blend-mode:screen', opacity: 0 }, L.near);
  const kneeling = el('g', {}, L.near), risen = el('g', { opacity: 0 }, L.near);
  const nephi = figure(kneeling, fx, { ...CAST.nephi3, x: 720, y: 830, s: 1.15, kneel: true, pose: 'pray', mood: 'sorrow' });
  const nephiUp = figure(risen, fx, { ...CAST.nephi3, x: 720, y: 830, s: 1.15, pose: 'raise1', mood: 'joy' });
  const crowd = el('g', {}, L.near);
  for (const [x, y, s, c, sk] of [[1080, 836, 1, C.robeRed, C.skin3], [1200, 840, 1.05, C.robeGrey, C.skin2], [1320, 834, 0.95, C.robeBrown, C.skin3]]) {
    figure(crowd, fx, { robe: c, robe2: C.sand, hair: 'short', hairColor: C.hair, beard: C.hair, beardStyle: 'short', skin: sk, x, y, s, face: -1, mood: 'sorrow', blinkOffset: x / 500 });
  }
  return { light, kneeling, risen, nephi, nephiUp, cast: [[nephi, '니파이']], castUp: [[nephiUp, '니파이']] };
}

/** The wise men follow the star across the desert night. Move `caravan`. */
export function magiDesert(L, fx) {
  S.sky(L.sky, fx, 'night', { seed: 12, stars: 130 });
  S.newStar(L.sky, fx, 300, 140, 30);
  S.hills(L.far, fx, 560, '#3a3450', { seed: 91, amp: 50, step: 300, filter: 'far' });
  S.hills(L.mid, fx, 650, '#6a5a6a', { seed: 92, amp: 40, step: 360 });
  N.palm(L.mid, fx, { x: 1380, y: 690, h: 260, lean: -20, seed: 9 });
  S.hills(L.near, fx, 760, '#8a6a5a', { seed: 93, amp: 10 });
  const caravan = el('g', {}, L.near);
  A.camel(caravan, fx, { x: 1080, y: 830, s: 1.3, face: -1 });
  const m1 = figure(caravan, fx, { ...CAST.magi1, x: 520, y: 836, s: 1.05, face: -1, mood: 'awe', blinkOffset: 0.3 });
  const m2 = figure(caravan, fx, { ...CAST.magi2, x: 680, y: 830, s: 1.1, face: -1, pose: 'point', mood: 'joy', blinkOffset: 1.1 });
  const m3 = figure(caravan, fx, { ...CAST.magi3, x: 840, y: 834, s: 1.05, face: -1, mood: 'awe', blinkOffset: 1.9 });
  return { caravan, m1, m2, m3, cast: [[m1, '박사'], [m2, '박사', 'magi'], [m3, '박사']] };
}

/** Hiram, Ohio, 1832: Joseph Smith and Sidney Rigdon at the Johnson farm, light from above. */
export function hiram(L, fx) {
  S.sky(L.sky, fx, 'spring');
  S.cloud(L.sky, fx, 300, 130, 1); S.cloud(L.sky, fx, 1300, 170, 1.2);
  S.hills(L.far, fx, 540, '#9cb886', { seed: 101, filter: 'far' });
  B.farmhouse(L.mid, fx, { x: 1060, y: 660, s: 0.95 });
  N.oak(L.mid, fx, { x: 220, y: 660, s: 1.1, seed: 11 });
  S.hills(L.near, fx, 690, '#86a86c', { seed: 102, amp: 12 });
  const light = el('ellipse', { cx: 640, cy: 420, rx: 520, ry: 520, fill: fx.glow, opacity: 0 }, L.mid);
  B.fence(L.near, fx, { x: 1200, y: 760, w: 380 });
  const joseph = figure(L.near, fx, { ...CAST.josephSmith, x: 560, y: 826, s: 1.12, pose: 'open', mood: 'joy' });
  const sidney = figure(L.near, fx, { outfit: 'coat1830', coat: '#3e4652', vest: '#d9cdb5', hair: 'part', hairColor: C.hairGrey, beard: C.hairGrey, beardStyle: 'short', skin: C.skin1, x: 800, y: 830, s: 1.05, face: -1, mood: 'awe', blinkOffset: 1.4 });
  N.flowers(L.near, fx, { x: 340, y: 850, color: C.gold }); N.grass(L.near, fx, { x: 920, y: 850 });
  return { light, joseph, sidney, cast: [[joseph, '조셉 스미스', 'josephSmith'], [sidney, '시드니 리그돈']] };
}

/** The year 2000: an apostle at the pulpit before the organ, other apostles beside him. */
export function apostles(L, fx) {
  el('rect', { x: -500, y: -500, width: 2600, height: 1900, fill: '#3a3030' }, L.sky);
  el('ellipse', { cx: 800, cy: 300, rx: 900, ry: 520, fill: fx.glow, opacity: 0.5 }, L.sky);
  const organ = el('g', { filter: fx.far }, L.far);
  for (let i = 0; i < 25; i++) {
    const x = 300 + i * 42, h = 260 + 140 * Math.sin((i / 24) * Math.PI);
    el('rect', { x, y: 560 - h, width: 30, height: h, rx: 14, fill: i % 2 ? '#d9b65c' : '#c9a24a' }, organ);
    el('path', { d: `M${x + 6},${560 - h + 40} L${x + 24},${560 - h + 40} L${x + 15},${560 - h + 54}Z`, fill: '#6a5020' }, organ);
  }
  el('rect', { x: 260, y: 540, width: 1080, height: 40, fill: '#8a6a48' }, organ);
  el('rect', { x: -500, y: 560, width: 2600, height: 600, fill: '#6a4a36', filter: fx.lift }, L.mid);
  for (const x of [-100, 1000, 1160, 1320, 1480, 1640]) {
    figure(L.mid, fx, { ...CAST.apostle, x, y: 760, s: 0.95, face: x > 800 ? -1 : 1, hair: x % 3 ? 'part' : 'bald', hairColor: [C.hairGrey, C.hairBrown, C.hairGrey][Math.abs(x) % 3], tie: [C.robeBlue, C.brick, C.robeGreen, C.gold][Math.abs(x / 10) % 4 | 0], mood: 'calm', blinkOffset: x / 700 });
  }
  const apostle = figure(L.near, fx, { ...CAST.apostle, x: 640, y: 800, s: 1.3, pose: 'rest', mood: 'calm' });
  const pulpit = el('g', { filter: fx.lift }, L.near);
  el('path', { d: 'M540,740 L780,740 L760,920 L560,920Z', fill: C.wood }, pulpit);
  el('rect', { x: 528, y: 728, width: 264, height: 22, fill: C.woodLight }, pulpit);
  el('rect', { x: 690, y: 712, width: 80, height: 18, fill: C.cream, transform: 'rotate(-5 730 720)' }, pulpit);
  el('path', { d: 'M600,730 L600,690 Q600,676 616,672', stroke: '#2a2a2a', 'stroke-width': 4, fill: 'none' }, pulpit);
  return { apostle, cast: [[apostle, '사도', 'apostle']] };
}

export function fayette(L, fx) {
  S.sky(L.sky, fx, 'spring');
  S.cloud(L.sky, fx, 380, 150, 1.2); S.cloud(L.sky, fx, 1250, 110, 0.9);
  S.hills(L.far, fx, 520, '#8fae7a', { seed: 41, filter: 'far' });
  N.oak(L.mid, fx, { x: 160, y: 640, s: 1.2 }); N.oak(L.mid, fx, { x: 1460, y: 640, s: 1.05, seed: 7, color: C.leafLight });
  B.logHouse(L.mid, fx, { x: 820, y: 640 });
  S.hills(L.near, fx, 660, '#7d9e66', { seed: 42, amp: 16 });
  B.fence(L.near, fx, { x: 300, y: 700, w: 420 });
  const joseph = figure(L.near, fx, { ...CAST.josephSmith, x: 640, y: 820, s: 1.1, pose: 'open' });
  const man = figure(L.near, fx, { outfit: 'coat1830', coat: '#4a4a3e', hair: 'short', hairColor: C.hairBrown, beard: C.hairBrown, beardStyle: 'short', skin: C.skin1, x: 830, y: 824, s: 1.05, face: -1, blinkOffset: 1 });
  const woman = figure(L.near, fx, { outfit: 'dress', robe: '#5d6b8a', robe2: C.cream, hair: 'bun', hairColor: C.hairBrown, skin: C.skin1, x: 950, y: 826, s: 1, face: -1, mood: 'joy', blinkOffset: 2 });
  N.flowers(L.near, fx, { x: 1150, y: 840, s: 1.2 }); N.flowers(L.near, fx, { x: 420, y: 860, color: C.gold });
  return { joseph, man, woman, cast: [[joseph, '조셉 스미스']] };
}

export function today(L, fx) {
  S.sky(L.sky, fx, 'dusk');
  S.newStar(L.sky, fx, 1300, 120, 14);
  S.hills(L.far, fx, 560, '#6d6a7a', { seed: 51, filter: 'far' });
  B.chapel(L.mid, fx, { x: 1000, y: 680, lit: true });
  N.oak(L.mid, fx, { x: 260, y: 690, s: 1.1, color: '#5d7550' });
  S.hills(L.near, fx, 690, '#4f5d55', { seed: 52, amp: 12 });
  const father = figure(L.near, fx, { ...CAST.father, x: 560, y: 820, s: 1.05 });
  const mother = figure(L.near, fx, { ...CAST.mother, x: 680, y: 824, s: 1, mood: 'joy', blinkOffset: 1 });
  const girl = child(L.near, fx, { ...CAST.girl, x: 770, y: 830, s: 1.1, mood: 'joy', blinkOffset: 2 });
  const boy = child(L.near, fx, { ...CAST.boy, x: 460, y: 830, s: 1.1, pose: 'wave', mood: 'joy', blinkOffset: 0.5 });
  const snow = el('g', { fill: C.white, opacity: 0.85 }, L.near);
  for (let i = 0; i < 60; i++) {
    const f = el('circle', { cx: (i * 137) % 1600, cy: (i * 263) % 700, r: 2 + (i % 3) }, snow);
    el('animateTransform', { attributeName: 'transform', type: 'translate', values: `0 0;${(i % 5) * 6 - 12} 200`, dur: `${8 + (i % 5)}s`, repeatCount: 'indefinite', begin: `-${i % 7}s` }, f);
  }
  return { father, mother, girl, boy, cast: [[father, '아버지'], [mother, '어머니'], [girl, '딸'], [boy, '아들']] };
}
