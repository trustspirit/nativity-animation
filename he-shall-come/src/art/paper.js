// Cut-paper look: rough edges, a lifted drop shadow, paper fibre and grain, warm glows.
import { el, W, H, C } from '../svg.js';

let uid = 0;

/** Add the shared filters and gradients to an <svg>; returns url() references and a gradient helper. */
export function makeFx(svg) {
  const id = `p${++uid}_`;
  const defs = el('defs', {}, svg);
  const roughen = (f, scale) => {
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.035', numOctaves: 2, seed: 3, result: 'n' }, f);
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale, result: 'r' }, f);
  };
  const rough = el('filter', { id: `${id}rough`, x: '-5%', y: '-5%', width: '110%', height: '110%' }, defs);
  roughen(rough, 3.2);
  const lift = el('filter', { id: `${id}lift`, x: '-10%', y: '-10%', width: '120%', height: '130%' }, defs);
  roughen(lift, 3.2);
  el('feDropShadow', { in: 'r', dx: 0, dy: 3, stdDeviation: 3, 'flood-color': '#1a120a', 'flood-opacity': 0.28 }, lift);
  const far = el('filter', { id: `${id}far`, x: '-10%', y: '-10%', width: '120%', height: '130%' }, defs);
  roughen(far, 2.4);
  el('feDropShadow', { in: 'r', dx: 0, dy: 2, stdDeviation: 2, 'flood-color': '#1a120a', 'flood-opacity': 0.16 }, far);
  const grain = el('filter', { id: `${id}grain`, x: 0, y: 0, width: '100%', height: '100%' }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.9', numOctaves: 3, seed: 7, result: 'f' }, grain);
  el('feColorMatrix', { in: 'f', type: 'matrix', values: '0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.3  0 0 0 -1.1 0.62' }, grain);
  const fiber = el('filter', { id: `${id}fiber`, x: 0, y: 0, width: '100%', height: '100%' }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.012 0.06', numOctaves: 3, seed: 11, result: 'f' }, fiber);
  el('feColorMatrix', { in: 'f', type: 'matrix', values: '0 0 0 0 1  0 0 0 0 0.97  0 0 0 0 0.9  0 0 0 -0.9 0.5' }, fiber);

  let n = 0;
  const fx = {
    defs,
    rough: `url(#${id}rough)`, lift: `url(#${id}lift)`, far: `url(#${id}far)`,
    grain: `url(#${id}grain)`, fiber: `url(#${id}fiber)`,
    /** Vertical (default) or horizontal linear gradient from [offset, colour, opacity?] stops. */
    linear(stops, { x2 = 0, y2 = 1 } = {}) {
      const gid = `${id}l${++n}`;
      const g = el('linearGradient', { id: gid, x1: 0, y1: 0, x2, y2 }, defs);
      for (const [o, c, a] of stops) el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a ?? 1 }, g);
      return `url(#${gid})`;
    },
    radial(stops) {
      const gid = `${id}r${++n}`;
      const g = el('radialGradient', { id: gid }, defs);
      for (const [o, c, a] of stops) el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a ?? 1 }, g);
      return `url(#${gid})`;
    },
  };
  fx.glow = fx.radial([[0, C.goldLight, 0.95], [0.35, C.gold, 0.35], [1, C.gold, 0]]);
  fx.whiteGlow = fx.radial([[0, '#fffaf0', 0.95], [0.4, '#fff3d0', 0.4], [1, '#fff3d0', 0]]);
  return fx;
}

/** Paper fibre and grain over the whole frame. Add last. */
export function paperOverlay(svg, fx) {
  el('rect', { width: W, height: H, filter: fx.fiber, opacity: 0.55, style: 'mix-blend-mode:soft-light', 'pointer-events': 'none' }, svg);
  el('rect', { width: W, height: H, filter: fx.grain, opacity: 0.5, style: 'mix-blend-mode:multiply', 'pointer-events': 'none' }, svg);
}
