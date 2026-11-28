// Scene 5 — the same night across the sea. The unbelievers set a day; Nephi prays all day; the voice
// of the Lord comes to him (heard, not seen: a light from above). The sun goes down and it does not
// grow dark; the new star appears. The wise men in the east see the same star.
import { tf, r1 } from '../svg.js';
import { cueTimes, shoot, camAt, poseAt, actors, pop, show } from './common.js';
import { makeLayers, zarahemla, signNight, magiDesert } from './sets.js';
import { seg, smooth, lerp } from '../easing.js';

const DEPTH = { sky: 0.05, far: 0.35, mid: 0.7, near: 1 };

export function build(root, fx) {
  const cue = cueTimes(5);
  const ZL = makeLayers(root), z = zarahemla(ZL, fx);
  const SL = makeLayers(root), sign = signNight(SL, fx);
  const ML = makeLayers(root), magi = magiDesert(ML, fx);
  const tags = { z: actors(fx, z.cast), up: actors(fx, z.castUp), sign: actors(fx, sign.cast), magi: actors(fx, magi.cast) };

  const toSign = cue[9].start - 1.2, toMagi = cue[12].start - 1.0;
  const cut = (t, at) => smooth(seg(t, at - 0.6, at + 0.9));
  const rise = cue[5].start + 0.3;   // "lift up your head and be of good cheer"

  const camZ = [[0, { x: 200, y: 0, zoom: 1.04 }], [cue[2].start, { x: 260, y: 20, zoom: 1.1 }], [cue[3].start, { x: -60, y: 90, zoom: 1.16 }], [cue[5].start, { x: -60, y: 50, zoom: 1.12 }], [toSign, { x: -60, y: -40, zoom: 1.12 }]];
  const camS = [[toSign, { x: -300, y: -40, zoom: 1.15 }], [cue[10].end, { x: 0, y: 0, zoom: 1.04 }], [cue[11].start + 1, { x: 200, y: -30, zoom: 1.06 }], [toMagi, { x: 220, y: -30, zoom: 1.08 }]];
  const camM = [[toMagi, { x: -260, y: -60, zoom: 1.12 }], [cue[13].start, { x: 0, y: 40, zoom: 1.04 }], [cue[14].end + 3, { x: 60, y: 50, zoom: 1.08 }]];
  const manPoses = [[0, 'rest'], [cue[11].start + 1, 'point']];

  return (t) => {
    const s = cut(t, toSign), m = cut(t, toMagi);
    const vis = { z: 1 - s, sign: s * (1 - m), magi: m };
    show(ZL.root, vis.z); show(SL.root, vis.sign); show(ML.root, vis.magi);

    if (vis.z > 0) {
      shoot(ZL, DEPTH, camAt(camZ, t));
      const up = smooth(seg(t, rise, rise + 0.8));
      show(z.kneeling, 1 - up); show(z.risen, up);
      op2(z.light, 0.4 * Math.min(smooth(seg(t, cue[4].start, cue[4].start + 2)), 1 - smooth(seg(t, cue[8].end, cue[8].end + 1.2))));
      tags.z(t, cue); tags.up(t, cue);
    }
    if (vis.sign > 0) {
      shoot(SL, DEPTH, camAt(camS, t));
      // the sun goes down — and the sky stays bright
      const down = smooth(seg(t, cue[9].start, cue[10].end));
      tf(sign.sun, `translate(0 ${r1(lerp(-40, 260, down))})`);
      pop(sign.star, t, cue[11].start + 0.6, 1180, 160, { dur: 1.4, scale0: 0.1 });
      poseAt(sign.man, manPoses, t);
      tags.sign(t, cue);
    }
    if (vis.magi > 0) {
      shoot(ML, DEPTH, camAt(camM, t));
      const u = seg(t, toMagi - 0.6, cue[14].end + 4);
      tf(magi.caravan, `translate(${r1(lerp(260, -120, u))} ${r1(Math.abs(Math.sin(t * 2.6)) * -3)})`);
      tags.magi(t, cue);
    }
  };
}

const op2 = (node, v) => node.setAttribute('opacity', Math.max(0, Math.min(1, v)).toFixed(2));
