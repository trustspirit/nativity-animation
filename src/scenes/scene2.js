// Scene 2 — the Old Testament. Isaiah in Jerusalem gives the sign of Immanuel and the child of
// Isaiah 9:6; then Micah, on a hill above Bethlehem, names the town as day turns into a long night.
import { el, op, tf, C } from '../svg.js';
import { cueTimes, shoot, camAt, poseAt, actors } from './common.js';
import { makeLayers, jerusalem, micahHill } from './sets.js';
import { seg, smooth } from '../easing.js';

const DEPTH = { sky: 0.05, far: 0.35, mid: 0.7, near: 1 };

export function build(root, fx) {
  const cue = cueTimes(2);
  const A = makeLayers(root), a = jerusalem(A, fx);
  const light = el('ellipse', { cx: 700, cy: 300, rx: 520, ry: 380, fill: fx.glow, opacity: 0 }, A.sky);
  const Bl = makeLayers(root), b = micahHill(Bl, fx);
  const tagsA = actors(fx, a.cast), tagsB = actors(fx, b.cast);
  // night falls on the land too, not only the sky
  const shade = el('rect', { x: -400, y: -400, width: 2400, height: 1700, fill: '#16223a', style: 'mix-blend-mode:multiply', opacity: 0 }, Bl.root);
  Bl.root.insertBefore(shade, Bl.near);
  const cut = cue[8].start - 1.6;   // to Micah, just before the narrator introduces him

  const camA = [
    [0, { x: 60, y: 0, zoom: 1.04 }], [cue[1].start, { x: -40, y: 20, zoom: 1.12 }],
    [cue[4].start, { x: 40, y: 0, zoom: 1.06 }], [cue[5].start + 1, { x: -170, y: 60, zoom: 1.32 }], [cut, { x: -150, y: 50, zoom: 1.4 }],
  ];
  const camB = [
    [cut, { x: -60, y: 0, zoom: 1.05 }], [cue[9].start, { x: -60, y: 0, zoom: 1.05 }],
    [cue[10].end, { x: 420, y: -60, zoom: 1.35 }], [cue[12].start, { x: 160, y: -20, zoom: 1.12 }], [100, { x: 120, y: -10, zoom: 1.1 }],
  ];
  const isaiahPoses = [[0, 'rest'], [cue[1].start, 'raise1'], [cue[4].start, 'rest'], [cue[5].start, 'open'], [cue[7].end, 'rest']];
  const micahPoses = [[0, 'rest'], [cue[9].start + 0.5, 'point'], [cue[11].end, 'rest'], [cue[12].start + 1, 'pray']];

  return (t) => {
    const mix = smooth(seg(t, cut - 0.6, cut + 0.9));
    op(A.root, 1 - mix); op(Bl.root, mix);
    if (mix < 1) {
      shoot(A, DEPTH, camAt(camA, t));
      poseAt(a.isaiah, isaiahPoses, t);
      tagsA(t, cue);
      op(light, 0.55 * Math.min(smooth(seg(t, cue[4].start, cue[4].start + 2)), 1 - smooth(seg(t, cue[7].end, cue[7].end + 3))));
    }
    if (mix > 0) {
      shoot(Bl, DEPTH, camAt(camB, t));
      poseAt(b.micah, micahPoses, t);
      tagsB(t, cue);
      // the long wait: the sun goes down and the night comes over the town
      const dusk = smooth(seg(t, cue[11].end, cue[12].end + 1));
      op(b.night, dusk); op(b.lit, dusk); op(b.town, 1 - dusk); op(shade, 0.5 * dusk);
      tf(b.sun, `translate(0 ${(dusk * 160).toFixed(1)})`); op(b.sun, 1 - dusk);
    }
  };
}
