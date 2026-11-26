// Scene 4 — the stable and the manger. The camera finds the Star, follows its light down
// to Bethlehem, and comes to rest on the Child.
import { seg, smooth, lerp } from '../easing.js';
import { cueTimes } from './common.js';
import { mangerTableau } from './tableau.js';

export function build(root, ctx) {
  const cues = cueTimes(4);
  const tableau = mangerTableau(ctx, root);
  const descentEnd = cues[0].start;          // the camera has arrived when the narration begins
  return (t, duration) => {
    const down = smooth(seg(t, 4.5, descentEnd));
    const push = smooth(seg(t, descentEnd, duration));
    tableau(t, { y: lerp(520, 0, down), zoom: lerp(1, 1.1, push), bloom: seg(t, 0.8, 5), glow: lerp(0.75, 1, smooth(seg(t, cues[2].start, cues[3].end))) });
  };
}
