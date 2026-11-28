// Scene 1 — opening. A paper strip of time unrolls under the stars; Jerusalem, the Americas and
// today pop up along it; the new star rises over the birth and the title appears beneath it.
import { el, op, tf, C } from '../svg.js';
import { ERAS } from '../script.js';
import * as S from '../art/backdrops.js';
import * as B from '../art/buildings.js';
import { cueTimes, pop, card, look, camAt, layer } from './common.js';
import { seg, smooth, lerp } from '../easing.js';

const X0 = 170, X1 = 1430, Y = 600;
const xOf = (era) => X0 + ERAS[era][1] * (X1 - X0);

export function build(root, fx) {
  const cue = cueTimes(1);
  const world = layer(root);
  S.sky(world, fx, 'night', { seed: 3, stars: 150 });

  const clip = el('clipPath', { id: 'open-strip' }, fx.defs);
  const reveal = el('rect', { x: X0 - 70, y: Y - 80, width: 0, height: 170 }, clip);
  const strip = layer(world, { 'clip-path': 'url(#open-strip)' });
  el('path', { d: `M${X0 - 56},${Y - 24} L${X1 + 56},${Y - 30} L${X1 + 60},${Y + 26} L${X0 - 52},${Y + 30}Z`, fill: C.cream, filter: fx.lift }, strip);
  el('line', { x1: X0, y1: Y, x2: X1, y2: Y, stroke: C.stone, 'stroke-width': 4, 'stroke-linecap': 'round' }, strip);

  const dots = ERAS.map(([label], i) => {
    const g = layer(world, { opacity: 0 });
    el('circle', { cx: xOf(i), cy: Y, r: 9, fill: i === 6 ? C.gold : C.brick }, g);
    el('text', { x: xOf(i), y: Y + 58, 'text-anchor': 'middle', 'font-family': 'Gowun Dodum', 'font-size': 24, fill: C.cream }, g).textContent = label;
    return g;
  });

  const places = [
    { era: 0, draw: (g) => B.templeJerusalem(g, fx, { x: xOf(0) + 60, y: Y - 34, s: 0.32 }) },
    { era: 5, draw: (g) => B.steppedTemple(g, fx, { x: xOf(5) - 40, y: Y - 34, s: 0.38 }) },
    { era: 9, draw: (g) => B.chapel(g, fx, { x: xOf(9) - 70, y: Y - 34, s: 0.34, lit: true }) },
  ].map((p) => { const g = layer(world, { opacity: 0 }); p.draw(g); return { ...p, g }; });

  const starX = xOf(6), starY = 300;
  const star = layer(world, { opacity: 0 });
  S.newStar(star, fx, starX, starY, 30);
  const beam = el('path', { d: `M${starX},${starY + 20} L${starX - 60},${Y - 8} L${starX + 60},${Y - 8}Z`, fill: C.goldLight, opacity: 0 }, world);
  world.insertBefore(beam, star);

  const title = card(root, { y: 640, size: 96, text: '그가 오시리라', fill: C.cream });
  const sub = card(root, { y: 712, size: 30, text: '구약 · 몰몬경 · 신약 · 오늘의 증거', fill: C.goldLight, spacing: '0.2em' });

  const zoom = 1.9;
  const camKeys = [[0, { x: 0, y: 0, zoom: 1 }], [cue[2].start, { x: 0, y: 0, zoom: 1 }], [cue[2].start + 7, { x: starX - 800, y: starY - 600 - (330 - 600) / zoom, zoom }]];

  return (t) => {
    reveal.setAttribute('width', (lerp(0, X1 - X0 + 140, smooth(seg(t, 1.5, 11)))).toFixed(1));
    dots.forEach((d, i) => op(d, smooth(seg(t, 1.5 + 9.5 * ERAS[i][1], 2.3 + 9.5 * ERAS[i][1]))));
    places.forEach((p, i) => pop(p.g, t, cue[1].start + 0.3 + i * 2.1, xOf(p.era), Y - 30));
    pop(star, t, cue[2].start - 0.8, starX, starY, { dur: 1.2, scale0: 0.05 });
    op(beam, 0.16 * smooth(seg(t, cue[2].start, cue[2].start + 2)));
    look(world, 1, { ...camAt(camKeys, t), cx: 800, cy: 600 });
    const tt = cue[2].end + 1.2;
    const away = 1 - smooth(seg(t, tt - 1.5, tt + 0.5));
    op(strip, away);
    if (t > tt - 1.5) { dots.forEach((d) => op(d, away)); places.forEach((p) => op(p.g, away)); op(beam, 0.16 * away); }
    op(title, smooth(seg(t, tt, tt + 2)));
    op(sub, smooth(seg(t, tt + 1.2, tt + 3)));
  };
}
