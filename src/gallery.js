// A sheet of every art piece, for checking silhouettes by eye. Not part of the film.
import { el, makeCtx } from './svg.js';
import * as sky from './art/sky.js';
import * as light from './art/light.js';
import * as land from './art/land.js';
import * as plants from './art/plants.js';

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

const slider = document.getElementById('time'), label = document.getElementById('tv'), run = document.getElementById('run');
const start = new URLSearchParams(location.search).get('t');
if (start) slider.value = start;
function draw() { const t = Number(slider.value); label.textContent = `${t.toFixed(1)}s`; cells.forEach((u) => u(t)); }
slider.addEventListener('input', draw);
let last = performance.now();
(function loop(now) { if (run.checked) { slider.value = (Number(slider.value) + (now - last) / 1000) % 20; draw(); } last = now; requestAnimationFrame(loop); })(last);
window.__draw = (t) => { slider.value = t; draw(); };
draw();
