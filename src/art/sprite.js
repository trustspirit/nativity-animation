// Soft, expensive-looking things (clouds, ray fans) are painted once to a canvas and
// placed as an <image>, so the film never pays for an SVG blur or turbulence filter per frame.
import { rng } from '../svg.js';

const cache = new Map();

/** Paint once per key and return a data URL. */
export function sprite(key, width, height, draw) {
  if (!cache.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    draw(canvas.getContext('2d'), width, height);
    cache.set(key, canvas.toDataURL('image/png'));
  }
  return cache.get(key);
}

/** Seeded fractal value noise, returned as a Float32Array of w*h values in 0–1. */
export function fbm(w, h, seed, { fx = 4, fy = 4, octaves = 5 } = {}) {
  const rand = rng(seed);
  const SIZE = 64;
  const lattice = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < lattice.length; i++) lattice[i] = rand();
  const at = (x, y) => lattice[(((y % SIZE) + SIZE) % SIZE) * SIZE + (((x % SIZE) + SIZE) % SIZE)];
  const fade = (u) => u * u * (3 - 2 * u);
  const sample = (x, y) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), u = fade(x - x0), v = fade(y - y0);
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let amp = 0.5, sum = 0, norm = 0, sx = x / w * fx, sy = y / h * fy;
      for (let o = 0; o < octaves; o++) { sum += sample(sx + o * 17.3, sy + o * 9.1) * amp; norm += amp; amp *= 0.5; sx *= 2; sy *= 2; }
      out[y * w + x] = sum / norm;
    }
  }
  return out;
}
