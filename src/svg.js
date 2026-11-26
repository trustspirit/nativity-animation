// Small SVG helpers shared by all art and scenes.
export const NS = 'http://www.w3.org/2000/svg';
export const W = 1600;
export const H = 900;
export const INK = '#08050d';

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

/** Round to keep attribute strings short and stable. */
export const r1 = (v) => Math.round(v * 10) / 10;
export const r2 = (v) => Math.round(v * 100) / 100;

/** Per-scene drawing context: a root group, its <defs>, and ids unique within `prefix`. */
export function makeCtx(root, prefix = 'f') {
  let counter = 0;
  const defs = el('defs', {}, root);
  return {
    root, defs, el, rng, W, H,
    id: (kind = 'd') => `${prefix}${kind}${++counter}`,
    /** Add a linear or radial gradient and return its url() reference. */
    gradient(type, attrs, stops) {
      const id = `${prefix}g${++counter}`;
      const g = el(type === 'radial' ? 'radialGradient' : 'linearGradient', { id, ...attrs }, defs);
      for (const [offset, color, opacity] of stops) el('stop', { offset, 'stop-color': color, 'stop-opacity': opacity }, g);
      return `url(#${id})`;
    },
  };
}

/** Set a transform quickly. */
export const tf = (node, value) => node.setAttribute('transform', value);
export const op = (node, value) => node.setAttribute('opacity', r2(Math.max(0, Math.min(1, value))));
