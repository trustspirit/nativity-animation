// Plants as cut-out silhouettes: feathered palms, see-through olive trees, cypress, shrubs, grass.
import { el, rng, r1, tf, INK } from '../svg.js';
import { wave } from '../easing.js';

const quad = (a, c, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };

/** Date palm: ringed trunk, a crown of fronds built from tapered leaflets, date clusters. The crown sways. */
export function palm(ctx, parent, { x = 100, base = 745, height = 350, lean = 80, seed = 1, fill = INK } = {}) {
  const rand = rng(seed), node = el('g', { fill, stroke: fill }, parent);
  const foot = [x, base + 6], top = [x + lean, base - height], bend = [x + lean * 0.14, base - height * 0.52];

  // trunk: an outline offset from the centre line, with a notch at every other step for the leaf scars
  const left = [], right = [], steps = 34;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, p = quad(foot, bend, top, u), a = quad(foot, bend, top, Math.max(0, u - 0.01)), b = quad(foot, bend, top, Math.min(1, u + 0.01));
    const tx = b[0] - a[0], ty = b[1] - a[1], len = Math.hypot(tx, ty), nx = -ty / len, ny = tx / len;
    const half = (17 - 7 * u + (i % 2 ? 3.4 : 0) + (u < 0.1 ? (0.1 - u) * 130 : 0)) * (height / 350);
    left.push(`${r1(p[0] + nx * half)},${r1(p[1] + ny * half)}`);
    right.unshift(`${r1(p[0] - nx * half)},${r1(p[1] - ny * half)}`);
  }
  el('path', { d: `M${left.join(' L')} L${right.join(' L')}Z`, stroke: 'none' }, node);

  const crown = el('g', {}, node), k = height / 350, [ox, oy] = top;
  el('ellipse', { cx: ox, cy: oy + 4 * k, rx: 24 * k, ry: 18 * k, stroke: 'none' }, crown);
  const frond = (deg, len, droop) => {
    const a = deg * Math.PI / 180, end = [ox + Math.cos(a) * len, oy + Math.sin(a) * len + droop];
    const mid = [ox + Math.cos(a) * len * 0.55, oy + Math.sin(a) * len * 0.7 - 28 * k];
    el('path', { d: `M${r1(ox)},${r1(oy)} Q${r1(mid[0])},${r1(mid[1])} ${r1(end[0])},${r1(end[1])}`, 'stroke-width': r1(5 * k), fill: 'none', 'stroke-linecap': 'round' }, crown);
    let d = '';
    for (let u = 0.05; u < 1; u += 0.026) {
      const p = quad(top, mid, end, u), v = 1 - u;
      let tx = 2 * v * (mid[0] - ox) + 2 * u * (end[0] - mid[0]), ty = 2 * v * (mid[1] - oy) + 2 * u * (end[1] - mid[1]);
      const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
      for (const side of [-1, 1]) {
        const reach = (32 * Math.sin(Math.PI * Math.pow(u, 0.72)) + 7) * (0.8 + rand() * 0.35) * k;
        let dx = -ty * side * 0.8 + tx * 0.55, dy = tx * side * 0.8 + ty * 0.55 + 0.6;
        const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;
        d += `M${r1(p[0] + tx * 2.4)},${r1(p[1] + ty * 2.4)}L${r1(p[0] + dx * reach)},${r1(p[1] + dy * reach)}L${r1(p[0] - tx * 2.4)},${r1(p[1] - ty * 2.4)}Z`;
      }
    }
    el('path', { d, stroke: 'none' }, crown);
  };
  for (let i = 0; i < 13; i++) {
    const deg = -206 + i * (232 / 12) + (rand() - 0.5) * 8, side = Math.abs(Math.cos(deg * Math.PI / 180));
    frond(deg, (200 + rand() * 80) * k, (50 + side * 110 + rand() * 30) * k);
  }
  for (const deg of [-100, -84, -70]) frond(deg, (130 + rand() * 30) * k, 10 * k);
  for (const [dx, dy] of [[-24, 30], [22, 34], [2, 44]]) {
    el('path', { d: `M${r1(ox)},${r1(oy + 6)} q${r1(dx * 0.5 * k)},${r1(10 * k)} ${r1(dx * k)},${r1(dy * k)}`, 'stroke-width': 2.4, fill: 'none' }, crown);
    for (let j = 0; j < 16; j++) el('circle', { cx: r1(ox + (dx + (rand() - 0.5) * 18) * k), cy: r1(oy + (dy + rand() * 30) * k), r: r1((3.2 + rand() * 1.6) * k), stroke: 'none' }, crown);
  }
  return { node, update(t) { tf(crown, `rotate(${r1(wave(t, 9, seed * 0.17) * 1.4)} ${r1(ox)} ${r1(oy)})`); } };
}

/** Olive tree: a gnarled trunk that forks again and again, each tip a loose cloud of narrow leaves. */
export function olive(ctx, parent, { x = 1488, base = 746, size = 1, seed = 4, fill = INK, lean = 0 } = {}) {
  const rand = rng(seed), node = el('g', { fill, stroke: fill, 'stroke-linecap': 'round' }, parent);
  let leafPath = '';
  const leaves = (cx0, cy0, n, spread) => {
    for (let i = 0; i < n; i++) {
      const a = rand() * 6.283, rr = Math.sqrt(rand()) * spread, cx = cx0 + Math.cos(a) * rr, cy = cy0 + Math.sin(a) * rr * 0.8;
      const la = rand() * Math.PI, ll = (7 + rand() * 7) * size, w = (2.2 + rand() * 1.4) * size, c = Math.cos(la), s = Math.sin(la);
      leafPath += `M${r1(cx - c * ll)},${r1(cy - s * ll)}Q${r1(cx - s * w)},${r1(cy + c * w)} ${r1(cx + c * ll)},${r1(cy + s * ll)}Q${r1(cx + s * w)},${r1(cy - c * w)} ${r1(cx - c * ll)},${r1(cy - s * ll)}Z`;
    }
  };
  const branch = (bx, by, ang, len, w, depth) => {
    const bend = (rand() - 0.5) * 0.7, mx = bx + Math.cos(ang + bend) * len * 0.5, my = by + Math.sin(ang + bend) * len * 0.5;
    const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
    el('path', { d: `M${r1(bx)},${r1(by)} Q${r1(mx)},${r1(my)} ${r1(ex)},${r1(ey)}`, 'stroke-width': r1(w), fill: 'none' }, node);
    if (depth >= 5 || w < 2.4 * size) { leaves(ex, ey, 26, 40 * size); return; }
    const n = depth < 1 ? 2 : (rand() > 0.45 ? 3 : 2);
    for (let i = 0; i < n; i++) branch(ex, ey, ang + (i - (n - 1) / 2) * (0.55 + rand() * 0.3) + (rand() - 0.5) * 0.3, len * (0.66 + rand() * 0.16), w * 0.62, depth + 1);
    if (depth >= 3) leaves(ex, ey, 16, 34 * size);
  };
  const s = size;
  el('path', { d: `M${r1(x - 56 * s)},${base} C${r1(x - 36 * s)},${r1(base - 22 * s)} ${r1(x - 26 * s)},${r1(base - 56 * s)} ${r1(x - 22 * s)},${r1(base - 106 * s)} L${r1(x + 24 * s)},${r1(base - 106 * s)} C${r1(x + 26 * s)},${r1(base - 56 * s)} ${r1(x + 40 * s)},${r1(base - 22 * s)} ${r1(x + 68 * s)},${base}Z`, stroke: 'none' }, node);
  branch(x, base - 86 * s, -Math.PI / 2 - 0.07 + lean, 120 * s, 42 * s, 0);
  el('path', { d: leafPath, stroke: 'none' }, node);
  return { node, update() {} };
}

/** Tall, narrow cypress for far ridges. */
export function cypress(ctx, parent, { x = 100, base = 640, height = 70, fill = '#2a1440' } = {}) {
  const h = height;
  const node = el('path', { fill, d: `M${x},${base - h} Q${r1(x + h * 0.2)},${r1(base - h * 0.42)} ${r1(x + h * 0.11)},${base + 40} L${r1(x - h * 0.11)},${base + 40} Q${r1(x - h * 0.2)},${r1(base - h * 0.42)} ${x},${base - h}Z` }, parent);
  return { node, update() {} };
}

/** Low scrub: a fan of thin stems, some ending in a leaf. */
export function shrub(ctx, parent, { x = 250, base = 738, size = 0.8, seed = 2, fill = INK } = {}) {
  const rand = rng(seed);
  let d = '';
  for (let i = 0; i < 46; i++) {
    const a = -Math.PI * rand(), len = (24 + rand() * 34) * size, sx = x + (rand() - 0.5) * 30 * size, ex = sx + Math.cos(a) * len, ey = base + Math.sin(a) * len, w = 3;
    d += `M${r1(sx - w)},${base}Q${r1((sx + ex) / 2 + (rand() - 0.5) * 10)},${r1((base + ey) / 2 - 6)} ${r1(ex)},${r1(ey)}Q${r1((sx + ex) / 2)},${r1((base + ey) / 2)} ${r1(sx + w)},${base}Z`;
    if (rand() > 0.5) {
      const la = rand() * 3.14, c = Math.cos(la);
      d += `M${r1(ex)},${r1(ey)}q${r1(c * 5)},-5 ${r1(c * 10)},${r1(Math.sin(la) * -6)}q${r1(-c * 3)},5 ${r1(-c * 10)},${r1(Math.sin(la) * 6)}Z`;
    }
  }
  const node = el('path', { d, fill }, parent);
  return { node, update() {} };
}

/**
 * Grass along the ground from x0 to x1: clumps of tapered blades with occasional seed heads.
 * Inside `short` ([xa, xb]) the blades stay low so the figures' feet remain visible.
 */
export function grass(ctx, parent, { x0 = -30, x1 = 1640, y = 740, seed = 6, short = null, fill = INK, tall = 1 } = {}) {
  const rand = rng(seed), node = el('g', { fill, stroke: fill, 'stroke-linecap': 'round' }, parent);
  let d = '';
  const blade = (bx, h, leanBy, w) => {
    d += `M${r1(bx - w / 2)},${y}Q${r1(bx + leanBy * 0.2)},${r1(y - h * 0.62)} ${r1(bx + leanBy)},${r1(y - h)}Q${r1(bx + leanBy * 0.2 + w * 0.6)},${r1(y - h * 0.55)} ${r1(bx + w / 2)},${y}Z`;
  };
  for (let x = x0; x < x1; x += 12 + rand() * 20) {
    const low = short && x > short[0] && x < short[1];
    const n = low ? 2 + Math.floor(rand() * 3) : 7 + Math.floor(rand() * 9), hm = low ? 13 : (24 + rand() * 48) * tall;
    for (let i = 0; i < n; i++) blade(x + (rand() - 0.5) * 24, hm * (0.3 + rand() * 0.7), (rand() - 0.5) * hm * 0.8, 2.4 + rand() * 2.8);
    if (!low && rand() > 0.66) {
      const h = (62 + rand() * 50) * tall, leanBy = (rand() - 0.5) * 50, tx = x + leanBy, ty = y - h;
      el('path', { d: `M${r1(x)},${y} Q${r1(x + leanBy * 0.15)},${r1(y - h * 0.7)} ${r1(tx)},${r1(ty)}`, 'stroke-width': 1.6, fill: 'none' }, node);
      const ang = Math.atan2(-h * 0.3, leanBy * 0.85);
      for (let k = 0; k < 8; k++) {
        const bx = tx - Math.cos(ang) * k * 3.4, by = ty - Math.sin(ang) * k * 3.4, sd = k % 2 ? 1 : -1;
        el('ellipse', { cx: r1(bx + Math.sin(ang) * sd * 2.4), cy: r1(by - Math.cos(ang) * sd * 2.4), rx: 4.4, ry: 1.7, stroke: 'none',
          transform: `rotate(${Math.round(ang * 180 / Math.PI + sd * 28)} ${r1(bx)} ${r1(by)})` }, node);
      }
    }
  }
  el('path', { d, stroke: 'none' }, node);
  return { node, update() {} };
}
