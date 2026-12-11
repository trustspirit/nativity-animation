// Cut-paper people. Feet at (0,0), about 240 tall at s = 1, facing right (face = -1 mirrors).
// Everything is an option: outfit, hair, beard, head cloth, pose, mood, props.
// Returns the parts that scenes animate: { g, upper, head, eyes, armF, armB }.
import { el, shade, placed, C } from '../svg.js';

/** Arm angles in degrees [front, back]; 0 hangs straight down, negative swings forward. */
export const POSES = {
  rest: [-4, 6],
  raise: [-140, 150],
  raise1: [-138, 6],
  hold: [-74, -60],
  pray: [0, 0], // arms folded across the chest, drawn separately
  point: [-96, 6],
  open: [-42, 46],
  wave: [-142, 6],
};

const HEAD = 'M0,-236 C24,-236 36,-218 36,-196 C36,-174 22,-160 0,-160 C-22,-160 -34,-176 -34,-198 C-34,-220 -22,-236 0,-236Z';
const robePath = (T, spread) =>
  `M-34,${T} C-44,${T * 0.64} -52,${T * 0.32} -${spread},0 L${spread},0 C52,${T * 0.32} 44,${T * 0.64} 34,${T} C14,${T - 10} -14,${T - 10} -34,${T}Z`;

function arm(parent, x, y, angle, sleeve, skin, { len = 66, prop } = {}) {
  const g = el('g', { transform: `translate(${x},${y}) rotate(${angle})` }, parent);
  el('path', { d: `M-10,-4 C-12,${len * 0.35} -11,${len * 0.7} -9,${len} L9,${len} C11,${len * 0.7} 12,${len * 0.35} 10,-4Z`, fill: sleeve }, g);
  el('path', { d: `M-9.5,${len - 7} L9.5,${len - 7} L9,${len} L-9,${len}Z`, fill: shade(sleeve, -16) }, g);
  if (prop) {
    const p = el('g', { transform: `translate(0,${len + 7}) rotate(${-angle})` }, g);
    PROPS[prop](p);
  }
  el('circle', { cx: 0, cy: len + 7, r: 8.5, fill: skin }, g);
  return g;
}

const PROPS = {
  scroll(p) {
    el('rect', { x: -6, y: -30, width: 12, height: 60, rx: 4, fill: C.cream }, p);
    el('rect', { x: -9, y: -34, width: 18, height: 8, rx: 3, fill: C.woodLight }, p);
    el('rect', { x: -9, y: 26, width: 18, height: 8, rx: 3, fill: C.woodLight }, p);
  },
  gift(p) {
    el('rect', { x: -4, y: -22, width: 34, height: 26, rx: 3, fill: C.gold }, p);
    el('rect', { x: 0, y: -28, width: 26, height: 7, rx: 2, fill: shade(C.gold, -30) }, p);
  },
  jar(p) {
    el('path', { d: 'M-2,-30 L14,-30 L12,-24 C24,-18 26,0 18,8 L-6,8 C-14,0 -12,-18 0,-24Z', fill: C.brick }, p);
  },
  book(p) {
    el('rect', { x: -4, y: -26, width: 30, height: 38, rx: 2, fill: C.brickDark }, p);
    el('rect', { x: 0, y: -22, width: 2, height: 30, fill: C.gold }, p);
  },
  lamb(p) {
    for (const [cx, cy, r] of [[8, -14, 13], [22, -18, 12], [34, -12, 11], [20, -6, 13]]) el('circle', { cx, cy, r, fill: C.white }, p);
    el('ellipse', { cx: 44, cy: -20, rx: 9, ry: 7, fill: '#3b342e' }, p);
  },
};

function face(h, o) {
  const mood = o.mood || 'calm';
  const brow = o.browColor || shade(o.hairColor || C.hair, 10);
  const eyes = el('g', {}, h);
  if (mood === 'joy') {
    for (const x of [2, 20]) el('path', { d: `M${x - 5},-202 Q${x},-209 ${x + 5},-202`, stroke: '#2a1e18', 'stroke-width': 2.8, fill: 'none', 'stroke-linecap': 'round' }, eyes);
  } else if (mood === 'sleep') {
    for (const x of [2, 20]) el('path', { d: `M${x - 5},-205 Q${x},-200 ${x + 5},-205`, stroke: '#2a1e18', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' }, eyes);
  } else {
    const big = mood === 'awe' ? 1.25 : 1;
    for (const x of [2, 20]) el('ellipse', { cx: x, cy: -204, rx: 3.6 * big, ry: 4.6 * big, fill: '#2a1e18' }, eyes);
    if (o.blink !== false) {
      el('animateTransform', { attributeName: 'transform', type: 'scale', values: '1 1;1 1;1 0.1;1 1', keyTimes: '0;0.94;0.97;1', dur: `${4 + (o.blinkOffset || 0)}s`, repeatCount: 'indefinite' }, eyes);
      eyes.style.transformOrigin = '0px -204px';
      eyes.style.transformBox = 'view-box';
    }
  }
  {
    const lift = mood === 'awe' ? -4 : 0, tilt = mood === 'sorrow' ? 5 : 0;
    el('path', { d: `M-4,${-214 + lift} Q2,${-217 + lift - tilt} 8,${-214 + lift - tilt}`, stroke: brow, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }, h);
    el('path', { d: `M14,${-214 + lift - tilt} Q20,${-217 + lift - tilt} 26,${-214 + lift}`, stroke: brow, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }, h);
  }
  el('ellipse', { cx: 33, cy: -195, rx: 6, ry: 8, fill: shade(o.skin, -16) }, h); // nose, turned toward the face
  if (!o.beard) el('ellipse', { cx: 18, cy: -186, rx: 7, ry: 4.5, fill: '#d9775f', opacity: 0.35 }, h);
  const mouthY = o.beard ? -176 : -179;
  if (mood === 'awe') el('ellipse', { cx: 14, cy: mouthY + 2, rx: 4, ry: 5, fill: '#5a2e22' }, h);
  else if (mood === 'joy') el('path', { d: `M5,${mouthY - 1} Q13,${mouthY + 8} 22,${mouthY - 1}Z`, fill: '#7a3a2a' }, h);
  else if (mood === 'sorrow') el('path', { d: `M8,${mouthY + 3} Q14,${mouthY - 2} 20,${mouthY + 3}`, stroke: '#6a3a2a', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, h);
  else if (!o.beard) el('path', { d: `M8,${mouthY} Q14,${mouthY + 4} 20,${mouthY}`, stroke: '#6a3a2a', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, h);
  return eyes;
}

const HAIR_TOP = {
  short: 'M-34,-200 C-36,-230 -16,-242 4,-240 C24,-240 38,-228 36,-210 C24,-222 6,-224 -10,-218 C-20,-214 -26,-206 -34,-200Z',
  part: 'M-34,-196 C-38,-232 -14,-246 8,-242 C28,-240 40,-226 38,-212 C28,-226 10,-230 -6,-226 C-18,-222 -24,-210 -26,-192 C-30,-190 -32,-192 -34,-196Z',
  bald: 'M-34,-190 C-36,-208 -30,-218 -20,-222 C-24,-206 -22,-192 -16,-180 C-24,-178 -30,-182 -34,-190Z',
  long: 'M-34,-200 C-36,-232 -14,-244 6,-242 C28,-240 40,-226 38,-206 C30,-220 16,-226 2,-224 C-14,-222 -26,-212 -34,-200Z',
};

function hairTop(h, style, color) {
  if (style === 'curly') {
    const g = el('g', { fill: color }, h);
    el('path', { d: HAIR_TOP.short, fill: color }, g);
    for (let a = 175; a <= 330; a += 22) {
      const r = (a * Math.PI) / 180;
      el('circle', { cx: Math.cos(r) * 32, cy: -204 + Math.sin(r) * 30, r: 11 }, g);
    }
    return;
  }
  if (style === 'bun') {
    el('circle', { cx: -26, cy: -226, r: 14, fill: color }, h);
    el('path', { d: HAIR_TOP.long, fill: color }, h);
    return;
  }
  el('path', { d: HAIR_TOP[style] || HAIR_TOP.short, fill: color }, h);
}

const BEARDS = {
  full: 'M-30,-192 C-30,-164 -18,-140 2,-136 C22,-140 34,-162 34,-190 C26,-176 16,-172 2,-172 C-12,-172 -24,-178 -30,-192Z',
  long: 'M-30,-192 C-32,-156 -16,-118 4,-112 C22,-120 36,-158 34,-190 C26,-176 16,-172 2,-172 C-12,-172 -24,-178 -30,-192Z',
  short: 'M-24,-188 C-22,-168 -10,-158 4,-156 C20,-158 32,-170 34,-188 C26,-178 16,-174 4,-174 C-8,-174 -16,-178 -24,-188Z',
};

/** Clothing below the neck. T is the shoulder line (-150 standing, -102 kneeling). */
const OUTFITS = {
  robe(g, o, T) {
    el('path', { d: robePath(T, o.kneel ? 74 : 58), fill: o.robe }, g);
    if (o.robe2) el('path', { d: `M-8,${T - 6} L8,${T - 6} C12,${T * 0.66} 16,${T * 0.33} 18,0 L-6,0 C-6,${T * 0.33} -8,${T * 0.66} -8,${T - 6}Z`, fill: o.robe2 }, g);
    if (o.hem) el('path', { d: `M-${o.kneel ? 72 : 57},-8 L${o.kneel ? 72 : 57},-8 L${o.kneel ? 74 : 58},0 L-${o.kneel ? 74 : 58},0Z`, fill: o.hem }, g);
    if (o.sash) {
      const s = T * 0.62;
      el('path', { d: `M-40,${s - 6} C-10,${s} 14,${s} 42,${s - 8} L44,${s + 6} C14,${s + 12} -10,${s + 12} -42,${s + 6}Z`, fill: o.sash }, g);
    }
    if (o.cloak) el('path', { d: `M-36,${T - 2} C-62,${T * 0.73} -64,${T * 0.27} -60,0 L-30,0 C-36,${T * 0.4} -30,${T * 0.73} -18,${T}Z`, fill: o.cloak }, g);
    if (!o.kneel) {
      el('ellipse', { cx: -16, cy: -2, rx: 14, ry: 6, fill: shade(o.skin, -34) }, g);
      el('ellipse', { cx: 18, cy: -2, rx: 14, ry: 6, fill: shade(o.skin, -34) }, g);
    }
  },
  coat1830(g, o) {
    const trouser = o.trouser || '#4a4038';
    el('path', { d: 'M-26,-92 L-4,-92 L-6,-4 L-24,-4Z', fill: trouser }, g);
    el('path', { d: 'M4,-92 L26,-92 L24,-4 L6,-4Z', fill: shade(trouser, -10) }, g);
    el('path', { d: 'M-30,-6 C-30,-12 -4,-12 -2,-6 L-2,2 L-32,2Z', fill: '#1f1a16' }, g);
    el('path', { d: 'M4,-6 C6,-12 32,-12 34,-6 L34,2 L4,2Z', fill: '#1f1a16' }, g);
    el('path', { d: 'M-32,-150 C-38,-120 -40,-92 -40,-62 L-34,-30 L-12,-74 L12,-74 L30,-48 L38,-62 C38,-92 36,-120 32,-150 C12,-158 -12,-158 -32,-150Z', fill: o.coat || C.coat1830 }, g);
    el('path', { d: 'M-10,-156 L12,-156 L6,-104 L-4,-104Z', fill: o.vest || C.cream }, g);
    el('path', { d: 'M-12,-156 C-4,-148 6,-148 14,-156 L10,-144 C4,-140 -4,-140 -8,-144Z', fill: C.white }, g);
    el('path', { d: 'M-10,-156 L-2,-104 L-14,-130Z M12,-156 L6,-104 L18,-130Z', fill: shade(o.coat || C.coat1830, 14) }, g);
  },
  suit(g, o) {
    const cloth = o.coat || C.suit;
    el('path', { d: 'M-26,-80 L-4,-80 L-5,-4 L-24,-4Z', fill: shade(cloth, -6) }, g);
    el('path', { d: 'M4,-80 L26,-80 L24,-4 L5,-4Z', fill: shade(cloth, -14) }, g);
    el('path', { d: 'M-30,-6 C-30,-12 -4,-12 -3,-6 L-3,2 L-32,2Z', fill: '#16130f' }, g);
    el('path', { d: 'M4,-6 C6,-12 32,-12 34,-6 L34,2 L4,2Z', fill: '#16130f' }, g);
    el('path', { d: 'M-32,-150 C-38,-120 -40,-96 -38,-70 L38,-70 C40,-96 38,-120 32,-150 C12,-158 -12,-158 -32,-150Z', fill: cloth }, g);
    el('path', { d: 'M-10,-156 L12,-156 L1,-110Z', fill: C.white }, g);
    if (o.tie !== false) el('path', { d: 'M-2,-152 L4,-152 L6,-124 L1,-116 L-4,-124Z', fill: o.tie || C.brick }, g);
  },
  dress(g, o) {
    el('path', { d: 'M-18,-50 L-8,-50 L-9,-4 L-17,-4Z M8,-50 L18,-50 L17,-4 L9,-4Z', fill: shade(o.skin, -8) }, g);
    el('path', { d: 'M-24,-6 C-24,-11 -6,-11 -4,-6 L-4,2 L-26,2Z M6,-6 C8,-11 26,-11 26,-6 L26,2 L6,2Z', fill: '#3a2a22' }, g);
    el('path', { d: 'M-28,-150 C-36,-114 -46,-80 -52,-44 L52,-44 C46,-80 36,-114 28,-150 C10,-158 -10,-158 -28,-150Z', fill: o.robe }, g);
    if (o.robe2) el('path', { d: 'M-34,-108 C-10,-102 14,-102 36,-108 L38,-96 C14,-90 -10,-90 -36,-96Z', fill: o.robe2 }, g);
  },
};

/** Draw one person. See the file header for the coordinate system. */
export function figure(parent, fx, o) {
  o = { outfit: 'robe', skin: C.skin1, robe: C.robeBrown, pose: 'rest', ...o };
  if (o.glow) el('ellipse', { cx: o.x, cy: o.y - 130 * (o.s || 1), rx: 130 * (o.s || 1), ry: 210 * (o.s || 1), fill: fx.whiteGlow }, parent);
  const g = placed(parent, o, { filter: fx.lift });
  const T = o.kneel ? -102 : -150;
  const dy = T + 150;
  const [aF, aB] = POSES[o.pose] || POSES.rest;
  const sleeve = o.sleeve || (o.outfit === 'robe' || o.outfit === 'dress' ? shade(o.robe, -8) : o.coat || (o.outfit === 'suit' ? C.suit : C.coat1830));
  const hairColor = o.hairColor || C.hair;
  const k = o.headScale || 1;
  const headT = `translate(0,-160) scale(${k}) translate(0,160)`;

  // behind the body
  const back = el('g', { transform: `translate(0,${dy})` }, g);
  if (o.hair === 'long' || o.hair === 'bun') {
    el('path', { d: 'M-28,-228 C-46,-204 -48,-150 -40,-118 C-28,-110 -10,-112 -2,-122 C-8,-140 -8,-160 -4,-176Z', fill: hairColor, transform: headT }, back);
  }
  if (o.cloth) el('path', { d: 'M-42,-196 C-44,-170 -46,-150 -48,-130 L-18,-136 C-26,-150 -30,-168 -30,-182Z', fill: shade(o.cloth, -18), transform: headT }, back);
  const armB = o.pose === 'pray' ? null : arm(back, -22, -144, aB, shade(sleeve, -16), shade(o.skin, -10), { len: o.armLen || 66 });

  if (o.staff) el('path', { d: 'M48,4 L48,-262 Q48,-298 78,-288', stroke: C.woodDark, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }, g);
  OUTFITS[o.outfit](g, o, T);

  // above the body
  const upper = el('g', { transform: `translate(0,${dy})` }, g);
  el('rect', { x: -9, y: -170, width: 18, height: 22, fill: shade(o.skin, -16) }, upper);
  const head = el('g', { transform: headT }, upper);
  el('path', { d: HEAD, fill: o.skin }, head);
  if (!o.cloth && o.hair !== 'long' && o.hair !== 'bun') el('ellipse', { cx: -8, cy: -194, rx: 6, ry: 8.5, fill: shade(o.skin, -14) }, head);
  if (o.beard) el('path', { d: BEARDS[o.beardStyle || 'full'], fill: o.beard }, head);
  if (o.beard) el('path', { d: 'M2,-181 C8,-186 20,-186 28,-181 C20,-176 8,-176 2,-181Z', fill: shade(o.beard, -12) }, head);
  const eyes = face(head, { ...o, hairColor });
  if (o.cloth) {
    el('path', { d: 'M-42,-196 C-46,-236 -16,-252 6,-250 C30,-248 44,-232 42,-212 C30,-226 8,-230 -12,-224 C-24,-218 -30,-200 -30,-180 C-30,-160 -36,-150 -44,-146 C-50,-160 -46,-180 -42,-196Z', fill: o.cloth }, head);
    if (o.band) el('path', { d: 'M-34,-226 C-10,-238 20,-238 40,-222 L40,-214 C20,-230 -10,-230 -36,-218Z', fill: o.band }, head);
  } else if (o.hair) hairTop(head, o.hair, hairColor);
  if (o.crown) el('path', { d: 'M-26,-232 L-22,-256 L-10,-240 L2,-262 L14,-240 L26,-256 L30,-230Z', fill: C.gold }, head);
  if (o.turban) {
    el('path', { d: 'M-38,-206 C-44,-244 -10,-262 14,-258 C40,-254 48,-230 40,-206 C24,-220 -20,-222 -38,-206Z', fill: o.turban }, head);
    el('path', { d: 'M-34,-226 C-8,-246 24,-244 42,-222', stroke: shade(o.turban, -24), 'stroke-width': 4, fill: 'none' }, head);
    el('circle', { cx: 8, cy: -246, r: 6, fill: C.gold }, head);
  }

  if (o.baby) {
    el('ellipse', { cx: 36, cy: -112, rx: 34, ry: 15, fill: C.white, transform: 'rotate(-12 36 -112)' }, upper);
    el('circle', { cx: 62, cy: -124, r: 11, fill: C.skin1 }, upper);
  }
  let armF = null;
  if (o.pose === 'pray') {
    // folded arms: two forearms crossing the chest, hands tucked at the elbows
    const y = o.outfit === 'robe' ? -112 : -114;
    el('path', { d: `M-30,${y - 12} C-10,${y - 18} 22,${y - 18} 40,${y - 10} L40,${y + 8} C20,${y + 2} -10,${y + 2} -30,${y + 8}Z`, fill: shade(sleeve, -10) }, upper);
    el('path', { d: `M-34,${y - 2} C-12,${y - 8} 20,${y - 8} 38,${y} L38,${y + 18} C18,${y + 12} -12,${y + 12} -34,${y + 18}Z`, fill: sleeve }, upper);
    el('circle', { cx: 40, cy: y - 1, r: 8, fill: o.skin }, upper);
    el('circle', { cx: -34, cy: y + 8, r: 8, fill: shade(o.skin, -10) }, upper);
  } else armF = arm(upper, 22, -144, aF, sleeve, o.skin, { len: o.armLen || 66, prop: o.prop });
  // where scenes hang a name tag (above the head) and voice marks (in front of the mouth), in parent space
  const s1 = o.s || 1, face1 = o.face || 1;
  const top = o.y + s1 * (dy - 160 - (o.turban || o.crown ? 104 : 92) * k);
  const mouth = [o.x + face1 * s1 * 50 * k, o.y + s1 * (dy - 160 - 20 * k)];
  return { g, upper, head, eyes, armF, armB, top, mouth, x: o.x, s: s1, face: face1 };
}

/** A small child: a figure with a bigger head on a shorter body. */
export const child = (parent, fx, o) => figure(parent, fx, { headScale: 1.22, ...o, s: (o.s || 1) * 0.6 });

/** Babe in a manger (the manger is drawn by props). */
export function baby(parent, fx, { x, y, s = 1 }) {
  const g = placed(parent, { x, y, s }, { filter: fx.lift });
  el('ellipse', { cx: 0, cy: 0, rx: 40, ry: 15, fill: C.white }, g);
  el('path', { d: 'M-30,-4 C-10,4 14,4 30,-4', stroke: C.cream, 'stroke-width': 3, fill: 'none' }, g);
  el('circle', { cx: 34, cy: -6, r: 14, fill: C.skin1 }, g);
  el('path', { d: 'M30,-6 Q34,-3 38,-6', stroke: '#2a1e18', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' }, g);
  return g;
}

/** Shoulder joints in figure space; arm groups rotate about these. */
export const SHOULDER = { front: [22, -144], back: [-22, -144] };

/** Point a figure's arms (degrees, as in POSES). Either may be null to leave it alone. */
export function setArms(fig, front, back) {
  if (fig.armF && front != null) fig.armF.setAttribute('transform', `translate(${SHOULDER.front}) rotate(${Math.round(front * 10) / 10})`);
  if (fig.armB && back != null) fig.armB.setAttribute('transform', `translate(${SHOULDER.back}) rotate(${Math.round(back * 10) / 10})`);
}
