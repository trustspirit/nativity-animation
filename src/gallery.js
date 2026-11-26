// A sheet of every art piece, for checking silhouettes by eye. Not part of the film.
import { el, makeCtx } from './svg.js';
import * as sky from './art/sky.js';
import * as light from './art/light.js';
import * as land from './art/land.js';
import * as plants from './art/plants.js';
import * as figures from './art/figures.js';
import * as animals from './art/animals.js';
import * as props from './art/props.js';

const WARM = [[0, '#120c42'], [0.45, '#8a3a7c'], [0.75, '#e0705a'], [1, '#ffc070']];
const cells = [];

/** Add a cell: draw(ctx, root) returns an update(t) or nothing. */
function cell(title, draw, { view = '0 0 800 450', backdrop = true } = {}) {
  const figure = document.createElement('figure');
  const svg = el('svg', { viewBox: view });
  const root = el('g', {}, svg), ctx = makeCtx(root, `c${cells.length}`);
  if (backdrop) { const [x, y, w, h] = view.split(' ').map(Number); el('rect', { x, y, width: w, height: h, fill: ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, WARM) }, root); }
  const update = draw(ctx, root);
  const caption = document.createElement('figcaption'); caption.textContent = title;
  figure.append(svg, caption); document.getElementById('grid').append(figure);
  cells.push(update || (() => {}));
}
export { cell };

const FULL = { view: '0 0 1600 900', backdrop: false };
cell('하늘: 그라데이션 + 성운 + 별 + 별똥별', (ctx, root) => {
  sky.skyGradient(ctx, root, [[0, '#04030f'], [0.28, '#120c42'], [0.5, '#3a1f74'], [0.66, '#8a3a7c'], [0.78, '#e0705a'], [0.86, '#ffc070']]);
  const parts = [
    sky.nebula(ctx, root, { seed: 4, rgb: [64, 190, 242], opacity: 0.42, band: [0, 0.62] }),
    sky.nebula(ctx, root, { seed: 21, rgb: [216, 102, 242], opacity: 0.5, band: [0, 0.66], drift: -50 }),
    sky.starField(ctx, root, { seed: 1, count: 560 }),
    sky.meteor(ctx, root, { period: 6 }),
    sky.nebula(ctx, root, { seed: 11, rgb: [255, 200, 158], opacity: 0.6, band: [0.42, 0.86], streak: 3.5 }),
  ];
  return (t) => parts.forEach((p) => p.update(t));
}, FULL);
cell('베들레헴의 별 (피어남 0→1, 4초)', (ctx, root) => {
  el('rect', { width: 1600, height: 900, fill: '#0a0828' }, root);
  const star = sky.bethlehemStar(ctx, root, { x: 800, y: 380 });
  return (t) => star.update(t, Math.min(1, t / 4));
}, FULL);
cell('빛: 배경 광원 + 빛살 + 빛줄기 + 입자 + 빛망울 + 안개', (ctx, root) => {
  el('rect', { width: 1600, height: 900, fill: '#241046' }, root);
  const parts = [
    light.backlight(ctx, root, { x: 800, y: 600, r: 430, stops: light.WARM_BACKLIGHT }),
    light.rayFan(ctx, root, { x: 800, y: 640 }),
    light.shaft(ctx, root, { x0: 800, y0: 0, x1: 800, y1: 640 }),
    light.haze(ctx, root, { y: 726, height: 60, opacity: 0.5 }),
    light.motes(ctx, root, {}),
    light.bokeh(ctx, root, {}),
  ];
  return (t) => parts.forEach((p) => p.update(t));
}, FULL);
cell('땅: 언덕 세 겹 + 마을 + 안개 + 검은 땅', (ctx, root) => {
  sky.skyGradient(ctx, root, [[0, '#120c42'], [0.6, '#8a3a7c'], [0.8, '#e0705a'], [0.9, '#ffc070']]);
  land.hill(ctx, root, { seed: 1, y: 570, amp: 34, fill: ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, '#c8607a'], [1, '#7a3a78']]) });
  light.haze(ctx, root, { y: 585, opacity: 0.22 });
  land.town(ctx, root, { seed: 3, x: 60, base: 566, fill: '#5a2a6a', lit: '#ffe2a0' });
  land.town(ctx, root, { seed: 5, x: 1180, base: 548, count: 13, fill: '#5a2a6a', lit: '#ffe2a0' });
  land.hill(ctx, root, { seed: 2, y: 628, amp: 26, fill: ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, '#8a3f7a'], [1, '#3f1f5c']]) });
  land.town(ctx, root, { seed: 7, x: -20, base: 632, count: 8 });
  [[330, 640, 62], [1338, 628, 76], [1392, 622, 56], [1560, 630, 84]].forEach(([x, base, height]) => plants.cypress(ctx, root, { x, base, height }));
  land.hill(ctx, root, { seed: 3, y: 684, amp: 12, fill: ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, '#4a2260'], [1, '#1c0e30']]) });
  land.ground(ctx, root, {});
}, FULL);
cell('야자수 (흔들림)', (ctx, root) => { const p = plants.palm(ctx, root, { x: 300, base: 440, height: 330, lean: 80 }); return (t) => p.update(t); });
cell('올리브나무', (ctx, root) => { plants.olive(ctx, root, { x: 400, base: 440, size: 0.82 }); });
cell('풀 · 덤불 · 사이프러스', (ctx, root) => {
  el('rect', { y: 380, width: 800, height: 70, fill: '#08050d' }, root);
  plants.grass(ctx, root, { x0: 0, x1: 800, y: 384, short: [300, 500] });
  plants.shrub(ctx, root, { x: 150, base: 384, size: 1.1 }); plants.shrub(ctx, root, { x: 640, base: 384, size: 0.8, seed: 9 });
  plants.cypress(ctx, root, { x: 560, base: 344, height: 150, fill: '#08050d' });
});

// ---- figures, animals, props: drawn at ground y = 430 inside an 800×450 cell ----
const G = 430;
const ground = (root) => el('rect', { y: G, width: 800, height: 20, fill: '#08050d' }, root);
const walk = (t) => t * 0.9;
cell('마리아 (무릎 꿇음) · 구유 · 아기 · 요셉', (ctx, root) => {
  ground(root);
  const m = figures.mary(ctx, root, { x: 250, y: G, scale: 0.72 });
  const mg = props.manger(ctx, root, { x: 420, y: G, scale: 0.72 });
  const c = figures.child(ctx, root, { x: 420 + mg.bed[0] * 0.72, y: G + mg.bed[1] * 0.72, scale: 0.72 });
  mg.front();
  const j = figures.joseph(ctx, root, { x: 600, y: G, scale: 0.72, flip: true });
  return (t) => { m.update({ nod: 4 + 3 * Math.sin(t) }); c.update({ breath: Math.sin(t * 1.7) }); j.update({ nod: 6 }); };
});
cell('마리아 (서 있음) · 요셉 (걷기)', (ctx, root) => {
  ground(root);
  const m = figures.mary(ctx, root, { x: 240, y: G, scale: 0.78, pose: 'stand' });
  const j = figures.joseph(ctx, root, { x: 540, y: G, scale: 0.78 });
  return (t) => { m.update({ nod: 3 * Math.sin(t) }); j.update({ stride: walk(t) }); };
});
cell('선지자 (이사야) · 레이맨인 사무엘 (팔을 듦)', (ctx, root) => {
  ground(root);
  const a = figures.robed(ctx, root, { x: 240, y: G, scale: 0.78, kind: 'prophet' });
  const b = figures.robed(ctx, root, { x: 540, y: G, scale: 0.78, kind: 'prophet', flip: true });
  return (t) => { a.update({ armRaise: 40 + 20 * Math.sin(t), bow: 8 }); b.update({ armRaise: 150 + 10 * Math.sin(t * 2), farArm: 60 }); };
});
cell('목자 셋: 걷기 · 놀람 · 무릎 꿇음', (ctx, root) => {
  ground(root);
  const a = figures.robed(ctx, root, { x: 170, y: G, scale: 0.72, kind: 'shepherd', staff: true });
  const b = figures.robed(ctx, root, { x: 400, y: G, scale: 0.72, kind: 'youth' });
  const c = figures.robed(ctx, root, { x: 630, y: G, scale: 0.72, kind: 'shepherd' });
  return (t) => { a.update({ stride: walk(t) }); b.update({ armRaise: 150, farArm: 140, bow: -8 }); c.update({ kneel: 0.5 + 0.5 * Math.sin(t * 0.8), bow: 14, armRaise: 60 }); };
});
cell('동방 박사 셋 (예물)', (ctx, root) => {
  ground(root);
  const ms = [0, 1, 2].map((v) => figures.robed(ctx, root, { x: 180 + v * 220, y: G, scale: 0.72, kind: 'magus', gift: true, variant: v }));
  return (t) => ms.forEach((m, i) => m.update({ stride: i === 0 ? walk(t) : 0, kneel: i === 2 ? 1 : 0, bow: i === 2 ? 12 : 0 }));
});
cell('니파이인 · 시므온 (노인)', (ctx, root) => {
  ground(root);
  const a = figures.robed(ctx, root, { x: 240, y: G, scale: 0.78, kind: 'nephite' });
  const b = figures.robed(ctx, root, { x: 540, y: G, scale: 0.78, kind: 'elder', flip: true });
  return (t) => { a.update({ kneel: 1, bow: 10, armRaise: 100, farArm: 96 }); b.update({ bow: 10, armRaise: 70 + 6 * Math.sin(t), farArm: 62 }); };
});
cell('천사 (빛) · 멀리 있는 천군', (ctx, root) => {
  el('rect', { width: 800, height: 450, fill: '#0c1238' }, root);
  const a = figures.angel(ctx, root, { x: 260, y: 420, scale: 0.9 });
  const host = [[520, 200, 0.3], [600, 150, 0.24], [680, 220, 0.28], [560, 300, 0.34], [700, 330, 0.3]].map(([x, y, s], i) => figures.angel(ctx, root, { x, y, scale: s, simple: true, flip: i % 2 === 0 }));
  return (t) => { a.update({ sway: 1.5 * Math.sin(t * 0.8), arm: 110 + 8 * Math.sin(t) }); host.forEach((h, i) => h.update({ sway: 2 * Math.sin(t * 0.9 + i), arm: 60 })); };
});
cell('나귀 (걷기) · 나귀를 탄 마리아', (ctx, root) => {
  ground(root);
  const d1 = animals.donkey(ctx, root, { x: 200, y: G, scale: 0.7 });
  const d2 = animals.donkey(ctx, root, { x: 560, y: G, scale: 0.7 });
  const m = figures.mary(ctx, root, { x: 548, y: G - 178, scale: 0.6 });
  return (t) => { d1.update({ stride: walk(t), ear: Math.max(0, Math.sin(t * 2) - 0.8) * 60 }); d2.update({ stride: walk(t) }); m.update({ nod: 3 }); };
});
cell('양 · 누운 양 · 어린 양', (ctx, root) => {
  ground(root);
  const a = animals.sheep(ctx, root, { x: 170, y: G, scale: 0.8 });
  const b = animals.sheep(ctx, root, { x: 420, y: G, scale: 0.8, lying: true, seed: 8 });
  const c = animals.sheep(ctx, root, { x: 640, y: G, scale: 0.5, flip: true, seed: 11 });
  return (t) => { a.update({ headBob: 6 * Math.sin(t), stride: walk(t) }); b.update({ headBob: 4 * Math.sin(t * 0.6) }); c.update({ headBob: 5 * Math.sin(t * 1.3) }); };
});
cell('낙타: 서 있음 · 걷기', (ctx, root) => {
  ground(root);
  const a = animals.camel(ctx, root, { x: 210, y: G, scale: 0.7, rider: false });
  const b = animals.camel(ctx, root, { x: 570, y: G, scale: 0.7, variant: 1 });
  return (t) => { a.update({ stride: 0 }); b.update({ stride: walk(t) * 0.8 }); };
});
cell('마구간 · 등불', (ctx, root) => {
  ground(root);
  props.stable(ctx, root, { x: 400, y: G, width: 640 });
  const l = props.lantern(ctx, root, { x: 200, y: G - 150, drop: 20 });
  return (t) => l.update(t);
});
cell('모닥불', (ctx, root) => { el('rect', { width: 800, height: 450, fill: '#0c1238' }, root); ground(root); const f = props.campfire(ctx, root, { x: 400, y: G }); return (t) => f.update(t); });
cell('두루마리 책상 · 성벽', (ctx, root) => {
  ground(root);
  const d = props.scrollDesk(ctx, root, { x: 200, y: G, scale: 0.9 });
  props.cityWall(ctx, root, { x: 420, y: G, width: 420, height: 230 });
  return (t) => d.update(t);
});
cell('방 안 (아치 창)', (ctx, root) => { props.roomWall(ctx, root, { window: [440, 70, 200, 250], floor: 400 }); }, { view: '0 0 800 450' });
cell('성전 기둥', (ctx, root) => { ground(root); props.templeColumns(ctx, root, { x: 100, y: G, count: 4, gap: 200, height: 330 }); });
cell('니파이 성읍 · 박사들이 찾아온 집', (ctx, root) => {
  ground(root);
  props.steppedCity(ctx, root, { x: 250, y: G, scale: 0.42 });
  const h = props.house(ctx, root, { x: 600, y: G, scale: 0.5 });
  return (t) => h.update(t);
});


const slider = document.getElementById('time'), label = document.getElementById('tv'), run = document.getElementById('run');
const start = new URLSearchParams(location.search).get('t');
if (start) slider.value = start;
function draw() { const t = Number(slider.value); label.textContent = `${t.toFixed(1)}s`; cells.forEach((u) => u(t)); }
slider.addEventListener('input', draw);
let last = performance.now();
(function loop(now) { if (run.checked) { slider.value = (Number(slider.value) + (now - last) / 1000) % 20; draw(); } last = now; requestAnimationFrame(loop); })(last);
window.__draw = (t) => { slider.value = t; draw(); };
draw();
