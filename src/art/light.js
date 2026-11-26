// Light: glows behind the shadow play, turning ray fans, drifting motes, shafts and haze.
import { el, rng, r1, r2, tf, op } from '../svg.js';
import { wave, clamp } from '../easing.js';
import { sprite } from './sprite.js';

/** A soft radial glow. stops: [[offset, colour, opacity], …] */
export function backlight(ctx, parent, { x, y, r, stops, breathe = 0.05, period = 6.5 }) {
  const node = el('circle', { cx: x, cy: y, r, fill: ctx.gradient('radial', {}, stops) }, parent);
  return {
    node,
    update(t, strength = 1) {
      const k = 1 + breathe * wave(t, period);
      tf(node, `translate(${x} ${y}) scale(${r2(k)}) translate(${-x} ${-y})`);
      op(node, strength * (0.9 + 0.1 * wave(t, period)));
    },
  };
}

export const WARM_BACKLIGHT = [[0, '#fffdf0', 1], [0.18, '#fff0b8', 0.95], [0.45, '#ffbe62', 0.6], [0.75, '#f07a4a', 0.18], [1, '#f07a4a', 0]];
export const SOFT_HALO = [[0, '#fffaf0', 1], [0.18, '#ffeeb8', 0.6], [0.5, '#ffd98a', 0.16], [1, '#ffd98a', 0]];

/** A slowly turning fan of soft rays, for the light behind the figures. */
export function rayFan(ctx, parent, { x, y, count = 22, length = 760, seed = 5, opacity = 0.5, speed = 1.6, rgb = '255,242,192' }) {
  const href = sprite(`fan:${seed}:${count}:${rgb}`, 640, 640, (g, w) => {
    const rand = rng(seed), c = w / 2;
    g.filter = 'blur(5px)';
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 / count) * i + rand() * 0.16, len = c * (0.55 + rand() * 0.45), half = 0.045 * (0.5 + rand());
      const grad = g.createRadialGradient(c, c, 0, c, c, len);
      grad.addColorStop(0, `rgba(${rgb},0)`); grad.addColorStop(0.15, `rgba(${rgb},0.55)`); grad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = grad;
      g.beginPath(); g.moveTo(c, c);
      g.lineTo(c + Math.cos(a - half) * len, c + Math.sin(a - half) * len);
      g.lineTo(c + Math.cos(a + half) * len, c + Math.sin(a + half) * len);
      g.closePath(); g.fill();
    }
  });
  const node = el('image', { href, x: x - length, y: y - length, width: length * 2, height: length * 2, opacity }, parent);
  return { node, update(t, strength = 1) { tf(node, `rotate(${r1(t * speed)} ${x} ${y})`); op(node, opacity * strength); } };
}

/** Small bright specks that rise and fade, looping. */
export function motes(ctx, parent, { seed = 1, count = 150, box = [300, 330, 1300, 750], colour = '#ffe9a8', rise = 140, size = 2.1 } = {}) {
  const rand = rng(seed), node = el('g', { fill: colour }, parent), items = [];
  for (let i = 0; i < count; i++) {
    const item = {
      x: box[0] + rand() * (box[2] - box[0]), y: box[1] + rand() * (box[3] - box[1]),
      mx: (rand() - 0.5) * 90, my: -(50 + rand() * rise), peak: 0.35 + rand() * 0.6, period: 7 + rand() * 10, phase: rand(),
    };
    item.dot = el('circle', { r: r2(0.8 + rand() * size), opacity: 0 }, node);
    items.push(item);
  }
  return {
    node,
    update(t, strength = 1) {
      for (const m of items) {
        const u = (t / m.period + m.phase) % 1;
        m.dot.setAttribute('cx', r1(m.x + m.mx * u));
        m.dot.setAttribute('cy', r1(m.y + m.my * u));
        op(m.dot, strength * m.peak * clamp(Math.min(u / 0.12, (1 - u) / 0.15)));
      }
    },
  };
}

/** Large, faint, out-of-focus discs drifting in front of everything. */
export function bokeh(ctx, parent, { seed = 2, count = 26, box = [0, 380, 1600, 840], colours = ['#ffd98a', '#ff9a70', '#fff2c0'] } = {}) {
  const rand = rng(seed), node = el('g', {}, parent), items = [];
  const fills = colours.map((c) => ctx.gradient('radial', {}, [[0, c, 1], [0.55, c, 0.55], [1, c, 0]]));
  for (let i = 0; i < count; i++) {
    const item = {
      x: box[0] + rand() * (box[2] - box[0]), y: box[1] + rand() * (box[3] - box[1]),
      mx: (rand() - 0.5) * 120, my: -(30 + rand() * 80), peak: 0.08 + rand() * 0.16, period: 12 + rand() * 14, phase: rand(),
    };
    item.dot = el('circle', { r: r1(8 + rand() * 18), fill: fills[Math.floor(rand() * fills.length)], opacity: 0 }, node);
    items.push(item);
  }
  return {
    node,
    update(t, strength = 1) {
      for (const m of items) {
        const u = (t / m.period + m.phase) % 1;
        m.dot.setAttribute('cx', r1(m.x + m.mx * u));
        m.dot.setAttribute('cy', r1(m.y + m.my * u));
        op(m.dot, strength * m.peak * clamp(Math.min(u / 0.12, (1 - u) / 0.15)));
      }
    },
  };
}

/** A beam of light from (x0, y0) widening to (x1, y1). Layered for soft edges without a blur. */
export function shaft(ctx, parent, { x0, y0, x1, y1, w0 = 14, w1 = 150, colour = '#fff6d0', opacity = 0.16 }) {
  const node = el('g', { opacity }, parent);
  const fill = ctx.gradient('linear', { x1: x0, y1: y0, x2: x1, y2: y1, gradientUnits: 'userSpaceOnUse' }, [[0, colour, 0.9], [0.7, colour, 0.5], [1, colour, 0]]);
  for (const k of [1, 0.66, 0.36]) {
    el('polygon', { points: `${x0 - w0 * k},${y0} ${x0 + w0 * k},${y0} ${x1 + w1 * k},${y1} ${x1 - w1 * k},${y1}`, fill, opacity: 0.5 }, node);
  }
  return { node, update(t, strength = 1) { op(node, opacity * strength * (0.85 + 0.15 * wave(t, 8))); } };
}

/** A horizontal band of glowing mist. */
export function haze(ctx, parent, { y, height = 90, colour = '#ffd0a0', opacity = 0.22 }) {
  const node = el('rect', { x: -200, y: y - height / 2, width: 2000, height, opacity,
    fill: ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, colour, 0], [0.5, colour, 1], [1, colour, 0]]) }, parent);
  return { node, update() {} };
}
