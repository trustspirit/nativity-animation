// People as shadow puppets: black cut-outs with a few joints, drawn in profile.
// Origin is at the feet; figures face right unless `flip` is set. Only the Child and angels are light.
import { el, r1, r2, tf, op, INK } from '../svg.js';

const LIGHT = '#fff8e0';

/** A positioned, optionally mirrored group. */
function stand(parent, { x = 0, y = 0, scale = 1, flip = false }, attrs = {}) {
  return el('g', { transform: `translate(${r1(x)} ${r1(y)}) scale(${flip ? -scale : scale} ${scale})`, ...attrs }, parent);
}
const ink = (parent, d, extra = {}) => el('path', { d, ...extra }, parent);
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
  } else {
    ink(node, 'M-40,-290 C-70,-250 -90,-170 -100,-90 C-106,-40 -110,-10 -104,0 L124,0 C136,-10 132,-32 112,-46 C84,-66 54,-78 32,-84 C42,-130 46,-200 32,-282Z');
    ink(node, 'M-34,-330 C-56,-300 -84,-250 -100,-180 C-114,-110 -124,-40 -120,0 L-38,0 C-36,-60 -30,-130 -18,-190 C-10,-236 0,-268 12,-290Z');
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
    /** The same, with the arm lifted by `reach` degrees. */
    handAt(reach = 0) {
      const a = reach * Math.PI / 180, x = 100 - 8, y = -208 + 262;
      return [8 + x * Math.cos(a) + y * Math.sin(a), -262 + lift - x * Math.sin(a) + y * Math.cos(a)];
    },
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
// Limbs are two pieces each, hinged at the elbow or knee. All are drawn hanging straight down from their pivot.
const UPPER_ARM = 'M-17,-6 C-23,18 -21,48 -16,74 L15,74 C20,48 21,18 17,-6Z';
// the forearm carries a wide bell sleeve, then the hand with a thumb
const FOREARM = 'M-16,-6 C-20,18 -24,42 -27,60 L-9,56 L-8,64 C-13,73 -11,88 0,90 C7,90 11,85 12,79 L19,77 L14,70 L11,56 L25,52 C23,30 19,10 16,-6Z';
const THIGH = 'M-16,-4 C-17,30 -15,64 -13,98 L13,98 C15,64 16,30 16,-4Z';
const SHIN = 'M-13,-6 C-13,28 -11,58 -9,80 L-13,84 L-13,92 L30,92 C31,83 20,78 10,76 C11,50 13,24 13,-6Z';
const UPPER_LEN = 72, FORE_LEN = 86, THIGH_LEN = 96;

const KINDS = {
  joseph:   { hem: -8,  head: [HEADCLOTH, BEARD], cloak: true },
  shepherd: { hem: -78, head: [HEADCLOTH, BEARD], cloak: true, bag: true },
  prophet:  { hem: -8,  head: [HAIR, BEARD, LONG_BEARD], cloak: true },
  elder:    { hem: -8,  head: [SHAWL, BEARD, LONG_BEARD], cloak: false },
  nephite:  { hem: -100, head: [SHORT_HAIR, BEARD], cloak: true },
  magus:    { hem: -8,  head: [HAIR, BEARD], cloak: true, train: true },
  youth:    { hem: -78, head: [SHORT_HAIR], cloak: false },
};

const CROWNS = [
  // spiked crown
  (g) => ink(g, 'M-24,-470 L-26,-512 L-12,-494 L-2,-520 L8,-494 L22,-518 L30,-492 L42,-508 L38,-468Z'),
  // round turban with a plume
  (g) => { ink(g, 'M-30,-462 C-40,-498 -14,-526 12,-524 C38,-522 52,-498 42,-464Z'); ink(g, 'M10,-520 C8,-548 20,-566 36,-570 C30,-552 28,-536 26,-518Z'); },
  // tall pointed cap
  (g) => ink(g, 'M-28,-464 C-22,-506 -4,-544 10,-560 C22,-540 36,-504 40,-466Z'),
];

/** Draw a man's head (neck, profile, hair or head-cloth) into `parent`. The neck sits at (2, -404). */
export function drawHead(parent, kind, variant = 0) {
  ink(parent, NECK); ink(parent, FACE);
  KINDS[kind].head.forEach((d) => ink(parent, d));
  if (kind === 'magus') CROWNS[variant % CROWNS.length](parent);
  if (kind === 'nephite') { ink(parent, 'M-30,-462 L34,-470 L34,-460 L-30,-452Z'); ink(parent, 'M-30,-458 C-48,-454 -58,-440 -62,-420 C-50,-430 -40,-440 -28,-448Z'); }
  if (kind === 'joseph' || kind === 'shepherd') ink(parent, 'M-40,-380 C-52,-366 -60,-346 -58,-326 C-48,-340 -36,-352 -22,-360Z');   // the tail of the head-cloth
}

/** Soft folds along a hem: relative curve segments that carry the path `width` to the right. */
function scallops(width, count) {
  const step = width / count;
  let d = '';
  for (let i = 0; i < count; i++) d += ` q${r1(step / 2)},${i % 2 ? 7 : 11} ${r1(step)},0`;
  return d;
}

/**
 * A robed man with joints. kind: joseph | shepherd | prophet | elder | nephite | magus | youth.
 * Options: staff, gift (magus carries a casket), variant (0–2, picks the magus' headgear).
 * update({ stride, armRaise, elbow, farArm, kneel, bow, nod }):
 *   stride   walk-cycle phase (any number; one unit = one full stride)
 *   armRaise degrees the near upper arm swings forward and up (0 = hanging); overrides the walking swing
 *   elbow    degrees the near forearm bends further forward
 *   farArm   the same as armRaise, for the arm on the far side
 *   kneel    0 standing → 1 kneeling
 *   bow      degrees the upper body tips forward
 */
export function robed(ctx, parent, opts = {}) {
  const { kind = 'shepherd', staff = false, gift = false, variant = 0 } = opts;
  const spec = KINDS[kind];
  const node = stand(parent, opts, { fill: INK });
  const HIP = -190, SHOULDER = [4, -384], h = spec.hem;

  const leg = () => { const hip = el('g', {}, node); ink(hip, THIGH); const knee = el('g', {}, hip); ink(knee, SHIN); return { hip, knee }; };
  const farLeg = leg(), nearLeg = leg();
  // kneeling: thighs forward to the knee, shins and feet folded back along the ground
  const lap = ink(node, 'M-58,-66 C-84,-58 -104,-40 -110,-22 C-114,-8 -104,2 -90,2 L98,2 C112,0 116,-14 106,-26 C88,-46 60,-58 34,-66Z', { opacity: 0 });

  const body = el('g', {}, node);                       // sinks when kneeling
  const skirt = el('g', {}, body);                      // stays planted while the torso bows
  const upper = el('g', {}, body);                      // tips when bowing
  const arm = (host) => { const shoulder = el('g', {}, host); ink(shoulder, UPPER_ARM); const fore = el('g', {}, shoulder); ink(fore, FOREARM); return { shoulder, fore }; };
  const farArm = arm(upper);
  if (spec.cloak) {
    // the cloak hangs from the shoulders and kicks out behind at the hem
    const back = spec.train ? -150 : -116;
    ink(skirt, `M-72,-262 C-84,-200 -98,-120 ${back},${h + 12} q16,12 34,2 q14,9 30,-2 C-56,-130 -42,-200 -32,-262Z`);
    ink(upper, 'M-10,-414 C-46,-410 -66,-380 -72,-330 C-78,-280 -82,-230 -84,-190 L-34,-190 C-30,-240 -24,-290 -14,-330Z');
  }
  ink(skirt, `M-61,-236 C-62,-170 -66,-100 -72,${h}${scallops(132, 6)} C55,-100 51,-170 49,-236Z`);
  if (h > -40) ink(skirt, `M26,${h + 6} q20,-14 40,-2 l2,8 l-42,2Z`);                      // a sandalled toe under a long hem
  ink(upper, 'M-28,-400 C-54,-362 -60,-290 -61,-210 L-62,-176 L50,-176 C50,-240 46,-292 34,-345 C28,-386 12,-408 -6,-412Z');
  ink(upper, 'M-63,-252 C-30,-240 20,-240 49,-250 L49,-230 C20,-220 -30,-220 -63,-232Z');   // sash
  ink(upper, 'M36,-238 C50,-220 50,-190 44,-166 L32,-172 C38,-196 36,-216 26,-234Z');       // its knotted end
  if (spec.bag) ink(upper, 'M-62,-236 C-84,-232 -92,-206 -84,-186 C-76,-170 -58,-170 -52,-186Z');   // a shepherd's scrip

  const head = el('g', {}, upper);
  drawHead(head, kind, variant);

  let staffNode = null;
  if (staff) {
    staffNode = el('g', {}, upper);
    el('path', { d: 'M118,-528 C116,-360 120,-180 124,0', fill: 'none', stroke: INK, 'stroke-width': 10, 'stroke-linecap': 'round' }, staffNode);
    if (kind === 'shepherd') el('path', { d: 'M118,-526 C114,-566 82,-572 76,-544 C74,-532 82,-524 90,-528', fill: 'none', stroke: INK, 'stroke-width': 9, 'stroke-linecap': 'round' }, staffNode);
  }
  const nearArm = arm(upper);
  if (gift) {
    const box = el('g', { transform: 'translate(4 100)' }, nearArm.fore);
    ink(box, 'M-28,-20 L28,-20 L32,24 L-32,24Z'); ink(box, 'M-30,-20 C-30,-48 30,-48 30,-20Z'); ink(box, 'M-6,-46 h12 v-10 h-12Z');
  }

  const rest = staff ? [30, 42] : (gift ? [38, 54] : [4, 12]);
  const setArm = (a, x, y, raise, bend) => { tf(a.shoulder, `translate(${x} ${y}) rotate(${r1(-raise)})`); tf(a.fore, `translate(0 ${UPPER_LEN}) rotate(${r1(-bend)})`); };
  return {
    node,
    /** Where the near hand is for a given pose, in the figure's own (unflipped, unbowed) coordinates. */
    hand(raise = rest[0], bend = rest[1]) {
      const a = raise * Math.PI / 180, b = (raise + bend) * Math.PI / 180;
      return [SHOULDER[0] + UPPER_LEN * Math.sin(a) + FORE_LEN * Math.sin(b), SHOULDER[1] + UPPER_LEN * Math.cos(a) + FORE_LEN * Math.cos(b)];
    },
    update({ stride = 0, armRaise = null, elbow = null, farArm: farRaise = null, kneel = 0, bow = 0, nod = 0 } = {}) {
      // stride 0 means standing still: legs straight, arms at rest
      const phase = stride * Math.PI * 2, swing = Math.sin(phase), lift = stride === 0 ? 0 : Math.cos(phase), k = Math.max(0, Math.min(1, kneel));
      const bob = -4 * Math.abs(swing) * (1 - k), down = 150 * k, fold = k > 0.5;
      // a leg bends at the knee while it swings forward, and straightens to take the weight
      tf(nearLeg.hip, `translate(7 ${HIP + down}) rotate(${r1(-24 * swing * (1 - k))})`);
      tf(nearLeg.knee, `translate(0 ${THIGH_LEN}) rotate(${r1(34 * Math.max(0, lift) * (1 - k))})`);
      tf(farLeg.hip, `translate(-7 ${HIP + down}) rotate(${r1(24 * swing * (1 - k))})`);
      tf(farLeg.knee, `translate(0 ${THIGH_LEN}) rotate(${r1(34 * Math.max(0, -lift) * (1 - k))})`);
      op(nearLeg.hip, fold ? 0 : 1); op(farLeg.hip, fold ? 0 : 1); op(lap, fold ? 1 : 0);
      tf(body, `translate(0 ${r1(down + bob)})`);
      tf(upper, `rotate(${r1(bow)} 0 -198)`);
      tf(head, `rotate(${r1(nod)} 2 -404)`);
      const walking = armRaise === null && !staff && !gift;
      const near = armRaise ?? (walking ? rest[0] - 18 * swing : rest[0]);
      const nearBend = elbow ?? (armRaise === null ? (walking ? rest[1] + 12 * Math.max(0, -swing) : rest[1]) : 22);
      const far = farRaise ?? (gift ? 30 : 2 + 18 * swing);
      setArm(nearArm, SHOULDER[0], SHOULDER[1], near, nearBend);
      setArm(farArm, SHOULDER[0] - 8, SHOULDER[1] + 4, far, farRaise === null ? (gift ? 60 : 12 + 12 * Math.max(0, swing)) : 22);
      if (staffNode) tf(staffNode, `rotate(${r1(-bow + 3 * swing)} 122 0)`);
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

/**
 * An angel: a robed figure made of light, with no wings. `simple` drops the detail for the far-off host.
 * update({ glow, arm, sway }): glow 0–1, arm raise in degrees, sway a gentle drift of the robe in degrees.
 */
export function angel(ctx, parent, opts = {}) {
  const { simple = false } = opts;
  const node = stand(parent, opts);
  const robe = ctx.gradient('linear', { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, '#fffdf2', 1], [0.6, '#fff3cc', 0.92], [1, '#ffe2a0', 0]]);
  const halo = el('circle', { cy: -300, r: simple ? 240 : 360, fill: ctx.gradient('radial', {}, [[0, '#fffaf0', 0.9], [0.22, '#ffeeb8', 0.5], [0.6, '#ffd98a', 0.14], [1, '#ffd98a', 0]]) }, node);
  const body = el('g', {}, node);
  const farArm = el('g', {}, body);
  el('path', { d: ARM_LIGHT, fill: '#fff3cc' }, farArm);
  // a long robe with a sleeve-wide shoulder line and a hem that trails off into light
  el('path', { d: 'M-34,-336 C-52,-300 -62,-230 -70,-150 C-78,-90 -92,-50 -104,-24 C-62,-2 70,-2 110,-26 C92,-56 78,-96 70,-150 C62,-230 52,-300 34,-336 C16,-346 -16,-346 -34,-336Z', fill: robe }, body);
  if (!simple) el('path', { d: 'M-18,-300 C-26,-220 -34,-140 -52,-50 M8,-300 C8,-210 6,-130 12,-40 M26,-296 C36,-220 46,-140 66,-56', fill: 'none', stroke: '#ffd98a', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.5 }, body);
  el('path', { d: 'M-10,-346 L12,-346 L14,-322 L-12,-322Z', fill: '#fffdf2' }, body);
  el('circle', { cx: 2, cy: -372, r: 27, fill: '#fffdf2' }, body);
  const arm = el('g', {}, body);
  el('path', { d: ARM_LIGHT, fill: '#fffdf2' }, arm);
  return {
    node,
    update({ glow = 1, arm: raise = 70, sway = 0 } = {}) {
      op(node, glow);
      tf(halo, `translate(0 -300) scale(${r2(0.9 + 0.1 * glow)}) translate(0 300)`);
      tf(body, `rotate(${r1(sway)} 0 -340)`);
      tf(arm, `translate(22 -318) rotate(${r1(-raise)})`);
      tf(farArm, `translate(-22 -318) rotate(${r1(raise * 0.35)})`);
    },
  };
}

const ARM_LIGHT = 'M-15,0 C-22,36 -22,80 -14,108 L-8,116 C-12,124 -10,138 0,138 C10,138 12,124 8,116 L14,108 C20,80 20,36 15,0Z';
