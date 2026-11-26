// Animals as shadow puppets. Origin at the ground beneath the body; they face right unless flipped.
import { el, rng, r1, tf, INK } from '../svg.js';
import { drawHead } from './figures.js';

const HOLE = '#ffcf7a';
function stand(parent, { x = 0, y = 0, scale = 1, flip = false }) {
  return el('g', { transform: `translate(${r1(x)} ${r1(y)}) scale(${flip ? -scale : scale} ${scale})`, fill: INK, stroke: INK, 'stroke-width': 0 }, parent);
}
const ink = (parent, d, extra = {}) => el('path', { d, ...extra }, parent);

/**
 * Donkey. update({ stride, ear, headDip }): stride is the walk phase, ear a twitch in degrees,
 * headDip lowers the head and neck in degrees.
 */
export function donkey(ctx, parent, opts = {}) {
  const node = stand(parent, opts);
  const LEG_BACK = 'M-17,-6 L17,4 L9,86 L15,160 L-7,160 L-13,86Z', LEG_FRONT = 'M-17,-4 L17,0 L9,88 L13,162 L-9,162 L-11,88Z';
  const HOOF = 'M-10,158 h26 v12 q0,4 -4,4 h-18 q-4,0 -4,-4Z';
  const leg = (d, px, py) => { const g = el('g', {}, node); ink(g, d); ink(g, HOOF); return { g, px, py }; };
  const farBack = leg(LEG_BACK, -79, -168), farFront = leg(LEG_FRONT, 64, -170);
  el('path', { d: 'M-128,-226 C-150,-206 -152,-160 -144,-128', fill: 'none', 'stroke-width': 9, 'stroke-linecap': 'round' }, node);
  ink(node, 'M-146,-134 C-154,-110 -150,-92 -140,-84 C-134,-102 -134,-120 -138,-134Z');
  ink(node, 'M-132,-204 C-142,-244 -100,-266 -40,-262 C20,-260 70,-268 104,-244 C128,-226 130,-182 112,-160 C82,-138 -60,-134 -110,-150 C-128,-158 -132,-182 -132,-204Z');
  const nearBack = leg(LEG_BACK, -107, -172), nearFront = leg(LEG_FRONT, 95, -174);

  const neck = el('g', {}, node);
  const farEar = el('g', {}, neck);
  ink(farEar, 'M168,-244 C162,-286 170,-318 186,-332 C194,-308 190,-272 182,-244Z');
  ink(neck, 'M66,-258 C100,-280 134,-274 164,-250 L188,-196 C154,-200 124,-180 100,-156Z');
  ink(neck, 'M74,-262 C82,-280 96,-290 112,-288 L120,-270 C106,-276 92,-272 84,-258Z');   // mane tuft
  ink(neck, 'M150,-250 C174,-258 202,-238 222,-200 C234,-178 238,-158 228,-146 C216,-134 198,-142 188,-156 C172,-178 156,-198 144,-218Z');
  el('circle', { cx: 184, cy: -215, r: 4.2, fill: HOLE }, neck);
  const nearEar = el('g', {}, neck);
  ink(nearEar, 'M150,-244 C136,-286 140,-322 156,-340 C170,-316 172,-276 166,-244Z');

  const legs = [[nearBack, 0], [farFront, 0.05], [farBack, 0.5], [nearFront, 0.55]];
  return {
    node,
    update({ stride = 0, ear = 0, headDip = 0 } = {}) {
      for (const [l, phase] of legs) tf(l.g, `translate(${l.px} ${l.py}) rotate(${r1(13 * Math.sin((stride + phase) * Math.PI * 2))})`);
      tf(neck, `rotate(${r1(headDip + 2 * Math.sin(stride * Math.PI * 4))} 90 -230)`);
      tf(nearEar, `rotate(${r1(-ear)} 158 -244)`);
      tf(farEar, `rotate(${r1(ear * 0.6)} 176 -244)`);
    },
  };
}

/** Sheep: a woolly cloud on thin legs. `lying` folds the legs away. update({ headBob, stride }). */
export function sheep(ctx, parent, opts = {}) {
  const { lying = false, seed = 5 } = opts;
  const rand = rng(seed), node = stand(parent, opts);
  const body = el('g', { transform: lying ? 'translate(0 66)' : '' }, node);
  const legs = [];
  if (!lying) for (const [x, phase] of [[-52, 0.5], [-30, 0], [34, 0.55], [56, 0.05]]) {
    const g = el('g', {}, node); el('rect', { x: -6, y: 0, width: 12, height: 74, rx: 4 }, g); legs.push({ g, x, phase });
  }
  node.appendChild(body);
  el('ellipse', { cx: 4, cy: -114, rx: 84, ry: 52 }, body);
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 / 16) * i;
    el('circle', { cx: r1(4 + Math.cos(a) * 72), cy: r1(-114 + Math.sin(a) * 44), r: r1(24 * (0.85 + rand() * 0.35)) }, body);
  }
  if (lying) ink(body, 'M40,-66 C62,-70 84,-66 92,-58 L40,-56Z');
  const head = el('g', {}, body);
  ink(head, 'M92,-166 C108,-170 126,-160 130,-142 C134,-126 126,-112 112,-110 C98,-108 84,-118 80,-134 C78,-148 82,-160 92,-166Z');
  el('ellipse', { cx: 76, cy: -154, rx: 16, ry: 7, transform: 'rotate(-28 76 -154)' }, head);
  for (let i = 0; i < 7; i++) { const a = (Math.PI * 2 / 7) * i; el('circle', { cx: r1(90 + Math.cos(a) * 14), cy: r1(-176 + Math.sin(a) * 8), r: r1(9 * (0.85 + rand() * 0.35)) }, head); }
  el('circle', { cx: 110, cy: -144, r: 3, fill: HOLE }, head);
  return {
    node,
    update({ headBob = 0, stride = 0 } = {}) {
      tf(head, `rotate(${r1(headBob)} 70 -130)`);
      for (const l of legs) tf(l.g, `translate(${l.x} -74) rotate(${r1(14 * Math.sin((stride + l.phase) * Math.PI * 2))})`);
    },
  };
}

// Camel legs. Each is drawn in its standing pose hanging from its pivot (hip or shoulder);
// the lower piece hangs from the hock or knee. The hind thigh already slopes back to the hock,
// so at rest no piece needs rotating and the silhouette is the natural standing camel.
const HIND_UPPER = 'M-44,-14 C-56,28 -48,82 -30,122 L-8,140 L12,124 C18,90 36,50 44,8 C40,-14 -18,-28 -44,-14Z';
const HIND_LOWER = 'M-14,-10 C-17,0 -15,12 -11,22 C-9,60 -8,96 -8,110 L-18,120 C-23,130 27,130 22,120 L10,110 C10,96 11,60 12,22 C15,12 15,0 12,-10Z';
const FORE_UPPER = 'M-27,-12 C-31,30 -21,76 -15,112 L15,112 C20,76 29,30 27,-12Z';
const FORE_LOWER = 'M-15,-8 C-18,0 -17,10 -12,18 C-10,50 -9,84 -9,104 L-19,114 C-24,124 27,124 22,114 L10,104 C10,84 11,50 12,18 C16,10 17,0 15,-8Z';
const HOCK = [-9, 132], KNEE = [0, 112];

/**
 * Dromedary camel in profile: deep chest, belly tucked up to the flank, one hump, a long curved neck.
 * `rider` seats a traveller on the saddle (variant 0–2 picks his headgear). update({ stride }).
 */
export function camel(ctx, parent, opts = {}) {
  const { rider = true, variant = 0 } = opts;
  const node = stand(parent, opts);
  const leg = (upper, lower, px, py, joint) => {
    const top = el('g', {}, node); ink(top, upper);
    const low = el('g', {}, top); ink(low, lower);
    return { top, low, px, py, joint };
  };
  const farHind = leg(HIND_UPPER, HIND_LOWER, -112, -258, HOCK), farFore = leg(FORE_UPPER, FORE_LOWER, 146, -234, KNEE);

  el('path', { d: 'M-176,-264 C-194,-252 -200,-214 -194,-178', fill: 'none', 'stroke-width': 8, 'stroke-linecap': 'round' }, node);
  ink(node, 'M-198,-184 C-206,-160 -200,-142 -190,-134 C-186,-150 -186,-168 -190,-184Z');
  // croup, hump, withers, chest, brisket, belly rising to the flank
  ink(node, 'M-178,-262 C-180,-298 -160,-320 -132,-328 C-112,-334 -98,-348 -84,-374 C-66,-414 -22,-428 6,-402 C24,-384 36,-358 62,-348 C96,-342 126,-336 150,-320 C172,-302 180,-268 174,-236 C170,-206 152,-186 124,-180 C84,-174 30,-176 -20,-184 C-60,-190 -92,-206 -112,-226 C-132,-242 -162,-242 -178,-262Z');

  const nearHind = leg(HIND_UPPER, HIND_LOWER, -140, -262, HOCK), nearFore = leg(FORE_UPPER, FORE_LOWER, 118, -236, KNEE);

  const neck = el('g', {}, node);
  ink(neck, 'M110,-338 C140,-338 158,-352 172,-386 C184,-418 196,-450 222,-472 C232,-480 246,-482 256,-476 L262,-452 C246,-446 236,-430 228,-404 C218,-368 212,-316 196,-276 C188,-256 180,-244 168,-232 L118,-262Z');
  ink(neck, 'M222,-474 C236,-496 262,-500 284,-492 C306,-486 330,-474 344,-462 C352,-454 350,-444 342,-442 C346,-436 342,-428 334,-428 C312,-428 290,-434 274,-442 C258,-448 244,-452 232,-456Z');
  ink(neck, 'M232,-484 C226,-498 228,-510 236,-512 C242,-504 242,-494 240,-485Z');
  el('circle', { cx: 290, cy: -476, r: 3, fill: HOLE }, neck);

  // saddle: a cloth over the hump with a pommel fore and aft, and tassels along its edge
  ink(node, 'M-112,-336 C-76,-366 34,-366 70,-340 L88,-262 L-126,-262Z');
  ink(node, 'M-96,-352 C-104,-376 -100,-398 -88,-408 C-82,-392 -80,-374 -78,-356Z');
  ink(node, 'M44,-358 C48,-382 58,-400 72,-406 C74,-390 70,-372 64,-356Z');
  for (let x = -118; x <= 80; x += 18) ink(node, `M${x - 3.5},-262 l3.5,26 l3.5,-26Z`);

  if (rider) {
    const r = el('g', {}, node);
    ink(r, 'M-52,-400 C-62,-452 -54,-514 -30,-542 L10,-546 C28,-532 36,-506 40,-476 C46,-448 56,-422 70,-400 C76,-382 70,-358 54,-342 L10,-338 C-16,-354 -42,-374 -52,-400Z');
    ink(r, 'M0,-522 C26,-510 52,-486 76,-460 L66,-446 C44,-464 20,-478 -6,-486Z');
    ink(r, 'M66,-456 a9,9 0 1 0 18,0 a9,9 0 1 0 -18,0Z');
    el('path', { d: 'M80,-450 C150,-414 240,-404 334,-436', fill: 'none', 'stroke-width': 2.6 }, r);   // rein
    drawHead(el('g', { transform: 'translate(-11 -340) scale(0.5)' }, r), 'magus', variant);
  }
  const legs = [[nearHind, 0, true], [farFore, 0.05, false], [farHind, 0.5, true], [nearFore, 0.55, false]];
  return {
    node,
    update({ stride = 0 } = {}) {
      for (const [l, offset, hind] of legs) {
        // stride 0 means standing: all four legs straight under the body
        const moving = stride !== 0, phase = (stride + offset) * Math.PI * 2;
        const swing = moving ? Math.sin(phase) : 0, lift = moving ? Math.max(0, Math.cos(phase)) : 0;
        tf(l.top, `translate(${l.px} ${l.py}) rotate(${r1(-(hind ? 11 : 13) * swing)})`);
        tf(l.low, `translate(${l.joint[0]} ${l.joint[1]}) rotate(${r1((hind ? 18 : 22) * lift)})`);
      }
      tf(neck, `rotate(${r1(2 * Math.sin(stride * Math.PI * 4))} 150 -290)`);
    },
  };
}
