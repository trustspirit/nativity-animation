// Buildings, from Jerusalem to a modern meetinghouse. Each sits on the ground at (x, y), centred on x.
import { el, shade, placed, rng, C } from '../svg.js';

const rect = (g, x, y, w, h, fill, extra = {}) => el('rect', { x, y, width: w, height: h, fill, ...extra }, g);
const winGlow = (lit) => (lit ? C.gold : '#2e261f');

/** Flat-roofed house of the ancient Near East: lit or dark windows, beam ends, an outside stair. */
export function house(parent, fx, { w = 160, h = 120, color = C.sand, lit = false, stairs = false, door = true, beams = true, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const side = w * 0.24, x0 = -w / 2;
  rect(g, x0, -h, w - side, h, color);
  rect(g, x0 + w - side, -h + 6, side, h - 6, shade(color, -26));
  rect(g, x0 - 4, -h - 10, w - side + 8, 12, shade(color, 12));
  if (beams) for (let x = x0 + 14; x < x0 + w - side - 8; x += 24) el('circle', { cx: x, cy: -h + 16, r: 4, fill: C.woodDark }, g);
  if (door) el('path', { d: `M${x0 + 22},0 L${x0 + 22},-46 Q${x0 + 38},-62 ${x0 + 54},-46 L${x0 + 54},0Z`, fill: shade(color, -70) }, g);
  rect(g, x0 + w - side - 52, -h + 34, 22, 26, winGlow(lit), { rx: 2 });
  if (!door && w < 110) rect(g, x0 + 14, -h + 40, 16, 20, winGlow(lit), { rx: 2 });
  if (stairs) {
    const sx = x0 + w - side;
    let d = `M${sx},0`;
    for (let i = 0; i < 6; i++) d += ` L${sx + side + 30 - i * 8},${-i * (h / 6)} L${sx + side + 30 - i * 8},${-(i + 1) * (h / 6)}`;
    el('path', { d: `${d} L${sx},${-h}Z`, fill: shade(color, -14) }, g);
  }
  return g;
}

/** Two-storey inn with a striped awning, crowded and lit. */
export function inn(parent, fx, { color = C.sandLight, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  rect(g, -130, -150, 260, 150, color);
  rect(g, -90, -240, 170, 92, shade(color, -8));
  rect(g, -136, -160, 272, 12, shade(color, 12));
  rect(g, -96, -250, 182, 12, shade(color, 12));
  for (const [x, y] of [[-110, -120], [-60, -120], [60, -120], [-70, -210], [-20, -210], [30, -210]]) rect(g, x, y, 24, 28, C.gold, { rx: 2 });
  el('path', { d: 'M-20,0 L-20,-70 Q0,-90 20,-70 L20,0Z', fill: '#3a2a1e' }, g);
  const aw = el('g', {}, g);
  for (let i = 0; i < 7; i++) el('path', { d: `M${-60 + i * 20},-96 L${-40 + i * 20},-96 L${-40 + i * 20},-80 Q${-50 + i * 20},-72 ${-60 + i * 20},-80Z`, fill: i % 2 ? C.cream : C.robeRed }, aw);
  return g;
}

/** Open stable: lean-to roof on posts, a dark back wall, straw, and an optional manger. */
export function stable(parent, fx, { w = 440, manger = true, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const half = w / 2;
  el('path', { d: `M${-half + 30},-200 L${half - 20},-214 L${half - 20},0 L${-half + 30},0Z`, fill: '#4a3a2c' }, g);
  el('path', { d: `M${-half},-196 L${half + 4},-226 L${half + 20},-190 L${-half - 10},-160Z`, fill: C.woodDark }, g);
  for (let x = -half + 10; x < half; x += 38) el('path', { d: `M${x},${-190 + (x + half) * 0.05} L${x + 20},${-200 + (x + half) * 0.05}`, stroke: shade(C.woodDark, 22), 'stroke-width': 3 }, g);
  rect(g, -half + 20, -178, 16, 178, C.wood);
  rect(g, half - 30, -206, 16, 206, C.wood);
  el('path', { d: `M${-half + 20},-8 Q0,-24 ${half - 10},-6 L${half - 10},0 L${-half + 20},0Z`, fill: C.straw }, g);
  if (manger) {
    el('path', { d: 'M-70,-50 L70,-50 L50,0 L-50,0Z', fill: C.wood }, g);
    el('path', { d: 'M-74,-48 Q0,-70 74,-48 L70,-38 L-70,-38Z', fill: C.straw }, g);
  }
  return g;
}

/** Jerusalem temple, kept simple: platform, colonnade, tall sanctuary with a gold crest. */
export function templeJerusalem(parent, fx, { color = C.stoneLight, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  rect(g, -300, -70, 600, 70, shade(color, -24));
  for (let x = -290; x < 290; x += 60) rect(g, x, -60, 40, 3, shade(color, -40));
  rect(g, -260, -150, 520, 80, color);
  for (let x = -244; x <= 228; x += 34) rect(g, x, -144, 14, 74, shade(color, 18));
  rect(g, -266, -160, 532, 12, shade(color, 10));
  rect(g, -90, -300, 180, 150, shade(color, 6));
  rect(g, 50, -296, 40, 146, shade(color, -18));
  rect(g, -96, -312, 192, 14, C.gold);
  for (let x = -90; x < 96; x += 16) el('path', { d: `M${x},-312 L${x + 4},-324 L${x + 8},-312Z`, fill: C.gold }, g);
  el('path', { d: 'M-26,-150 L-26,-230 Q0,-256 26,-230 L26,-150Z', fill: C.gold, opacity: 0.85 }, g);
  return g;
}

/** City wall with crenellations and a gate. */
export function cityWall(parent, fx, { w = 500, h = 140, color = C.stone, gate = true, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  el('path', { d: `M${-w / 2},${-h} L${w / 2},${-h} L${w / 2 + 20},0 L${-w / 2 - 20},0Z`, fill: color }, g);
  for (let x = -w / 2; x < w / 2; x += 60) rect(g, x, -h - 28, 40, 30, color);
  const rand = rng(5);
  for (let row = 0; row < Math.floor(h / 30) - 1; row++) {
    for (let x = -w / 2 + 10 + (row % 2) * 40; x < w / 2 - 20; x += 82) rect(g, x, -h + 24 + row * 30, 54 + rand() * 12, 3, shade(color, -34), { opacity: 0.6 });
  }
  if (gate) el('path', { d: `M-40,0 L-40,-70 Q0,-110 40,-70 L40,0Z`, fill: '#2e261f' }, g);
  return g;
}

/** Striped wilderness tent. */
export function tent(parent, fx, { color = C.robeBrown, stripe = C.cream, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  el('path', { d: 'M-110,0 L-84,-80 L0,-104 L84,-80 L110,0Z', fill: color }, g);
  for (const x of [-60, -20, 20, 60]) el('path', { d: `M${x - 6},${x === -60 || x === 60 ? -86 : -100} L${x + 6},${x === -60 || x === 60 ? -86 : -100} L${x * 1.3 + 8},0 L${x * 1.3 - 8},0Z`, fill: stripe, opacity: 0.85 }, g);
  el('path', { d: 'M-30,0 L0,-76 L30,0Z', fill: '#2a2018' }, g);
  el('path', { d: 'M-84,-80 L-130,4 M84,-80 L130,4', stroke: C.woodDark, 'stroke-width': 2 }, g);
  return g;
}

/** Nephi's ship: a curved wooden hull, mast and a full sail. */
export function ship(parent, fx, o) {
  const g = placed(parent, o, { filter: fx.lift });
  rect(g, -6, -330, 12, 300, C.woodDark);
  el('path', { d: 'M-8,-320 C40,-300 60,-220 40,-120 L-8,-130Z', fill: C.cream }, g);
  el('path', { d: 'M-12,-300 C-60,-270 -76,-200 -64,-140 L-12,-140Z', fill: shade(C.cream, -14) }, g);
  el('path', { d: 'M8,-326 L56,-316 L8,-306Z', fill: C.robeRed }, g);
  el('path', { d: 'M-200,-110 L200,-110 C190,-60 150,-10 90,0 L-110,0 C-160,-10 -194,-50 -200,-110Z', fill: C.wood }, g);
  el('path', { d: 'M-200,-110 L-230,-150 L-210,-104Z M200,-110 L236,-160 L212,-104Z', fill: C.wood }, g);
  for (let y = -90; y < 0; y += 24) el('path', { d: `M${-196 + (y + 110) * 0.4},${y} L${196 - (y + 110) * 0.6},${y}`, stroke: C.woodDark, 'stroke-width': 3 }, g);
  el('path', { d: 'M0,-330 L-200,-110 M0,-330 L200,-110', stroke: C.woodDark, 'stroke-width': 1.5 }, g);
  return g;
}

/** Stepped stone temple of the ancient Americas. */
export function steppedTemple(parent, fx, { color = C.ochre, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const steps = 5;
  for (let i = 0; i < steps; i++) {
    const w = 360 - i * 56, y = -(i + 1) * 48;
    rect(g, -w / 2, y, w, 48, shade(color, -i * 4));
    rect(g, -w / 2, y, w, 6, shade(color, 16));
  }
  el('path', { d: `M-34,0 L34,0 L20,${-steps * 48} L-20,${-steps * 48}Z`, fill: shade(color, -30) }, g);
  for (let y = -10; y > -steps * 48; y -= 14) rect(g, -30 + (-y) * 0.06, y, 60 - (-y) * 0.12, 3, shade(color, -50));
  rect(g, -50, -steps * 48 - 70, 100, 70, shade(color, 8));
  el('path', { d: `M-58,${-steps * 48 - 70} L0,${-steps * 48 - 110} L58,${-steps * 48 - 70}Z`, fill: C.brick }, g);
  el('path', { d: `M-16,${-steps * 48} L-16,${-steps * 48 - 40} L16,${-steps * 48 - 40} L16,${-steps * 48}Z`, fill: '#2e261f' }, g);
  return g;
}

/** Stone house with a thatched roof (Nephite village). */
export function thatchHouse(parent, fx, { w = 170, color = C.stoneLight, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  rect(g, -w / 2, -90, w, 90, color);
  const rand = rng(w);
  for (let i = 0; i < 9; i++) rect(g, -w / 2 + 8 + rand() * (w - 40), -80 + rand() * 70, 22 + rand() * 12, 12, shade(color, -18), { rx: 4 });
  el('path', { d: `M${-w / 2 - 24},-84 L0,-180 L${w / 2 + 24},-84Z`, fill: C.straw }, g);
  for (let x = -w / 2 - 14; x < w / 2 + 20; x += 12) el('path', { d: `M${x},-86 L${x * 0.4},${-150 + Math.abs(x) * 0.3}`, stroke: shade(C.straw, -36), 'stroke-width': 2 }, g);
  el('path', { d: 'M-18,0 L-18,-54 L18,-54 L18,0Z', fill: '#3a2a1e' }, g);
  return g;
}

/** 1830s log house with a stone chimney (a farmhouse like the Whitmers'). */
export function logHouse(parent, fx, { w = 300, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const h = 130;
  for (let i = 0; i < 9; i++) {
    const y = -h + i * (h / 9);
    rect(g, -w / 2, y, w, h / 9 + 1, i % 2 ? C.wood : C.woodLight);
    el('circle', { cx: -w / 2, cy: y + h / 18, r: h / 18 + 1, fill: C.woodDark }, g);
    el('circle', { cx: w / 2, cy: y + h / 18, r: h / 18 + 1, fill: C.woodDark }, g);
  }
  rect(g, w / 2 - 70, -h - 110, 40, 120, C.stoneDark);
  el('path', { d: `M${-w / 2 - 24},${-h} L0,${-h - 90} L${w / 2 + 24},${-h}Z`, fill: '#5d554e' }, g);
  for (let y = -h - 80; y < -h; y += 14) el('path', { d: `M${-(y + h + 90) * 1.5},${y + 4} L${(y + h + 90) * 1.5},${y + 4}`, stroke: '#4a433d', 'stroke-width': 2 }, g);
  rect(g, -24, -82, 48, 82, '#3e2a1c');
  for (const x of [-w / 2 + 30, w / 2 - 80]) {
    rect(g, x, -96, 50, 44, '#f0d891');
    el('path', { d: `M${x + 25},-96 L${x + 25},-52 M${x},-74 L${x + 50},-74`, stroke: C.woodDark, 'stroke-width': 4 }, g);
  }
  return g;
}

/** 1830s white clapboard farmhouse (like the John Johnson home). */
export function farmhouse(parent, fx, { w = 320, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const h = 200, white = '#efeae0';
  rect(g, -w / 2, -h, w, h, white);
  for (let y = -h + 12; y < 0; y += 12) el('path', { d: `M${-w / 2},${y} L${w / 2},${y}`, stroke: '#d6cfc2', 'stroke-width': 2 }, g);
  el('path', { d: `M${-w / 2 - 16},${-h} L0,${-h - 90} L${w / 2 + 16},${-h}Z`, fill: '#5d554e' }, g);
  rect(g, -w / 2 + 40, -h - 70, 24, 60, C.brick);
  rect(g, w / 2 - 64, -h - 70, 24, 60, C.brick);
  for (const row of [-170, -86]) for (const x of [-w / 2 + 30, -w / 2 + 110, w / 2 - 150, w / 2 - 70]) {
    if (row === -86 && x === -w / 2 + 110) continue;
    rect(g, x - 10, row, 10, 54, '#2f3b2e');
    rect(g, x, row, 40, 54, '#3b3a36');
    rect(g, x + 40, row, 10, 54, '#2f3b2e');
  }
  rect(g, -w / 2 + 104, -82, 44, 82, C.woodDark);
  return g;
}

/** Modern meetinghouse: brick, a white steeple, tall windows. */
export function chapel(parent, fx, { w = 420, lit = false, ...o }) {
  const g = placed(parent, o, { filter: fx.lift });
  const h = 150;
  rect(g, -w / 2, -h, w, h, '#b06a4e');
  for (let y = -h + 10; y < 0; y += 10) el('path', { d: `M${-w / 2},${y} L${w / 2},${y}`, stroke: '#9a5a40', 'stroke-width': 1.5 }, g);
  el('path', { d: `M${-w / 2 - 14},${-h} L${-w / 2 + 60},${-h - 60} L${w / 2 + 14},${-h - 60} L${w / 2 + 14},${-h}Z`, fill: '#4b4e55' }, g);
  rect(g, -w / 2 + 10, -h - 40, 120, h + 40, '#c27a5c');
  el('path', { d: `M${-w / 2},${-h - 40} L${-w / 2 + 70},${-h - 100} L${-w / 2 + 140},${-h - 40}Z`, fill: '#4b4e55' }, g);
  const tx = -w / 2 + 70;
  rect(g, tx - 22, -h - 190, 44, 100, '#f1ede4');
  rect(g, tx - 26, -h - 196, 52, 10, '#e2ddd2');
  el('path', { d: `M${tx - 22},${-h - 196} L${tx},${-h - 320} L${tx + 22},${-h - 196}Z`, fill: '#f6f2ea' }, g);
  rect(g, tx - 8, -h - 170, 16, 40, '#c9c3b6');
  for (let x = -w / 2 + 160; x < w / 2 - 20; x += 50) el('path', { d: `M${x},-30 L${x},-${h - 30} Q${x + 14},-${h - 16} ${x + 28},-${h - 30} L${x + 28},-30Z`, fill: lit ? C.goldLight : '#d9e3e6' }, g);
  el('path', { d: `M${tx - 26},0 L${tx - 26},-70 Q${tx},-96 ${tx + 26},-70 L${tx + 26},0Z`, fill: '#e9e4da' }, g);
  rect(g, tx - 18, -64, 36, 64, '#5a3b24');
  return g;
}

/** Wooden rail fence for the 1830 farm scenes. */
export function fence(parent, fx, { w = 400, ...o }) {
  const g = placed(parent, o, { filter: fx.far });
  for (let x = -w / 2; x <= w / 2; x += 70) rect(g, x - 5, -62, 10, 62, C.woodDark);
  for (const y of [-52, -26]) rect(g, -w / 2 - 10, y, w + 20, 8, C.wood);
  return g;
}
