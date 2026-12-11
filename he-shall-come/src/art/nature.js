// Trees, shrubs, grass, rocks and flowers, cut from paper. Each stands on the ground at (x, y).
import { el, shade, placed, rng, r1, C } from '../svg.js';

const quad = (a, c, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };

/** One serrated palm frond along a curve from `a` through `c` to `b`. */
function frond(g, a, c, b, width, fill) {
  const left = [], right = [], steps = 26;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, p = quad(a, c, b, u), q = quad(a, c, b, Math.min(1, u + 0.02)), o = quad(a, c, b, Math.max(0, u - 0.02));
    let tx = q[0] - o[0], ty = q[1] - o[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const wv = width * Math.sin(Math.PI * Math.pow(u, 0.7)) * (i % 2 ? 0.55 : 1);
    const back = i % 2 ? 0 : -6;
    left.push(`${r1(p[0] - ty * wv + tx * back)},${r1(p[1] + tx * wv + ty * back)}`);
    right.unshift(`${r1(p[0] + ty * wv + tx * back)},${r1(p[1] - tx * wv + ty * back)}`);
  }
  el('path', { d: `M${left.join(' L')} L${right.join(' L')}Z`, fill }, g);
  el('path', { d: `M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`, stroke: shade(fill, -26), 'stroke-width': 2.4, fill: 'none' }, g);
}

/** Date palm: segmented curved trunk, a crown of serrated fronds, date clusters. */
export function palm(parent, fx, { h = 340, lean = 50, seed = 1, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const rand = rng(seed);
  const foot = [0, 0], bend = [lean * 0.15, -h * 0.5], top = [lean, -h];
  for (let i = 0; i < 22; i++) {
    const u0 = i / 22, u1 = (i + 1) / 22, p0 = quad(foot, bend, top, u0), p1 = quad(foot, bend, top, u1);
    const w0 = 16 - 6 * u0, w1 = 16 - 6 * u1;
    el('path', { d: `M${r1(p0[0] - w0)},${r1(p0[1])} L${r1(p0[0] + w0)},${r1(p0[1])} L${r1(p1[0] + w1 + 2)},${r1(p1[1] - 2)} L${r1(p1[0] - w1 - 2)},${r1(p1[1] - 2)}Z`, fill: i % 2 ? '#8a6a48' : '#7a5c3e' }, g);
  }
  const [ox, oy] = top;
  const fronds = [[-170, 150, -10], [-140, 170, 30], [-110, 150, 50], [-70, 150, 50], [-40, 170, 30], [-10, 150, -10], [-200, 120, 60], [20, 120, 60], [-90, 120, 10]];
  fronds.forEach(([deg, len, droop], i) => {
    const r = (deg * Math.PI) / 180, l = len * (0.9 + rand() * 0.2);
    const end = [ox + Math.cos(r) * l, oy + Math.sin(r) * l + droop + 40];
    const mid = [ox + Math.cos(r) * l * 0.5, oy + Math.sin(r) * l * 0.6 - 20];
    frond(g, [ox, oy], mid, end, 20, i < 6 ? (i % 2 ? C.leaf : C.leafDark) : C.leafLight);
  });
  for (const dx of [-14, 10]) {
    for (let k = 0; k < 6; k++) el('circle', { cx: ox + dx + (k % 2) * 6, cy: oy + 14 + k * 6, r: 5, fill: C.ochre }, g);
  }
  el('circle', { cx: ox, cy: oy, r: 14, fill: '#6a4e34' }, g);
  return g;
}

/** Olive tree: twisted two-strand trunk and silvery clumps of leaves with highlights. */
export function olive(parent, fx, { w = 260, seed = 3, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const rand = rng(seed);
  el('path', { d: 'M-34,0 C-20,-30 -40,-70 -18,-110 C-6,-130 -30,-150 -40,-176 L-20,-180 C-8,-150 14,-140 4,-110 C-10,-80 10,-40 30,0Z', fill: '#6e5a48' }, g);
  el('path', { d: 'M-6,0 C6,-40 -6,-80 14,-118 C26,-140 50,-150 60,-176 L74,-168 C64,-140 40,-126 32,-104 C20,-70 30,-30 34,0Z', fill: '#5a4838' }, g);
  el('path', { d: 'M-10,-60 C0,-70 6,-84 2,-100', stroke: '#4a3a2e', 'stroke-width': 3, fill: 'none' }, g);
  const greens = ['#7d8f63', '#93a679', '#6c7f55', '#a3b38a'];
  const clumps = [[-w * 0.3, -190, 70], [w * 0.05, -230, 82], [w * 0.32, -192, 66], [-w * 0.1, -165, 64], [w * 0.2, -158, 56], [-w * 0.38, -150, 46]];
  clumps.forEach(([cx, cy, r], i) => {
    const fill = greens[i % greens.length];
    el('ellipse', { cx, cy, rx: r, ry: r * 0.62, fill }, g);
    for (let k = 0; k < 5; k++) el('ellipse', { cx: cx + (rand() - 0.5) * r * 1.4, cy: cy - r * 0.3 + (rand() - 0.5) * r * 0.5, rx: r * 0.32, ry: r * 0.24, fill }, g);
    for (let k = 0; k < 9; k++) {
      const lx = cx + (rand() - 0.5) * r * 1.5, ly = cy + (rand() - 0.6) * r * 0.8, a = rand() * 60 - 30;
      el('ellipse', { cx: r1(lx), cy: r1(ly), rx: 8, ry: 2.6, fill: '#c9d1b4', opacity: 0.8, transform: `rotate(${r1(a)} ${r1(lx)} ${r1(ly)})` }, g);
    }
  });
  return g;
}

/** Slender cypress: a flame of layered scallops. */
export function cypress(parent, fx, { h = 300, color = C.pine, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  el('rect', { x: -6, y: -20, width: 12, height: 22, fill: C.woodDark }, g);
  el('path', { d: `M0,${-h} C26,${-h * 0.7} 40,${-h * 0.35} 30,-14 C14,-6 -14,-6 -30,-14 C-40,${-h * 0.35} -26,${-h * 0.7} 0,${-h}Z`, fill: color }, g);
  for (let i = 1; i < 7; i++) {
    const y = -h + (h * i) / 7.5, wv = 30 * Math.sin((Math.PI * i) / 8) * 0.9;
    el('path', { d: `M${-wv},${y + 18} Q0,${y} ${wv},${y + 18}`, stroke: shade(color, 22), 'stroke-width': 3, fill: 'none' }, g);
  }
  return g;
}

/** Broad deciduous tree for the New York and Ohio farms. */
export function oak(parent, fx, { w = 280, seed = 4, color = C.leaf, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const rand = rng(seed);
  el('path', { d: 'M-22,0 C-14,-60 -20,-120 -50,-170 L-36,-176 C-10,-140 0,-130 4,-150 C10,-180 30,-200 60,-210 L64,-198 C36,-184 24,-150 22,-110 C22,-60 26,-30 30,0Z', fill: '#5e4836' }, g);
  const blobs = [[-w * 0.3, -210, 80], [w * 0.15, -250, 96], [w * 0.36, -200, 74], [-w * 0.05, -190, 80], [-w * 0.42, -170, 54], [w * 0.4, -150, 50]];
  blobs.forEach(([cx, cy, r], i) => {
    const fill = i % 3 === 0 ? shade(color, -14) : i % 3 === 1 ? color : shade(color, 16);
    el('circle', { cx, cy, r, fill }, g);
    for (let k = 0; k < 4; k++) el('circle', { cx: cx + (rand() - 0.5) * r, cy: cy - r * 0.4 + rand() * r * 0.3, r: r * (0.3 + rand() * 0.2), fill: shade(fill, 12) }, g);
  });
  // a scatter of single leaves along the sunny upper edges
  blobs.forEach(([cx, cy, r]) => {
    for (let k = 0; k < 10; k++) {
      const a = Math.PI * (1.05 + rand() * 0.9), d = r * (0.55 + rand() * 0.4);
      const lx = r1(cx + Math.cos(a) * d), ly = r1(cy + Math.sin(a) * d), rot = r1(rand() * 180);
      el('path', { d: `M${lx - 7},${ly} Q${lx},${ly - 6} ${lx + 7},${ly} Q${lx},${ly + 6} ${lx - 7},${ly}Z`, fill: shade(color, 34), opacity: 0.85, transform: `rotate(${rot} ${lx} ${ly})` }, g);
    }
  });
  return g;
}

export function bush(parent, fx, { w = 120, color = C.leaf, seed = 2, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const rand = rng(seed);
  for (let i = 0; i < 7; i++) {
    const cx = (rand() - 0.5) * w * 0.8, r = w * (0.16 + rand() * 0.14);
    el('circle', { cx, cy: -r * 0.8 - rand() * w * 0.12, r, fill: i % 2 ? color : shade(color, -14) }, g);
  }
  return g;
}

export function grass(parent, fx, { w = 60, h = 34, color = C.leafDark, ...o }) {
  const g = placed(parent, o, { filter: fx.far });
  let d = '';
  for (let x = -w / 2; x < w / 2; x += 7) d += `M${x},0 Q${x + 2},${-h * 0.5} ${x + 6 + (x % 3)},${-h * (0.6 + ((x * 7) % 10) / 25)} Q${x + 5},${-h * 0.4} ${x + 7},0Z`;
  el('path', { d, fill: color }, g);
  return g;
}

export function rock(parent, fx, { w = 90, color = C.stoneDark, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  el('path', { d: `M${-w / 2},0 L${-w * 0.4},${-w * 0.36} L${-w * 0.1},${-w * 0.5} L${w * 0.3},${-w * 0.42} L${w / 2},0Z`, fill: color }, g);
  el('path', { d: `M${-w * 0.1},${-w * 0.5} L${w * 0.3},${-w * 0.42} L${w / 2},0 L${w * 0.05},0Z`, fill: shade(color, -18) }, g);
  return g;
}

export function flowers(parent, fx, { w = 80, color = C.cream, seed = 6, ...o }) {
  const g = placed(parent, o, { filter: fx.far });
  const rand = rng(seed);
  for (let i = 0; i < 7; i++) {
    const x = (rand() - 0.5) * w, h = 18 + rand() * 20;
    el('path', { d: `M${x},0 L${x},${-h}`, stroke: C.leafDark, 'stroke-width': 2 }, g);
    el('circle', { cx: x, cy: -h, r: 5, fill: color }, g);
    el('circle', { cx: x, cy: -h, r: 2, fill: C.gold }, g);
  }
  return g;
}
