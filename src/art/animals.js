// Animals as shadow puppets. Origin at the ground beneath the body; they face right unless flipped.
import { el, rng, r1, tf, INK } from '../svg.js';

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

/**
 * Camel with a fringed saddle-cloth; `rider` seats a crowned traveller on the hump (variant 0–2).
 * update({ stride }).
 */
export function camel(ctx, parent, opts = {}) {
  const { rider = true, variant = 0 } = opts;
  const node = stand(parent, opts);
  const LEG = 'M-14,0 L14,0 L8,104 L11,198 L20,210 L-13,210 L-9,198 L-8,104Z';
  const leg = (px) => { const g = el('g', {}, node); ink(g, LEG); return { g, px }; };
  const farBack = leg(-88), farFront = leg(84);
  el('path', { d: 'M-150,-256 C-172,-240 -176,-200 -170,-160', fill: 'none', 'stroke-width': 7, 'stroke-linecap': 'round' }, node);
  ink(node, 'M-172,-166 C-178,-146 -174,-132 -166,-126 C-162,-140 -162,-154 -166,-166Z');
  ink(node, 'M-152,-252 C-152,-302 -112,-332 -62,-332 C-42,-392 22,-402 52,-342 C102,-338 142,-312 152,-272 C158,-232 132,-202 92,-198 C42,-192 -60,-192 -112,-202 C-142,-210 -152,-228 -152,-252Z');
  const nearBack = leg(-114), nearFront = leg(110);
  const neck = el('g', {}, node);
  ink(neck, 'M106,-306 C150,-304 170,-334 176,-374 C180,-404 190,-434 216,-446 L230,-420 C212,-412 208,-392 206,-368 C202,-322 182,-272 138,-246Z');
  ink(neck, 'M206,-450 C226,-466 258,-462 280,-446 C292,-438 294,-424 284,-418 C266,-410 242,-412 224,-416 C210,-420 202,-436 206,-450Z');
  ink(neck, 'M208,-454 L204,-476 L220,-460Z');
  el('circle', { cx: 244, cy: -442, r: 3, fill: HOLE }, neck);
  ink(neck, 'M222,-418 C230,-390 222,-366 210,-350', { fill: 'none', 'stroke-width': 3 });   // rein
  // saddle-cloth with a fringe of light
  ink(node, 'M-96,-326 C-64,-352 44,-352 74,-326 L86,-246 L-108,-246Z');
  const cloth = el('g', {}, node);
  for (let x = -98; x <= 78; x += 16) { el('circle', { cx: x, cy: -258, r: 3.4, fill: HOLE }, cloth); ink(cloth, `M${x - 3},-246 l3,22 l3,-22Z`); }
  if (rider) {
    const r = el('g', { transform: 'translate(-12 -340)' }, node);
    ink(r, 'M-40,4 C-48,-60 -34,-118 -8,-136 C18,-130 34,-92 40,-36 L46,4Z');
    ink(r, 'M-4,-176 C12,-178 24,-168 26,-156 L32,-146 L26,-144 C28,-134 20,-124 8,-124 C-4,-124 -12,-132 -12,-146 L-12,-168Z');
    ink(r, 'M26,-144 C30,-128 22,-114 8,-112 C-2,-114 -8,-124 -8,-134Z');
    ink(r, 'M10,-110 C30,-104 54,-92 70,-74 L60,-58 C44,-72 26,-80 6,-82Z');
    [(g) => ink(g, 'M-16,-164 L-18,-196 L-8,-184 L0,-202 L8,-184 L18,-198 L24,-164Z'),
     (g) => { ink(g, 'M-20,-160 C-28,-188 -8,-208 10,-206 C28,-204 38,-186 30,-162Z'); ink(g, 'M8,-204 C6,-224 14,-236 26,-240 C22,-226 20,-216 20,-202Z'); },
     (g) => ink(g, 'M-18,-162 C-14,-192 -2,-218 8,-230 C16,-216 26,-190 28,-164Z')][variant % 3](r);
  }
  const legs = [[nearBack, 0], [farFront, 0.05], [farBack, 0.5], [nearFront, 0.55]];
  return {
    node,
    update({ stride = 0 } = {}) {
      const bob = Math.sin(stride * Math.PI * 4);
      for (const [l, phase] of legs) tf(l.g, `translate(${l.px} -212) rotate(${r1(15 * Math.sin((stride + phase) * Math.PI * 2))})`);
      tf(neck, `rotate(${r1(2.5 * bob)} 120 -280)`);
    },
  };
}
