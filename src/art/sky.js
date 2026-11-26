// Skies: colour gradients, drifting nebulae and clouds, twinkling stars, the Star, meteors.
import { el, rng, r1, r2, tf, op, W, H } from '../svg.js';
import { wave, clamp, smooth } from '../easing.js';
import { sprite, fbm } from './sprite.js';

/** Full-frame vertical gradient. stops: [[offset, colour], …] */
export function skyGradient(ctx, parent, stops) {
  const node = el('rect', { x: -200, y: -200, width: W + 400, height: H + 400,
    fill: ctx.gradient('linear', { x1: 0, y1: 0.18, x2: 0, y2: 0.82 }, stops) }, parent);
  return { node, update() {} };
}

/**
 * A soft cloud of colour. `rgb` is the tint, `band` the [top, bottom] it lives in (0–1 of the frame),
 * `streak` > 1 stretches it sideways like high cloud.
 */
export function nebula(ctx, parent, { seed = 1, rgb = [90, 200, 240], opacity = 0.5, band = [0, 0.7], streak = 2, contrast = 2.6, drift = 60, period = 200 } = {}) {
  const key = `neb:${seed}:${rgb}:${band}:${streak}:${contrast}`;
  const href = sprite(key, 400, 225, (g, w, h) => {
    const field = fbm(w, h, seed, { fx: 5 / streak, fy: 5, octaves: 5 });
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / h, mid = (band[0] + band[1]) / 2, half = (band[1] - band[0]) / 2;
      const mask = clamp(1 - Math.abs(v - mid) / half) ** 0.8;
      for (let x = 0; x < w; x++) {
        const a = clamp((field[y * w + x] - 0.5) * contrast + 0.12) * mask;
        const i = (y * w + x) * 4;
        img.data[i] = rgb[0]; img.data[i + 1] = rgb[1]; img.data[i + 2] = rgb[2]; img.data[i + 3] = a * 255;
      }
    }
    g.putImageData(img, 0, 0);
  });
  const margin = Math.abs(drift) * 2 + 40;   // wider than the frame, so drifting never shows an edge
  const node = el('image', { href, x: -margin, y: -20, width: W + margin * 2, height: H + 40, preserveAspectRatio: 'none', opacity }, parent);
  return { node, update(t) { tf(node, `translate(${r1(wave(t, period, seed * 0.13) * drift)} 0)`); } };
}

const STAR_COLOURS = ['#ffe9c0', '#dfe6ff', '#ffd0f0', '#c8fff4'];

/** Stars. A third of them twinkle; the largest carry a cross sparkle that breathes. */
export function starField(ctx, parent, { seed = 1, count = 500, yMax = 560, colours = STAR_COLOURS, x0 = -100, x1 = W + 100 } = {}) {
  const rand = rng(seed), node = el('g', {}, parent), live = [];
  for (let i = 0; i < count; i++) {
    const x = x0 + rand() * (x1 - x0), y = Math.pow(rand(), 1.5) * yMax - 10;
    const big = rand() > 0.93, r = big ? 1.7 + rand() * 1.6 : 0.35 + rand();
    const base = 0.45 + rand() * 0.4;
    const dot = el('circle', { cx: r1(x), cy: r1(y), r: r2(r), fill: colours[Math.floor(rand() * colours.length)], opacity: r2(base) }, node);
    const twinkles = big || rand() < 0.3;
    if (twinkles) {
      const item = { dot, base, amp: 0.25 + rand() * 0.3, period: 2.4 + rand() * 4.5, phase: rand(), cross: null };
      if (big) {
        item.cross = el('g', { transform: `translate(${r1(x)} ${r1(y)})` }, node);
        item.at = `translate(${r1(x)} ${r1(y)})`;
        el('rect', { x: -11, y: -0.4, width: 22, height: 0.8, fill: '#fff' }, item.cross);
        el('rect', { x: -0.4, y: -11, width: 0.8, height: 22, fill: '#fff' }, item.cross);
      }
      live.push(item);
    }
  }
  return {
    node,
    update(t) {
      for (const s of live) {
        const w = wave(t, s.period, s.phase);
        op(s.dot, s.base + s.amp * w);
        if (s.cross) { op(s.cross, 0.1 + 0.7 * clamp(w)); tf(s.cross, `${s.at} scale(${r2(0.5 + 0.6 * clamp(w))})`); }
      }
    },
  };
}

function raysSprite(seed, count, spread) {
  return sprite(`rays:${seed}:${count}:${spread}`, 640, 640, (g, w) => {
    const rand = rng(seed), c = w / 2;
    g.filter = 'blur(5px)';
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 / count) * i + rand() * 0.16, len = c * (0.55 + rand() * 0.45), half = spread * (0.5 + rand());
      const grad = g.createRadialGradient(c, c, 0, c, c, len);
      grad.addColorStop(0, 'rgba(255,246,216,0.62)'); grad.addColorStop(1, 'rgba(255,246,216,0)');
      g.fillStyle = grad;
      g.beginPath(); g.moveTo(c, c);
      g.lineTo(c + Math.cos(a - half) * len, c + Math.sin(a - half) * len);
      g.lineTo(c + Math.cos(a + half) * len, c + Math.sin(a + half) * len);
      g.closePath(); g.fill();
    }
  });
}

/** The Star of Bethlehem: halo, two counter-rotating ray fans, long flares, bright core. */
export function bethlehemStar(ctx, parent, { x = 800, y = 150, scale = 1 } = {}) {
  const node = el('g', { transform: `translate(${x} ${y}) scale(${scale})` }, parent);
  const fanA = el('image', { href: raysSprite(3, 18, 0.03), x: -520, y: -520, width: 1040, height: 1040 }, node);
  const fanB = el('image', { href: raysSprite(8, 11, 0.06), x: -380, y: -380, width: 760, height: 760, opacity: 0.6 }, node);
  el('circle', { r: 230, fill: ctx.gradient('radial', {}, [[0, '#fffaf0', 1], [0.18, '#ffeeb8', 0.6], [0.5, '#ffd98a', 0.16], [1, '#ffd98a', 0]]) }, node);
  const core = el('g', {}, node);
  const flat = ctx.gradient('linear', { x1: 0, y1: 0, x2: 1, y2: 0 }, [[0, '#fff', 0], [0.5, '#fff', 1], [1, '#fff', 0]]);
  const tall = ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, '#fff', 0], [0.25, '#fff', 1], [1, '#fff', 0]]);
  el('rect', { x: -350, y: -1.8, width: 700, height: 3.6, fill: flat }, core);
  el('rect', { x: -2, y: -210, width: 4, height: 720, fill: tall }, core);
  el('rect', { x: -110, y: -0.9, width: 220, height: 1.8, fill: flat, transform: 'rotate(45)' }, core);
  el('rect', { x: -110, y: -0.9, width: 220, height: 1.8, fill: flat, transform: 'rotate(-45)' }, core);
  el('circle', { r: 26, fill: ctx.gradient('radial', {}, [[0, '#fff', 0.9], [1, '#fff', 0]]) }, core);
  el('circle', { r: 9, fill: '#fff' }, core);
  const place = `translate(${x} ${y})`;
  return {
    node,
    /** bloom 0→1 opens the star from a point. */
    update(t, bloom = 1) {
      const b = smooth(bloom);
      tf(node, `${place} scale(${r2(scale * (0.05 + 0.95 * b))})`);
      op(node, b * 1.4);
      tf(fanA, `rotate(${r1(t * 2.4)})`);
      tf(fanB, `rotate(${r1(-t * 3.6)})`);
      tf(core, `scale(${r2(1 + 0.05 * wave(t, 5))})`);
    },
  };
}

/** A shooting star that crosses once per period. */
export function meteor(ctx, parent, { x = 1300, y = 80, dx = -340, dy = 150, period = 11, offset = 0 } = {}) {
  const node = el('line', { x1: 0, y1: 0, x2: 100, y2: -44, 'stroke-width': 2.4, 'stroke-linecap': 'round',
    stroke: ctx.gradient('linear', { x1: 0, y1: 0, x2: 1, y2: 0 }, [[0, '#fff', 1], [1, '#fff', 0]]), opacity: 0 }, parent);
  return {
    node,
    update(t) {
      const u = (((t + offset) % period) / period - 0.9) / 0.1;   // visible in the last tenth of each period
      if (u < 0) { op(node, 0); return; }
      op(node, Math.sin(u * Math.PI));
      tf(node, `translate(${r1(x + dx * u)} ${r1(y + dy * u)})`);
    },
  };
}
