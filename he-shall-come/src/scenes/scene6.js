// Scene 6 — witnesses down to today. 1830, the Church is organized "since the coming of our Lord";
// 1832, Joseph Smith's testimony that He lives; 2000, the apostles' testimony; today, a family on
// its way to church under the star, and everyone reads the last line together.
import { op } from '../svg.js';
import { cueTimes, shoot, camAt, poseAt, actors, show } from './common.js';
import { makeLayers, fayette, hiram, apostles, today } from './sets.js';
import { buildFinale } from './finale.js';
import { FINALE } from '../script.js';
import { seg, smooth } from '../easing.js';

const DEPTH = { sky: 0.05, far: 0.35, mid: 0.7, near: 1 };

export function build(root, fx) {
  const cue = cueTimes(6);
  const FL = makeLayers(root), fay = fayette(FL, fx);
  const HL = makeLayers(root), hir = hiram(HL, fx);
  const AL = makeLayers(root), apo = apostles(AL, fx);
  const TL = makeLayers(root), now = today(TL, fx);
  const tags = { fay: actors(fx, fay.cast), hir: actors(fx, hir.cast), apo: actors(fx, apo.cast), now: actors(fx, now.cast) };

  const finale = buildFinale(root, fx);
  const toHiram = cue[3].start - 1.2, toApostles = cue[6].start - 1.0, toToday = cue[9].start - 1.0;
  const cut = (t, at) => smooth(seg(t, at - 0.6, at + 0.9));

  const camF = [[0, { x: -120, y: 0, zoom: 1.04 }], [cue[2].start, { x: 0, y: 40, zoom: 1.14 }], [toHiram, { x: 20, y: 40, zoom: 1.2 }]];
  const camH = [[toHiram, { x: -60, y: 20, zoom: 1.08 }], [cue[5].start, { x: -120, y: 60, zoom: 1.32 }], [toApostles, { x: -120, y: 60, zoom: 1.34 }]];
  const camA = [[toApostles, { x: 200, y: -40, zoom: 1.0 }], [cue[7].start, { x: -60, y: 60, zoom: 1.22 }], [toToday, { x: -80, y: 70, zoom: 1.3 }]];
  const camT = [[toToday, { x: -200, y: 30, zoom: 1.12 }], [cue[10].start, { x: 0, y: 0, zoom: 1.02 }], [cue[10].end + 6, { x: 120, y: -40, zoom: 1.0 }]];
  const josephPoses = [[0, 'open'], [cue[5].start, 'raise1']];
  const apostlePoses = [[0, 'rest'], [cue[8].start, 'open']];

  return (t, duration) => {
    finale(t - (duration - FINALE));
    const h = cut(t, toHiram), a = cut(t, toApostles), d = cut(t, toToday);
    const vis = { fay: 1 - h, hir: h * (1 - a), apo: a * (1 - d), now: d };
    show(FL.root, vis.fay); show(HL.root, vis.hir); show(AL.root, vis.apo); show(TL.root, vis.now);
    if (vis.fay > 0) { shoot(FL, DEPTH, camAt(camF, t)); tags.fay(t, cue); }
    if (vis.hir > 0) {
      shoot(HL, DEPTH, camAt(camH, t));
      op(hir.light, 0.8 * smooth(seg(t, cue[4].start, cue[5].start + 1)));
      poseAt(hir.joseph, josephPoses, t);
      tags.hir(t, cue);
    }
    if (vis.apo > 0) { shoot(AL, DEPTH, camAt(camA, t)); poseAt(apo.apostle, apostlePoses, t); tags.apo(t, cue); }
    if (t > duration - FINALE + 2) { show(TL.root, 0); return; }
    if (vis.now > 0) { shoot(TL, DEPTH, camAt(camT, t)); tags.now(t, cue); }
  };
}
