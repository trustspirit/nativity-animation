// Stand-in for scenes not yet animated: the scene's set with a slow camera drift, so the whole
// film plays end to end while the remaining scenes are built.
import { shoot, camAt, actors, cueTimes } from './common.js';
import { makeLayers } from './sets.js';

const DEPTH = { sky: 0.05, far: 0.35, mid: 0.7, near: 1 };

export const placeholder = (set, sceneId) => (root, fx) => {
  const L = makeLayers(root);
  const parts = set(L, fx);
  const tags = actors(fx, parts.cast || []), cue = cueTimes(sceneId);
  return (t, duration) => {
    shoot(L, DEPTH, camAt([[0, { x: -40, zoom: 1.02 }], [duration, { x: 60, y: 20, zoom: 1.12 }]], t));
    tags(t, cue);
  };
};
