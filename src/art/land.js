// Land: layered hills, distant towns with lit windows, and the black ground the play stands on.
import { el, rng, r1, INK } from '../svg.js';

/** A rolling ridge across the frame. `y` is its average height, `amp` how much it rolls. */
export function hill(ctx, parent, { seed = 1, y = 620, amp = 40, fill = '#3f1f5c', x0 = -300, x1 = 1900 } = {}) {
  const rand = rng(seed);
  const waves = [0, 1, 2].map((i) => ({ k: (0.004 + rand() * 0.004) * (i + 1), a: amp / (i + 1), p: rand() * 6.28 }));
  const at = (x) => y + waves.reduce((sum, w) => sum + Math.sin(x * w.k + w.p) * w.a, 0);
  let d = `M${x0},${r1(at(x0))}`;
  for (let x = x0 + 40; x <= x1; x += 40) d += ` L${x},${r1(at(x))}`;
  const node = el('path', { d: `${d} L${x1},1100 L${x0},1100Z`, fill }, parent);
  return { node, at, update() {} };
}

/** Flat-roofed houses, domes and the odd tower, with a few lit windows. */
export function town(ctx, parent, { seed = 1, x = 100, base = 620, count = 12, fill = '#2a1440', lit = '#ffcf7a', scale = 1 } = {}) {
  const rand = rng(seed), node = el('g', { fill }, parent);
  for (let i = 0; i < count; i++) {
    const w = (22 + rand() * 38) * scale, h = (18 + rand() * 46) * scale;
    const bx = x + i * 26 * scale + rand() * 12 * scale, by = base - h - rand() * 14 * scale;
    el('rect', { x: r1(bx), y: r1(by), width: r1(w), height: r1(h + 90) }, node);
    if (rand() > 0.68) el('path', { d: `M${r1(bx)},${r1(by)} a${r1(w / 2)},${r1(w / 2.6)} 0 0 1 ${r1(w)},0z` }, node);
    if (rand() > 0.9) el('rect', { x: r1(bx + w / 2 - 4 * scale), y: r1(by - 34 * scale), width: r1(8 * scale), height: r1(36 * scale) }, node);
    const windows = Math.floor(rand() * 3);
    for (let k = 0; k < windows; k++) {
      el('rect', { x: r1(bx + 5 * scale + rand() * Math.max(1, w - 12 * scale)), y: r1(by + 7 * scale + rand() * Math.max(1, h - 10 * scale)),
        width: r1(3.2 * scale), height: r1(5 * scale), fill: lit, opacity: r1(0.6 + rand() * 0.4) }, node);
    }
  }
  return { node, update() {} };
}

/** The black ground. Everything below `y` is ink, which is also where the subtitles sit. */
export function ground(ctx, parent, { y = 730, seed = 3, x0 = -300, x1 = 1900 } = {}) {
  const rand = rng(seed), p1 = rand() * 6.28, p2 = rand() * 6.28;
  const at = (x) => y + Math.sin(x * 0.004 + p1) * 4 + Math.sin(x * 0.011 + p2) * 2;
  let d = `M${x0},${r1(at(x0))}`;
  for (let x = x0 + 50; x <= x1; x += 50) d += ` L${x},${r1(at(x))}`;
  const node = el('path', { d: `${d} L${x1},1100 L${x0},1100Z`, fill: INK }, parent);
  return { node, at, update() {} };
}
