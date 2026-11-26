// People as shadow puppets: black cut-outs with a few joints, drawn in profile.
// Origin is at the feet; figures face right unless `flip` is set. Only the Child and angels are light.
import { el, r1, r2, tf, op, INK } from '../svg.js';

const HOLE = '#ffcf7a';   // light showing through cut-out ornaments
const LIGHT = '#fff8e0';

/** A positioned, optionally mirrored group. */
function stand(parent, { x = 0, y = 0, scale = 1, flip = false }, attrs = {}) {
  return el('g', { transform: `translate(${r1(x)} ${r1(y)}) scale(${flip ? -scale : scale} ${scale})`, ...attrs }, parent);
}
const ink = (parent, d, extra = {}) => el('path', { d, ...extra }, parent);
/** A row of small holes along a hem, the classic shadow-puppet ornament. */
function hemHoles(parent, x0, x1, y, step = 12, r = 3.2) {
  for (let x = x0; x <= x1; x += step) el('circle', { cx: x, cy: y, r, fill: HOLE }, parent);
}

// ---------------------------------------------------------------- Mary

const MARY_HEAD = [
  'M0,-326 L26,-318 L30,-286 L-2,-288Z',
  'M12,-388 C32,-390 46,-378 49,-362 L50,-354 L58,-340 C59,-337 56,-335 51,-335 C52,-331 51,-328 49,-326 C51,-322 49,-318 46,-316 C44,-310 36,-308 28,-309 C18,-310 8,-316 2,-324 L0,-380Z',
  'M14,-404 C-22,-410 -58,-384 -62,-344 C-64,-316 -52,-296 -36,-286 L16,-286 C8,-300 4,-318 8,-340 C12,-362 22,-378 40,-386 C34,-396 26,-402 14,-404Z',
];

/**
 * Mary, veiled. pose 'kneel' (beside the manger, or seated on the donkey) or 'stand'.
 * update({ nod, reach }): nod tips the head forward in degrees, reach lifts the arm.
 */
export function mary(ctx, parent, opts = {}) {
  const { pose = 'kneel' } = opts;
  const node = stand(parent, opts, { fill: INK });
  const lift = pose === 'stand' ? -48 : 0;
  if (pose === 'stand') {
    ink(node, 'M-34,-338 C-60,-300 -72,-190 -80,-70 L-86,0 L74,0 C68,-120 58,-250 36,-330Z');
    ink(node, 'M-36,-378 C-62,-340 -88,-250 -100,-150 C-108,-80 -112,-30 -110,0 L-58,0 C-56,-90 -42,-210 -16,-300Z');
    hemHoles(node, -100, -64, -16);
  } else {
    ink(node, 'M-40,-290 C-70,-250 -90,-170 -100,-90 C-106,-40 -110,-10 -104,0 L124,0 C136,-10 132,-32 112,-46 C84,-66 54,-78 32,-84 C42,-130 46,-200 32,-282Z');
    ink(node, 'M-34,-330 C-56,-300 -84,-250 -100,-180 C-114,-110 -124,-40 -120,0 L-38,0 C-36,-60 -30,-130 -18,-190 C-10,-236 0,-268 12,-290Z');
    hemHoles(node, -104, -56, -16);
  }
  const upper = el('g', { transform: `translate(0 ${lift})` }, node);
  const head = el('g', {}, upper);
  MARY_HEAD.forEach((d) => ink(head, d));
  ink(upper, 'M-40,-294 C-20,-306 14,-306 34,-290 C40,-270 36,-250 30,-236 C6,-244 -24,-246 -52,-236 C-50,-258 -46,-278 -40,-294Z');
  const arm = el('g', {}, upper);
  ink(arm, 'M10,-270 C38,-266 66,-246 96,-220 L84,-196 C58,-212 28,-222 2,-218Z');
  ink(arm, 'M86,-222 C98,-226 112,-220 116,-210 C118,-202 110,-196 100,-196 C92,-196 86,-200 82,-206Z');
  return {
    node,
    /** Where the hands are, in the figure's own coordinates (for placing the Child). */
    hands: [100, -208 + lift],
    update({ nod = 0, reach = 0 } = {}) {
      tf(head, `rotate(${r1(nod)} 6 -300)`);
      tf(arm, `rotate(${r1(-reach)} 8 -262)`);
    },
  };
}

// ---------------------------------------------------------------- robed men

const FACE = 'M4,-482 C24,-482 38,-470 40,-454 L41,-446 L49,-432 C50,-429 47,-427 42,-427 C43,-422 42,-418 40,-414 C40,-404 28,-396 14,-396 C-2,-396 -12,-406 -14,-424 L-14,-472 C-10,-479 -4,-482 4,-482Z';
const NECK = 'M-12,-426 L16,-420 L20,-392 L-16,-392Z';
const BEARD = 'M42,-426 C48,-404 36,-384 14,-380 C-8,-380 -20,-396 -20,-422 L-18,-448 C-10,-436 6,-428 20,-430 C26,-424 34,-422 42,-426Z';
const LONG_BEARD = 'M42,-426 C54,-392 46,-350 26,-322 C8,-346 -10,-380 -18,-424Z';
const HEADCLOTH = 'M8,-490 C-18,-494 -38,-476 -38,-450 C-38,-422 -34,-400 -44,-366 L-6,-378 C-12,-402 -14,-430 -10,-448 C-4,-464 8,-470 34,-468 C30,-480 20,-488 8,-490Z';
const HAIR = 'M6,-486 C-20,-490 -36,-470 -34,-440 C-34,-420 -38,-398 -44,-380 L-10,-390 C-14,-420 -12,-450 -6,-466 C4,-472 18,-474 30,-472 C24,-481 16,-485 6,-486Z';
const SHORT_HAIR = 'M6,-487 C-16,-490 -31,-473 -29,-448 L-27,-430 L-12,-436 C-13,-452 -8,-464 2,-469 C12,-473 24,-473 32,-471 C26,-481 17,-486 6,-487Z';
const SHAWL = 'M8,-496 C-26,-500 -48,-476 -48,-444 C-48,-400 -60,-356 -70,-306 L-18,-322 C-10,-376 -14,-430 -10,-450 C-4,-466 10,-472 38,-470 C33,-485 22,-494 8,-496Z';
const ARM = 'M-16,0 C-22,40 -22,84 -15,112 L-9,121 C-13,131 -11,148 0,150 C11,148 13,131 9,121 L15,112 C19,84 18,40 16,0Z';
const LEG = 'M-14,0 C-14,60 -11,120 -9,176 L-15,190 L24,190 C26,181 17,176 9,174 C10,120 13,60 14,0Z';

const KINDS = {
  joseph:   { hem: -8,  head: [HEADCLOTH, BEARD], cloak: true },
  shepherd: { hem: -74, head: [HEADCLOTH, BEARD], cloak: true },
  prophet:  { hem: -8,  head: [HAIR, BEARD, LONG_BEARD], cloak: true },
  elder:    { hem: -8,  head: [SHAWL, BEARD, LONG_BEARD], cloak: false },
  nephite:  { hem: -96, head: [SHORT_HAIR, BEARD], cloak: true },
  magus:    { hem: -8,  head: [HAIR, BEARD], cloak: true, rich: true },
  youth:    { hem: -74, head: [SHORT_HAIR], cloak: false },
};

const CROWNS = [
  // spiked crown
  (g) => { ink(g, 'M-24,-470 L-26,-512 L-12,-494 L-2,-520 L8,-494 L22,-518 L30,-492 L42,-508 L38,-468Z'); [[-8, -482], [8, -484], [24, -482]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 2.6, fill: HOLE }, g)); },
  // round turban with a plume
  (g) => { ink(g, 'M-30,-462 C-40,-498 -14,-526 12,-524 C38,-522 52,-498 42,-464Z'); ink(g, 'M10,-520 C8,-548 20,-566 36,-570 C30,-552 28,-536 26,-518Z'); el('circle', { cx: 12, cy: -492, r: 4.5, fill: HOLE }, g); },
  // tall pointed cap
  (g) => { ink(g, 'M-28,-464 C-22,-506 -4,-544 10,-560 C22,-540 36,-504 40,-466Z'); [[2, -480], [10, -500], [10, -522]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 2.6, fill: HOLE }, g)); },
];

/**
 * A robed man with joints. kind: joseph | shepherd | prophet | elder | nephite | magus | youth.
 * Options: staff, gift (magus carries a casket), variant (0–2, picks the magus' headgear), feather (nephite).
 * update({ stride, armRaise, farArm, kneel, bow, nod }):
 *   stride  walk-cycle phase (any number; one unit = one full stride)
 *   armRaise degrees the near arm swings forward and up (0 = hanging); overrides the walking swing
 *   kneel   0 standing → 1 kneeling
 *   bow     degrees the upper body tips forward
 */
export function robed(ctx, parent, opts = {}) {
  const { kind = 'shepherd', staff = false, gift = false, variant = 0 } = opts;
  const spec = KINDS[kind];
  const node = stand(parent, opts, { fill: INK });
  const HIP = -198, SHOULDER = [4, -384];

  const legs = el('g', {}, node);
  const farLeg = el('g', {}, legs), nearLeg = el('g', {}, legs);
  ink(farLeg, LEG); ink(nearLeg, LEG);
  const lap = ink(node, 'M-66,2 L104,2 C110,-12 100,-34 78,-46 L24,-64 L-54,-64Z', { opacity: 0 });

  const body = el('g', {}, node);                       // sinks when kneeling
  const skirt = el('g', {}, body);                      // stays planted while the torso bows
  const upper = el('g', {}, body);                      // tips when bowing
  const farArm = el('g', {}, upper); ink(farArm, ARM);
  if (spec.cloak) {
    ink(skirt, `M-72,-262 C-82,-200 -88,-130 -90,${spec.hem + 26} L-40,${spec.hem + 26} C-40,-130 -38,-200 -32,-262Z`);
    ink(upper, 'M-10,-414 C-44,-410 -62,-380 -68,-330 C-74,-280 -78,-230 -80,-190 L-34,-190 C-30,-240 -24,-290 -14,-330Z');
  }
  ink(skirt, `M-61,-236 C-62,-170 -64,-100 -66,${spec.hem} L54,${spec.hem} C52,-100 50,-170 49,-236Z`);
  ink(upper, 'M-28,-400 C-52,-360 -58,-290 -60,-210 L-61,-176 L50,-176 C49,-240 44,-292 32,-345 C26,-385 12,-408 -6,-412Z');
  if (spec.rich) { hemHoles(skirt, -54, 44, spec.hem - 14, 14, 3.4); hemHoles(skirt, -47, 37, spec.hem - 30, 14, 2); }
  else if (kind === 'joseph') hemHoles(skirt, -52, 40, spec.hem - 12, 13);
  ink(upper, 'M-62,-252 C-30,-240 20,-240 48,-250 L48,-232 C20,-222 -30,-222 -62,-234Z');   // sash

  const head = el('g', {}, upper);
  ink(head, NECK); ink(head, FACE);
  spec.head.forEach((d) => ink(head, d));
  if (kind === 'magus') CROWNS[variant % CROWNS.length](head);
  if (kind === 'nephite') { ink(head, 'M-30,-462 L34,-470 L34,-460 L-30,-452Z'); ink(head, 'M-30,-458 C-48,-454 -58,-440 -62,-420 C-50,-430 -40,-440 -28,-448Z'); }

  let staffNode = null;
  if (staff) {
    staffNode = el('g', {}, upper);
    el('path', { d: 'M96,-524 C94,-360 98,-180 102,0', fill: 'none', stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' }, staffNode);
    if (kind === 'shepherd') el('path', { d: 'M96,-522 C92,-560 62,-566 56,-540 C54,-528 62,-520 70,-524', fill: 'none', stroke: INK, 'stroke-width': 9, 'stroke-linecap': 'round' }, staffNode);
  }
  const nearArm = el('g', {}, upper); ink(nearArm, ARM);
  if (gift) {
    const box = el('g', { transform: 'translate(8 150)' }, nearArm);
    ink(box, 'M-26,-22 L26,-22 L30,22 L-30,22Z'); ink(box, 'M-28,-22 C-28,-48 28,-48 28,-22Z');
    el('circle', { cx: 0, cy: -2, r: 5, fill: HOLE }, box); [[-16, 10], [0, 12], [16, 10]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 2.4, fill: HOLE }, box));
  }

  const restArm = staff ? 36 : (gift ? 62 : 6);
  return {
    node,
    update({ stride = 0, armRaise = null, farArm: farRaise = null, kneel = 0, bow = 0, nod = 0 } = {}) {
      const swing = Math.sin(stride * Math.PI * 2), k = Math.max(0, Math.min(1, kneel));
      const bob = -4 * Math.abs(swing) * (1 - k);
      tf(nearLeg, `translate(7 ${HIP + 150 * k}) rotate(${r1(22 * swing * (1 - k))}) scale(1 ${r2(1 - 0.8 * k)})`);
      tf(farLeg, `translate(-7 ${HIP + 150 * k}) rotate(${r1(-22 * swing * (1 - k))}) scale(1 ${r2(1 - 0.8 * k)})`);
      op(lap, k > 0.5 ? 1 : 0);
      tf(body, `translate(0 ${r1(150 * k + bob)})`);
      tf(upper, `rotate(${r1(bow)} 0 ${HIP})`);
      tf(head, `rotate(${r1(nod)} 2 -404)`);
      const near = armRaise ?? (staff || gift ? restArm : restArm - 16 * swing);
      const far = farRaise ?? (gift ? 54 : -8 + 16 * swing);
      tf(nearArm, `translate(${SHOULDER[0]} ${SHOULDER[1]}) rotate(${r1(-near)})`);
      tf(farArm, `translate(${SHOULDER[0] - 8} ${SHOULDER[1] + 4}) rotate(${r1(-far)})`);
      if (staffNode) tf(staffNode, `rotate(${r1(-bow + 3 * swing)} 100 0)`);
    },
  };
}

/** Joseph is a robed man with a head-cloth and a staff. */
export const joseph = (ctx, parent, opts = {}) => robed(ctx, parent, { kind: 'joseph', staff: true, ...opts });

// ---------------------------------------------------------------- the Child and angels (light, not shadow)

/** The swaddled Child. Origin is the middle of the bundle; the head lies to the right. */
export function child(ctx, parent, opts = {}) {
  const node = stand(parent, opts);
  const glow = el('circle', { r: 120, fill: ctx.gradient('radial', {}, [[0, '#fffaf0', 0.95], [0.3, '#ffe9a8', 0.5], [1, '#ffe9a8', 0]]) }, node);
  const wrap = el('g', { fill: LIGHT }, node);
  ink(wrap, 'M-74,12 C-72,-14 -24,-24 20,-20 C44,-18 58,-8 60,6 C44,18 -36,24 -74,12Z');
  ink(wrap, 'M44,-24 C62,-36 88,-28 92,-8 C94,6 84,16 70,16 C54,16 42,6 40,-8Z');
  el('circle', { cx: 71, cy: -5, r: 14, fill: '#ffe6c2' }, wrap);
  el('path', { d: 'M-52,-14 C-40,-2 -40,10 -50,18 M-20,-21 C-6,-8 -6,8 -18,20 M14,-20 C28,-8 28,6 16,18', fill: 'none', stroke: '#e2cf9c', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, wrap);
  return {
    node,
    update({ breath = 0, glow: g = 1 } = {}) {
      tf(wrap, `scale(1 ${r2(1 + 0.03 * breath)})`);
      op(glow, 0.85 * g); tf(glow, `scale(${r2(g * (1 + 0.05 * breath))})`);
    },
  };
}

const WING = 'M-10,-318 C-60,-400 -150,-452 -250,-430 C-262,-400 -250,-380 -236,-372 C-246,-350 -232,-330 -214,-326 C-222,-300 -206,-284 -186,-284 C-190,-258 -172,-244 -152,-248 C-152,-222 -132,-212 -112,-220 C-108,-198 -86,-192 -68,-204 C-58,-190 -36,-196 -24,-214Z';
const WING_RIBS = 'M-30,-312 C-90,-372 -160,-412 -232,-408 M-34,-290 C-90,-330 -150,-356 -206,-350 M-36,-266 C-80,-292 -130,-306 -176,-304 M-36,-242 C-66,-256 -100,-264 -134,-262';

/**
 * An angel made of light. `simple` drops the detail for the far-off heavenly host.
 * update({ glow, wing, arm }): glow 0–1, wing flap in degrees, arm raise in degrees.
 */
export function angel(ctx, parent, opts = {}) {
  const { simple = false } = opts;
  const node = stand(parent, opts);
  const robe = ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, '#fffdf2', 1], [0.55, '#fff3cc', 0.9], [1, '#ffe2a0', 0]]);
  const feather = ctx.gradient('linear', { x1: 1, y1: 0, x2: 0, y2: 0.4 }, [[0, '#fffdf2', 0.98], [1, '#ffe2a0', 0.35]]);
  const halo = simple ? null : el('circle', { cy: -300, r: 330, fill: ctx.gradient('radial', {}, [[0, '#fffaf0', 0.9], [0.25, '#ffeeb8', 0.5], [0.6, '#ffd98a', 0.14], [1, '#ffd98a', 0]]) }, node);
  const farWing = el('g', {}, node), nearWing = el('g', {}, node);
  el('path', { d: WING, fill: feather, transform: 'scale(-1 1)' }, farWing);
  el('path', { d: WING, fill: feather }, nearWing);
  if (!simple) for (const g of [nearWing, farWing]) el('path', { d: WING_RIBS, fill: 'none', stroke: '#ffcf7a', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.55, transform: g === farWing ? 'scale(-1 1)' : null }, g);
  el('path', { d: 'M-30,-330 C-54,-280 -70,-170 -92,-36 C-60,-6 62,-6 98,-36 C70,-170 50,-280 30,-330Z', fill: robe }, node);
  el('circle', { cx: 4, cy: -366, r: 27, fill: '#fffdf2' }, node);
  const arm = el('g', {}, node);
  el('path', { d: 'M-12,0 C-14,40 -11,84 -8,112 C-12,120 -10,134 0,134 C10,134 12,120 8,112 C12,84 14,40 13,0Z', fill: '#fffdf2' }, arm);
  return {
    node,
    update({ glow = 1, wing = 0, arm: raise = 70 } = {}) {
      op(node, glow);
      if (halo) tf(halo, `translate(0 -300) scale(${r2(0.9 + 0.1 * glow)}) translate(0 300)`);
      tf(nearWing, `rotate(${r1(wing)} -10 -318)`);
      tf(farWing, `rotate(${r1(-wing)} 10 -318)`);
      tf(arm, `translate(14 -312) rotate(${r1(-raise)})`);
    },
  };
}
