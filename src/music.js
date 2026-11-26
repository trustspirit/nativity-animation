// Background music: which recordings, and how they are laid across the film.
// The recordings are the Church's official accompaniment tracks. They are not kept in git:
// `npm run music` downloads them to build a soundtrack for exported films, and the web page plays
// them straight from the Church's own servers. `length` is the music in each file, in seconds,
// without the silence that follows the last chord.

export const TRACKS = [
  { file: '132-it-came-upon-the-midnight-clear.mp3', title: '그 맑고 환한 밤중에', hymn: 132, length: 146.46,
    url: 'https://assets.churchofjesuschrist.org/a1/5a/a15ac4cfc0e19589faebffbc0bf0bf94e8db35a4/it_came_upon_the_midnight_clear_accompaniment_eng.mp3' },
  { file: '131-away-in-a-manger.mp3', title: '그 어리신 예수', hymn: 131, length: 146.22,
    url: 'https://assets.churchofjesuschrist.org/58/78/5878cb6a2490344c48b74f067d0d34396575b9d0/away_in_a_manger_accompaniment_eng.mp3' },
  { file: '129-while-shepherds-watched-their-flocks.mp3', title: '목자가 밤에 양 지킬 때', hymn: 129, length: 126.85,
    url: 'https://assets.churchofjesuschrist.org/07/12/0712b7546cb9376b819a857de1e3bfc274ef7b42/while_shepherds_watched_their_flocks_accompaniment_eng.mp3' },
  { file: '127-oh-come-all-ye-faithful.mp3', title: '주 믿는 신도여', hymn: 127, length: 169.63,
    url: 'https://media2.ldscdn.org/assets/music/hymns/2001-01-2020-oh-come-all-ye-faithful-instrumental-192k-eng.mp3' },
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
export const PLAN = layoutTracks(TRACKS.map((t) => t.length), DURATION, { lead: LEAD, trail: TRAIL });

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
