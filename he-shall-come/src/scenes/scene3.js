// Scene 3 — prophecies across the sea. Lehi's family in the wilderness (six hundred years);
// Nephi's vision of the virgin in Nazareth; King Benjamin on his tower; Alma in Gideon; and
// Samuel the Lamanite on the wall of Zarahemla foretelling the night without darkness and the new star.
import { op, tf, r1 } from '../svg.js';
import { cueTimes, shoot, camAt, poseAt, actors, pop, show } from './common.js';
import { makeLayers, wilderness, vision, benjaminTower, gideon, samuelWall } from './sets.js';
import { seg, smooth } from '../easing.js';

const DEPTH = { sky: 0.05, far: 0.35, mid: 0.7, near: 1 };

export function build(root, fx) {
  const cue = cueTimes(3);
  const WL = makeLayers(root), w = wilderness(WL, fx);
  const VL = makeLayers(root), v = vision(VL, fx);
  const BL = makeLayers(root), b = benjaminTower(BL, fx);
  const GL = makeLayers(root), g = gideon(GL, fx);
  const SL = makeLayers(root), s = samuelWall(SL, fx);
  const tags = { w: actors(fx, w.cast), v: actors(fx, v.cast), b: actors(fx, b.cast), g: actors(fx, g.cast), s: actors(fx, s.cast) };

  const at = { v: cue[5].start - 1.2, b: cue[9].start - 1.2, g: cue[12].start - 1.2, s: cue[15].start - 1.2 };
  const cut = (t, x) => smooth(seg(t, x - 0.6, x + 0.9));

  const camW = [[0, { x: -80, y: 0, zoom: 1.04 }], [cue[2].start, { x: 40, y: 40, zoom: 1.2 }], [at.v, { x: 60, y: 40, zoom: 1.24 }]];
  const camV = [[at.v, { x: -200, y: 20, zoom: 1.1 }], [cue[6].start, { x: 60, y: -40, zoom: 1.06 }], [cue[8].start, { x: 100, y: -40, zoom: 1.08 }], [at.b, { x: 110, y: -40, zoom: 1.1 }]];
  const camB = [[at.b, { x: 0, y: 60, zoom: 1.0 }], [cue[10].start, { x: 0, y: -120, zoom: 1.3 }], [at.g, { x: 0, y: -110, zoom: 1.32 }]];
  const camG = [[at.g, { x: 140, y: 30, zoom: 1.04 }], [cue[13].start, { x: -40, y: 50, zoom: 1.16 }], [at.s, { x: 60, y: 40, zoom: 1.12 }]];
  const camS = [[at.s, { x: -260, y: 60, zoom: 1.1 }], [cue[16].start, { x: 200, y: -100, zoom: 1.25 }], [cue[19].start, { x: 120, y: -60, zoom: 1.08 }], [cue[21].start, { x: 220, y: -140, zoom: 1.12 }], [cue[21].end + 6, { x: 220, y: -150, zoom: 1.14 }]];

  const lehiPoses = [[0, 'rest'], [cue[1].start, 'raise1'], [cue[2].start, 'rest']];
  const nephiPoses = [[0, 'rest'], [cue[2].start, 'open'], [cue[4].end, 'rest']];
  const visionNephi = [[0, 'rest'], [cue[8].start + 0.5, 'raise']];
  const benjaminPoses = [[0, 'rest'], [cue[10].start, 'open'], [cue[11].start, 'raise1']];
  const almaPoses = [[0, 'open'], [cue[14].start, 'raise1']];
  const samuelPoses = [[0, 'raise1'], [cue[16].start, 'open'], [cue[18].start, 'raise'], [cue[19].start, 'raise1'], [cue[21].start, 'raise']];

  return (t) => {
    const cv = cut(t, at.v), cb = cut(t, at.b), cg = cut(t, at.g), cs = cut(t, at.s);
    const vis = { w: 1 - cv, v: cv * (1 - cb), b: cb * (1 - cg), g: cg * (1 - cs), s: cs };
    show(WL.root, vis.w); show(VL.root, vis.v); show(BL.root, vis.b); show(GL.root, vis.g); show(SL.root, vis.s);

    if (vis.w > 0) { shoot(WL, DEPTH, camAt(camW, t)); poseAt(w.lehi, lehiPoses, t); poseAt(w.nephi, nephiPoses, t); tags.w(t, cue); }
    if (vis.v > 0) {
      shoot(VL, DEPTH, camAt(camV, t));
      pop(v.angelG, t, cue[5].start + 0.5, 520, 560, { dur: 1.1, scale0: 0.5 });
      pop(v.win, t, cue[5].start + 2.5, 1060, 380, { dur: 1.2, scale0: 0.05 });
      const held = smooth(seg(t, cue[8].start - 0.4, cue[8].start + 0.8));
      op(v.mary, 1 - held); op(v.motherAndChild, held);
      poseAt(v.nephi, visionNephi, t);
      tags.v(t, cue);
    }
    if (vis.b > 0) { shoot(BL, DEPTH, camAt(camB, t)); poseAt(b.benjamin, benjaminPoses, t); tags.b(t, cue); }
    if (vis.g > 0) { shoot(GL, DEPTH, camAt(camG, t)); poseAt(g.alma, almaPoses, t); tags.g(t, cue); }
    if (vis.s > 0) {
      shoot(SL, DEPTH, camAt(camS, t));
      poseAt(s.samuel, samuelPoses, t);
      // what he foretells shows faintly in the sky: a great light, then a new star
      op(s.glow, 0.35 * smooth(seg(t, cue[19].start, cue[20].end)));
      op(s.starSketch, 0.9 * smooth(seg(t, cue[21].start, cue[21].start + 2)));
      tf(s.starSketch, `translate(0 ${r1(6 * Math.sin(t))})`);
      tags.s(t, cue);
    }
  };
}
