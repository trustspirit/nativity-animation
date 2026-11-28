// Small SVG helpers and the shared palette.
export const NS = 'http://www.w3.org/2000/svg';
export const W = 1600;
export const H = 900;

/** Create an SVG element with attributes and append it to parent (if given). */
export function el(name, attrs = {}, parent) {
  const node = document.createElementNS(NS, name);
  for (const key in attrs) if (attrs[key] !== undefined && attrs[key] !== null) node.setAttribute(key, attrs[key]);
  if (parent) parent.appendChild(node);
  return node;
}

/** Deterministic random generator so every build of a scene is identical. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

export const r1 = (v) => Math.round(v * 10) / 10;

/** Lighten (amt > 0) or darken a #rrggbb colour. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, v + amt)).toString(16).padStart(2, '0');
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`;
}

/** Place a group at (x, y), scaled by s, mirrored when face = -1. */
export function placed(parent, { x = 0, y = 0, s = 1, face = 1 }, attrs = {}) {
  return el('g', { transform: `translate(${x},${y}) scale(${s * face},${s})`, ...attrs }, parent);
}

export const C = {
  night1: '#1d2b45', night2: '#2f4a63', teal: '#3f7a80', tealDark: '#244a55', tealLight: '#6ea3a0',
  sand: '#d8b47a', sandLight: '#ead2a0', ochre: '#c08a43', brick: '#a4553a', brickDark: '#7d3f2c',
  stone: '#b9a68a', stoneDark: '#8f7b62', stoneLight: '#d4c6ae',
  wood: '#7a5233', woodDark: '#5a3b24', woodLight: '#9c7049', straw: '#d9b65c',
  cream: '#f3ead6', white: '#faf6ec', gold: '#f2c14e', goldLight: '#ffe39a',
  leaf: '#6f8a5a', leafDark: '#4f6a43', leafLight: '#97ad7a', olive: '#8a9a74', pine: '#3d5a45',
  skin1: '#e2b08a', skin2: '#c48a5f', skin3: '#93603f', skin4: '#6f4630',
  hair: '#2b211b', hairBrown: '#5a3a26', hairBlond: '#c9a15a', hairGrey: '#d9d3c7',
  robeBlue: '#4c6f9a', robeRed: '#b2563f', robeGreen: '#6f8a4f', robeBrown: '#8a6a4a', robePlum: '#7a4f6e',
  robeOchre: '#b98a3e', robeTeal: '#3f7a80', robeGrey: '#8c8a82', ink: '#2a2622',
  suit: '#2f3440', suitBlue: '#2f4060', coat1830: '#3a302a',
};

export const r2 = (v) => Math.round(v * 100) / 100;
/** Set a transform quickly. */
export const tf = (node, value) => node.setAttribute('transform', value);
/** Set opacity, clamped to 0–1. */
export const op = (node, value) => node.setAttribute('opacity', r2(Math.max(0, Math.min(1, value))));
