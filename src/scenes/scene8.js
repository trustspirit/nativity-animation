// Placeholder for scene 8; replaced by the real scene.
import { SCENES } from '../script.js';
const HUES = [[ '#06202a', '#1f6a6a' ], [ '#2a2050', '#b89ad8' ], [ '#3a1f74', '#f08a4a' ], [ '#120c42', '#e0705a' ], [ '#0a1238', '#ffc070' ], [ '#5a3a10', '#ffd98a' ], [ '#40305a', '#ffe6b8' ], [ '#061430', '#2a4a9a' ], [ '#3a2810', '#fff2c0' ]];
export function build(root, ctx) {
  const [top, bottom] = HUES[8 - 1];
  ctx.el('rect', { width: 1600, height: 900, fill: ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, top], [0.8, bottom]]) }, root);
  ctx.el('rect', { y: 720, width: 1600, height: 180, fill: '#08050d' }, root);
  const label = ctx.el('text', { x: 800, y: 420, 'text-anchor': 'middle', 'font-size': 64, fill: '#fff6dc', 'font-family': 'Nanum Myeongjo, serif', 'font-weight': 800 }, root);
  label.textContent = SCENES[8 - 1].title;
  const dot = ctx.el('circle', { cy: 520, r: 14, fill: '#fff6dc' }, root);
  return (localT, duration) => { dot.setAttribute('cx', (200 + 1200 * localT / duration).toFixed(1)); };
}
