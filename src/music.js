// Background music: The Tabernacle Choir at Temple Square, from the Church's music library
// ("Tabernacle Choir Christmas Music", churchofjesuschrist.org/media/music). Used with the approval
// given for this ward gathering. The recordings are not kept in git: `npm run music` downloads them
// to build a soundtrack for exported films, and the web page plays them straight from the Church's
// own servers. `length` is the music in each file, in seconds, without the silence after the last chord.

export const TRACKS = [
  { file: 'choir-a-christmas-meditation.mp3', title: 'A Christmas Meditation', length: 266.62,
    url: 'https://assets.churchofjesuschrist.org/52fb17628eeb11eeb5d2eeeeac1ef13c4a52d47e-256k-en.mp3' },
  { file: 'choir-oh-come-all-ye-faithful.mp3', title: 'Oh, Come, All Ye Faithful', length: 248.1,
    url: 'https://assets.churchofjesuschrist.org/4ffbba118eeb11eeb5d2eeeeac1ef13c9ca6d187-256k-en.mp3' },
  { file: 'choir-joy-to-the-world.mp3', title: 'Joy to the World', length: 169.33,
    url: 'https://assets.churchofjesuschrist.org/4fff15718eeb11eebd6ceeeeac1eefc30602f94b-256k-en.mp3' },
];

export const SOUNDTRACK = 'music/soundtrack.m4a';
const MAX_OVERLAP = 8;   // seconds two pieces may sound together at a join before it turns to mud
const MAX_PAUSE = 5;     // seconds of silence between pieces before it stops feeling like a breath

/**
 * Lay whole tracks end to end across a film `total` seconds long. Nothing is cut: each piece plays
 * from its first note to its last. The first starts `lead` seconds in, the last ends `trail` seconds
 * before the end, and whatever time is spare is shared equally between the joins — as an overlap
 * (one piece's last chord under the next one's opening) when there is too much music, or as a short
 * pause when there is too little.
 * Returns { starts: seconds[], overlap: seconds } — a negative overlap is the length of the pause.
 */
export function layoutTracks(durations, total, { lead = 0, trail = 0 } = {}) {
  const sum = durations.reduce((a, b) => a + b, 0), joins = durations.length - 1, span = total - lead - trail;
  const overlap = joins ? (sum - span) / joins : 0;
  if (overlap < -MAX_PAUSE || (!joins && sum < span - 0.5)) throw new Error(`music is too short: ${sum.toFixed(1)}s for a ${total}s film`);
  if (overlap > MAX_OVERLAP || (!joins && sum > span + MAX_OVERLAP)) throw new Error(`music is too long: pieces would overlap by ${overlap.toFixed(1)}s`);
  const starts = [];
  let at = lead;
  for (const d of durations) { starts.push(at); at += d - overlap; }
  return { starts, overlap };
}

import { DURATION } from './script.js';

export const LEAD = 2.5, TRAIL = 2;   // the film fades in and out; the music waits for it and is done before it
export const PLAN = TRACKS.length ? layoutTracks(TRACKS.map((t) => t.length), DURATION, { lead: LEAD, trail: TRAIL }) : { starts: [], overlap: 0 };

/**
 * What should be sounding at film time `t`: { index, offset } for a piece and the seconds into it,
 * or index −1 in the silences, where `next` names the piece that follows (so it can be loaded in time).
 */
export function musicAt(t, tracks = TRACKS, plan = PLAN) {
  for (let i = 0; i < tracks.length; i++) {
    if (t < plan.starts[i]) return { index: -1, offset: 0, next: i };
    if (t < plan.starts[i] + tracks[i].length) return { index: i, offset: t - plan.starts[i] };
  }
  return { index: -1, offset: 0, next: -1 };
}
