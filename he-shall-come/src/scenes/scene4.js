// Scene 4 — Bethlehem. Gabriel comes to Mary in Nazareth; Joseph and Mary take the road to the
// little town; the Child is laid in a manger; the angel and the heavenly host appear to the
// shepherds; the shepherds find the Child, and Mary keeps these things in her heart.
import { el, op, tf, r1 } from '../svg.js';
import { cueTimes, shoot, camAt, poseAt, actors, pop, show } from './common.js';
import { makeLayers, nazareth, journey, stableNight, shepherdsField } from './sets.js';
import { seg, smooth, lerp } from '../easing.js';

const DEPTH = { sky: 0.05, far: 0.35, mid: 0.7, near: 1 };

export function build(root, fx) {
  const cue = cueTimes(4);
  const NL = makeLayers(root), naz = nazareth(NL, fx);
  const JL = makeLayers(root), jour = journey(JL, fx);
  const SL = makeLayers(root), stab = stableNight(SL, fx);
  const FL = makeLayers(root), field = shepherdsField(FL, fx);
  const tags = {
    naz: actors(fx, naz.cast), jour: actors(fx, jour.cast), stab: actors(fx, stab.cast),
    walk: actors(fx, stab.shepherdCast.walk), kneel: actors(fx, stab.shepherdCast.kneel), field: actors(fx, field.cast),
  };

  // cuts between places, a moment before the line that takes us there
  const toRoad = cue[4].start - 1.2, toStable = cue[6].start - 1.2, toField = cue[7].start - 1.0, backToStable = cue[17].start - 0.6;
  const cut = (t, at) => smooth(seg(t, at - 0.6, at + 0.9));

  const camN = [[0, { x: -60, zoom: 1.04 }], [cue[1].end, { x: 40, y: 10, zoom: 1.08 }], [cue[2].start, { x: 30, y: 60, zoom: 1.22 }], [cue[3].start + 1, { x: -20, y: 40, zoom: 1.14 }]];
  const camJ = [[toRoad, { x: -360, y: 10, zoom: 1.06 }], [cue[5].start, { x: 60, y: 0, zoom: 1.06 }], [toStable, { x: 380, y: -30, zoom: 1.14 }]];
  const camS1 = [[toStable, { x: 0, y: -260, zoom: 1.25 }], [cue[6].start + 1, { x: 0, y: -40, zoom: 1.08 }], [cue[6].end, { x: -20, y: 90, zoom: 1.45 }], [toField, { x: -20, y: 100, zoom: 1.5 }]];
  const camF = [
    [toField, { x: -260, y: 80, zoom: 1.22 }], [cue[8].start, { x: -200, y: 70, zoom: 1.2 }], [cue[8].start + 2.5, { x: 40, y: 0, zoom: 1.04 }],
    [cue[11].start, { x: 120, y: 50, zoom: 1.1 }], [cue[13].end, { x: 60, y: 40, zoom: 1.06 }], [cue[14].start + 3, { x: 80, y: -20, zoom: 0.98 }], [backToStable, { x: 60, y: -10, zoom: 1.0 }],
  ];
  const camS2 = [[backToStable, { x: -160, y: 40, zoom: 1.12 }], [cue[18].end, { x: -60, y: 50, zoom: 1.12 }], [cue[19].start, { x: -40, y: 110, zoom: 1.6 }], [cue[19].end + 0.5, { x: -40, y: 110, zoom: 1.6 }], [cue[20].end, { x: 0, y: -90, zoom: 1.02 }]];

  const angelPoses = [[0, 'open'], [cue[11].start, 'raise1'], [cue[12].start, 'point'], [cue[13].end, 'open'], [cue[15].start, 'raise']];
  const youngPoses = [[0, 'rest'], [cue[8].start + 0.6, 'raise1'], [cue[10].start, 'rest'], [cue[17].start, 'point']];
  const oldPoses = [[0, 'rest'], [cue[8].start + 0.8, 'hold'], [cue[15].start, 'open']];

  return (t) => {
    const r = cut(t, toRoad), s = cut(t, toStable), f = cut(t, toField), b = cut(t, backToStable);
    const vis = { naz: 1 - r, jour: r * (1 - s), stab: s * (1 - f) + b, field: f * (1 - b) };
    show(NL.root, vis.naz); show(JL.root, vis.jour); show(SL.root, vis.stab); show(FL.root, vis.field);

    if (vis.naz > 0) {
      shoot(NL, DEPTH, camAt(camN, t));
      pop(naz.gabrielG, t, cue[1].start + 1.2, 1040, 640, { dur: 1.2, scale0: 0.6 });
      tags.naz(t, cue);
    }
    if (vis.jour > 0) {
      shoot(JL, DEPTH, camAt(camJ, t));
      const u = seg(t, toRoad - 0.6, toStable + 0.9);
      tf(jour.travelers, `translate(${r1(lerp(-420, 900, u))} ${r1(Math.abs(Math.sin(t * 3.2)) * -4)})`);
      tags.jour(t, cue);
    }
    if (vis.stab > 0) {
      const second = t > toField;
      shoot(SL, DEPTH, camAt(second ? camS2 : camS1, t));
      show(stab.shepherdsWalk, second ? 1 - smooth(seg(t, cue[18].end, cue[18].end + 0.7)) : 0);
      show(stab.shepherdsKneel, second ? smooth(seg(t, cue[18].end, cue[18].end + 0.7)) : 0);
      tf(stab.shepherdsWalk, `translate(${r1(lerp(-560, 0, smooth(seg(t, backToStable, cue[18].start + 2))))} ${r1(Math.abs(Math.sin(t * 3)) * -5 * (t < cue[18].start + 2 ? 1 : 0))})`);
      op(stab.beam, 0.3 + 0.3 * smooth(seg(t, cue[20].start, cue[20].end)));
      tags.stab(t, cue); tags.walk(t, cue); tags.kneel(t, cue);
    }
    if (vis.field > 0) {
      shoot(FL, DEPTH, camAt(camF, t));
      const come = cue[8].start + 0.4, leave = cue[16].end + 0.8;
      // the angel of the Lord stands by them; the glory shines round about
      pop(field.angelG, t, come, 1120, 420, { dur: 1.4, scale0: 0.5 });
      const away = smooth(seg(t, leave, backToStable));
      if (t > leave) { tf(field.angelG, `translate(0 ${r1(-160 * away)})`); op(field.angelG, 1 - away); }
      op(field.glory, 1 * Math.min(smooth(seg(t, come, come + 2)), 1 - 0.4 * smooth(seg(t, cue[10].start, cue[11].start)), 1 - away));
      // the heavenly host, suddenly, one after another
      field.hostFigs.forEach((h, i) => {
        const at = cue[14].start + 0.6 + i * 0.28;
        pop(h.g, t, at, h.x, h.y, { dur: 0.9, scale0: 0.3 });
        if (t > at + 0.9) tf(h.g, `translate(0 ${r1(Math.sin(t * 1.3 + i) * 6 - 160 * away)})`);
        if (t > leave) op(h.g, 1 - away);
      });
      poseAt(field.angel, angelPoses, t);
      poseAt(field.young, youngPoses, t);
      poseAt(field.old, oldPoses, t);
      tags.field(t, cue);
    }
  };
}
