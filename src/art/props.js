// Things: the stable and manger, lamps and fires, and the buildings each scene is staged in.
import { el, rng, r1, r2, tf, op, INK } from '../svg.js';
import { wave } from '../easing.js';

const HOLE = '#ffcf7a';
const ink = (parent, d, extra = {}) => el('path', { d, fill: INK, ...extra }, parent);
const WARM = [[0, '#fff4cc', 1], [0.25, '#ffcf74', 0.62], [0.65, '#e0822e', 0.17], [1, '#e0822e', 0]];

/** Open-fronted stable: thatched gable on rough posts. (x, y) is the middle of the floor line. */
export function stable(ctx, parent, { x = 790, y = 736, width = 1156, seed = 3 } = {}) {
  const rand = rng(seed), s = width / 1156;
  const node = el('g', { transform: `translate(${x} ${y}) scale(${r2(s)})`, fill: INK, stroke: INK, 'stroke-width': 0 }, parent);
  // wobble the straight timbers a little so they look hand-cut
  const rough = (pts) => pts.map(([px, py]) => `${r1(px + (rand() - 0.5) * 5)},${r1(py + (rand() - 0.5) * 5)}`).join(' ');
  const beam = (x0, y0, x1, y1, w) => {
    const pts = [], n = 8, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), nx = -dy / len * w / 2, ny = dx / len * w / 2;
    for (let i = 0; i <= n; i++) pts.push([x0 + dx * i / n + nx, y0 + dy * i / n + ny]);
    for (let i = n; i >= 0; i--) pts.push([x0 + dx * i / n - nx, y0 + dy * i / n - ny]);
    el('polygon', { points: rough(pts) }, node);
  };
  beam(-578, -306, 0, -522, 26); beam(578, -306, 0, -522, 26);      // rafters
  beam(-508, -300, -506, 0, 28); beam(508, -300, 506, 0, 28);        // posts
  beam(-510, -274, 510, -274, 14);                                   // tie beam
  beam(0, -492, 0, -274, 12);                                        // king post
  beam(-494, -168, -400, -270, 14); beam(494, -168, 400, -270, 14);  // braces
  for (let t = 0; t <= 1; t += 0.007) {                              // ragged thatch along both eaves
    for (const side of [-1, 1]) {
      const px = side * 578 * (1 - t), py = -306 - 216 * t, len = 12 + rand() * 26;
      el('line', { x1: r1(px), y1: r1(py + 14), x2: r1(px + side * (4 + rand() * 10)), y2: r1(py + 14 + len), 'stroke-width': r1(1.5 + rand() * 2.5), 'stroke-linecap': 'round' }, node);
    }
  }
  return { node, update() {} };
}

/** The manger: a plank trough on crossed legs, straw catching the light. Origin at the ground beneath it. */
export function manger(ctx, parent, { x = 0, y = 0, scale = 1, seed = 9 } = {}) {
  const rand = rng(seed), node = el('g', { transform: `translate(${x} ${y}) scale(${scale})` }, parent);
  const straw = (n, len) => {
    for (let i = 0; i < n; i++) {
      const sx = -106 + rand() * 212, a = -Math.PI / 2 + (rand() - 0.5) * 2.4, L = len * (0.4 + rand());
      el('line', { x1: r1(sx), y1: -154, x2: r1(sx + Math.cos(a) * L), y2: r1(-154 + Math.sin(a) * L * 0.8), stroke: '#ffd98a', 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: r2(0.5 + rand() * 0.5) }, node);
    }
  };
  straw(80, 38);
  ink(node, 'M-78,0 L44,-96 L60,-86 L-58,6Z'); ink(node, 'M78,0 L-44,-96 L-60,-86 L58,6Z');
  ink(node, 'M-110,-156 L110,-156 L84,-78 L-84,-78Z');
  return { node, /** Where the Child lies, in the manger's own coordinates. */ bed: [-8, -176], front() { straw(40, 20); }, update() {} };
}

/** A hanging lamp with a flickering glow. */
export function lantern(ctx, parent, { x = 420, y = 468, drop = 32 } = {}) {
  const node = el('g', { transform: `translate(${x} ${y})` }, parent);
  const glow = el('circle', { cy: drop + 18, r: 70, fill: ctx.gradient('radial', {}, WARM), opacity: 0.6 }, node);
  el('line', { x1: 0, y1: 0, x2: 0, y2: drop, stroke: INK, 'stroke-width': 2.5 }, node);
  el('rect', { x: -9, y: drop + 5, width: 18, height: 25, rx: 3, fill: HOLE }, node);
  el('rect', { x: -12, y: drop, width: 24, height: 5, fill: INK }, node); el('rect', { x: -12, y: drop + 30, width: 24, height: 5, fill: INK }, node);
  return { node, update(t) { op(glow, 0.55 + 0.12 * wave(t, 0.7) + 0.08 * wave(t, 0.23, 0.3)); } };
}

/** A campfire: crossed logs, three licking flames, a glow and rising sparks. */
export function campfire(ctx, parent, { x = 800, y = 730, scale = 1, seed = 4 } = {}) {
  const rand = rng(seed), node = el('g', { transform: `translate(${x} ${y}) scale(${scale})` }, parent);
  const glow = el('circle', { cy: -40, r: 300, fill: ctx.gradient('radial', {}, [[0, '#fff0b8', 0.95], [0.2, '#ffb85a', 0.6], [0.6, '#e0622e', 0.16], [1, '#e0622e', 0]]) }, node);
  const flames = [['#ff8a3a', 1, 0], ['#ffc04a', 0.72, 0.3], ['#fff2b0', 0.42, 0.6]].map(([fill, k, phase]) => ({
    g: el('path', { d: 'M0,-150 C-14,-110 -52,-84 -44,-36 C-40,-8 -18,4 0,4 C18,4 40,-8 44,-36 C50,-76 22,-96 26,-124 C10,-116 4,-132 0,-150Z', fill }, node), k, phase }));
  ink(node, 'M-70,6 L58,-22 L62,-8 L-66,20Z'); ink(node, 'M70,6 L-58,-22 L-62,-8 L66,20Z'); ink(node, 'M-40,10 h80 v12 h-80Z');
  const sparks = Array.from({ length: 22 }, () => ({ dot: el('circle', { r: r1(1.2 + rand() * 1.6), fill: '#ffd98a' }, node), x: (rand() - 0.5) * 60, drift: (rand() - 0.5) * 120, period: 2 + rand() * 3, phase: rand(), rise: 160 + rand() * 180 }));
  return {
    node,
    update(t, strength = 1) {
      op(glow, strength * (0.8 + 0.1 * wave(t, 0.9) + 0.06 * wave(t, 0.31)));
      for (const f of flames) {
        const sway = wave(t, 0.8, f.phase) * 0.08, tall = 1 + 0.12 * wave(t, 0.55, f.phase);
        tf(f.g, `scale(${r2(f.k * (1 + sway))} ${r2(f.k * tall * strength)}) skewX(${r1(6 * wave(t, 1.3, f.phase))})`);
      }
      for (const s of sparks) {
        const u = (t / s.period + s.phase) % 1;
        s.dot.setAttribute('cx', r1(s.x + s.drift * u)); s.dot.setAttribute('cy', r1(-60 - s.rise * u));
        op(s.dot, strength * (1 - u) * 0.9);
      }
    },
  };
}

/** A low writing desk with an oil lamp and an open scroll, for the prophet. */
export function scrollDesk(ctx, parent, { x = 0, y = 0, scale = 1 } = {}) {
  const node = el('g', { transform: `translate(${x} ${y}) scale(${scale})` }, parent);
  const glow = el('circle', { cx: -70, cy: -190, r: 230, fill: ctx.gradient('radial', {}, WARM), opacity: 0.8 }, node);
  ink(node, 'M-130,-120 L130,-120 L130,-104 L-130,-104Z'); ink(node, 'M-116,-104 L-98,-104 L-104,0 L-122,0Z'); ink(node, 'M98,-104 L116,-104 L122,0 L104,0Z');
  // scroll: unrolled sheet lit by the lamp, rolled ends in shadow
  el('path', { d: 'M-20,-124 L96,-124 L104,-150 L-10,-150Z', fill: '#fff2c8' }, node);
  el('path', { d: 'M4,-142 h70 M0,-134 h76', stroke: '#8a6a3a', 'stroke-width': 2, fill: 'none' }, node);
  ink(node, 'M-26,-152 a10,14 0 1 0 0,30 a10,14 0 1 0 0,-30Z'); ink(node, 'M108,-152 a10,14 0 1 0 0,30 a10,14 0 1 0 0,-30Z');
  // lamp
  ink(node, 'M-104,-124 C-104,-146 -40,-146 -36,-132 L-26,-140 L-28,-128 C-40,-120 -90,-118 -104,-124Z');
  const flame = el('path', { d: 'M-30,-140 C-40,-158 -32,-170 -28,-184 C-22,-170 -16,-158 -26,-140Z', fill: '#fff2b0' }, node);
  return {
    node,
    update(t) {
      op(glow, 0.72 + 0.08 * wave(t, 0.9) + 0.05 * wave(t, 0.27));
      tf(flame, `translate(-28 -140) scale(${r2(1 + 0.08 * wave(t, 0.5))} ${r2(1 + 0.14 * wave(t, 0.37))}) translate(28 140)`);
    },
  };
}

/** A crenellated city wall with a gate tower. (x, y) is the left end of its base; the top is `height` up. */
export function cityWall(ctx, parent, { x = 0, y = 730, width = 900, height = 300, seed = 2 } = {}) {
  const rand = rng(seed), node = el('g', { fill: INK }, parent), top = y - height;
  let d = `M${x},${y + 200} L${x},${top}`;
  for (let px = x; px < x + width; px += 44) d += ` h22 v-22 h22 v22`;
  d += ` L${x + width},${y + 200}Z`;
  el('path', { d }, node);
  const tx = x + width * 0.62;
  el('path', { d: `M${tx},${top} v-120 h18 v-20 h20 v20 h22 v-20 h20 v20 h22 v-20 h20 v20 h18 v120Z` }, node);
  el('path', { d: `M${tx + 52},${top - 60} a18,22 0 0 1 36,0 v34 h-36Z`, fill: HOLE, opacity: 0.85 }, node);
  for (let i = 0; i < 5; i++) el('rect', { x: r1(x + 40 + rand() * (width - 120)), y: r1(top + 40 + rand() * 120), width: 6, height: 16, fill: HOLE, opacity: r1(0.4 + rand() * 0.4) }, node);
  return { node, top, update() {} };
}

/** An interior wall seen in shadow, with an arched window (and optionally a doorway) cut out of it. */
export function roomWall(ctx, parent, { window: w = [980, 190, 300, 380], door = null, floor = 720 } = {}) {
  const [wx, wy, ww, wh] = w;
  let d = `M-300,-300 H1900 V1200 H-300Z M${wx},${wy + wh} V${wy + ww / 2} a${ww / 2},${ww / 2} 0 0 1 ${ww},0 V${wy + wh}Z`;
  if (door) { const [dx, dy, dw] = door; d += ` M${dx},${floor} V${dy + dw / 2} a${dw / 2},${dw / 2} 0 0 1 ${dw},0 V${floor}Z`; }
  const node = el('g', {}, parent);
  el('path', { d, fill: INK, 'fill-rule': 'evenodd' }, node);
  // window mullion and sill
  el('rect', { x: wx + ww / 2 - 4, y: wy, width: 8, height: wh, fill: INK }, node);
  el('rect', { x: wx - 16, y: wy + wh - 4, width: ww + 32, height: 14, fill: INK }, node);
  return { node, update() {} };
}

/** A colonnade: fluted columns under a lintel, on steps. */
export function templeColumns(ctx, parent, { x = 0, y = 730, count = 5, gap = 300, height = 560 } = {}) {
  const node = el('g', { fill: INK }, parent), top = y - height;
  for (let i = 0; i < count; i++) {
    const cx = x + i * gap;
    el('path', { d: `M${cx - 34},${y} L${cx - 26},${top + 46} L${cx - 44},${top + 20} L${cx - 44},${top} L${cx + 44},${top} L${cx + 44},${top + 20} L${cx + 26},${top + 46} L${cx + 34},${y} L${cx + 50},${y} L${cx + 50},${y + 16} L${cx - 50},${y + 16} L${cx - 50},${y}Z` }, node);
  }
  el('rect', { x: x - 200, y: top - 70, width: (count - 1) * gap + 400, height: 74 }, node);
  for (let px = x - 180; px < x + (count - 1) * gap + 180; px += 46) el('rect', { x: px, y: top - 28, width: 22, height: 12, fill: HOLE, opacity: 0.35 }, node);
  return { node, top, update() {} };
}

/** A stepped stone platform with a small house on top and thatched huts — the Nephite city, kept simple. */
export function steppedCity(ctx, parent, { x = 1100, y = 730, scale = 1 } = {}) {
  const node = el('g', { transform: `translate(${x} ${y}) scale(${scale})`, fill: INK }, parent);
  ink(node, 'M-260,0 V-70 H-200 V-140 H-140 V-210 H-80 V-280 H80 V-210 H140 V-140 H200 V-70 H260 V0Z');
  ink(node, 'M-56,-280 V-360 H-70 V-376 H70 V-360 H56 V-280Z');
  el('rect', { x: -14, y: -344, width: 28, height: 64, fill: HOLE, opacity: 0.8 }, node);
  ink(node, 'M-12,0 V-280 H12 V0Z', { fill: '#1c1226' });                                    // stairway
  for (const [hx, s] of [[-420, 1], [-560, 0.8], [380, 0.9], [520, 0.7]]) {
    ink(node, `M${hx - 60 * s},0 V${-70 * s} L${hx - 76 * s},${-70 * s} L${hx},${-150 * s} L${hx + 76 * s},${-70 * s} L${hx + 60 * s},${-70 * s} V0Z`);
    el('rect', { x: hx - 10 * s, y: -46 * s, width: 20 * s, height: 46 * s, fill: HOLE, opacity: 0.7 }, node);
  }
  return { node, update() {} };
}

/** A flat-roofed house with a glowing doorway, for the Magi's arrival. */
export function house(ctx, parent, { x = 1100, y = 730, scale = 1 } = {}) {
  const node = el('g', { transform: `translate(${x} ${y}) scale(${scale})` }, parent);
  const glow = el('circle', { cx: -40, cy: -120, r: 340, fill: ctx.gradient('radial', {}, WARM), opacity: 0.85 }, node);
  el('path', { d: 'M-260,0 V-330 H-280 V-352 H280 V-330 H260 V0Z M-110,0 V-200 a70,70 0 0 1 140,0 V0Z', fill: INK, 'fill-rule': 'evenodd' }, node);
  ink(node, 'M260,-352 V-470 H360 V0 H260Z');
  el('rect', { x: 120, y: -250, width: 46, height: 66, rx: 22, fill: HOLE, opacity: 0.85 }, node);
  for (const px of [-240, -160, -80, 0, 80, 160, 240]) el('rect', { x: px - 6, y: -372, width: 12, height: 22, fill: INK }, node);
  return { node, /** Middle of the doorway floor. */ door: [-40, 0], update(t) { op(glow, 0.8 + 0.06 * wave(t, 5)); } };
}
