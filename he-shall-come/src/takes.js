// Recorded lines. A reader records a line on the script page and sends it to a private Supabase
// bucket (nativity-takes, in the ministering project — see supabase.js). The public key may only
// ADD files there — it cannot list, play back, replace or delete them — and a small table
// (public.nativity_takes) says which take is the latest for each line and part, so the page can show
// progress. Lines everyone reads together are recorded by each reader under their own part and mixed
// later, so re-recording one replaces only that reader's voice.
import { SUPABASE_URL as BASE, KEY } from './supabase.js';

const BUCKET = 'nativity-takes';
const FORMATS = [['audio/webm;codecs=opus', 'webm'], ['audio/mp4', 'm4a'], ['audio/ogg;codecs=opus', 'ogg'], ['audio/webm', 'webm']];

/** Key of a take: the line and the reader's own part (never 'all'). */
export const takeKey = (cue, role) => `${cue}:${role}`;

/** { takeKey: { cue, role, path, reader, seconds, updated_at } } for every take. */
export async function fetchTakes() {
  const res = await fetch(`${BASE}/rest/v1/nativity_takes?select=cue,role,path,reader,seconds,updated_at`, { headers: { apikey: KEY }, cache: 'no-store' });
  if (!res.ok) throw new Error(`takes: ${res.status}`);
  return Object.fromEntries((await res.json()).map((t) => [takeKey(t.cue, t.role), t]));
}

/** Send one recorded line; it becomes the line's latest take. Returns the table row. */
export async function uploadTake({ cue, role, reader = '', blob, ext, seconds }) {
  const path = `${cue}/${role}-${Date.now()}.${ext}`;
  const type = blob.type.split(';')[0] || 'audio/webm';
  const up = await fetch(`${BASE}/storage/v1/object/${BUCKET}/${path}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': type }, body: blob });
  if (!up.ok) throw new Error(`upload: ${up.status}`);
  const row = { cue, role, path, reader: reader.slice(0, 30), seconds: Math.min(30, Math.max(0.1, +seconds.toFixed(2))), updated_at: new Date().toISOString() };
  const res = await fetch(`${BASE}/rest/v1/nativity_takes`, { method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(row) });
  if (!res.ok) throw new Error(`takes: ${res.status}`);
  return row;
}

/**
 * A part's lines with the take sent for each (or null), in script order. Lines read together count
 * for the part only when `shared` is true (the first part of the person who records them).
 */
export function partTakes(cues, role, takes, { shared = true } = {}) {
  return cues.filter((c) => c.role === role || (shared && c.role === 'all')).map((cue) => ({ cue, take: takes[takeKey(cue.n, role)] || null }));
}

let micStream = null;
/** The microphone (asked once per page). Rejects if the reader says no or there is no microphone. */
export async function microphone() {
  if (micStream && micStream.active) return micStream;
  micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  return micStream;
}

/** Start recording; `stop()` resolves { blob, ext, seconds }. */
export function startRecording(stream) {
  const [mimeType, ext] = FORMATS.find(([m]) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || ['', 'webm'];
  const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks = [], t0 = performance.now();
  rec.addEventListener('dataavailable', (e) => e.data.size && chunks.push(e.data));
  rec.start();
  return {
    stop: () => new Promise((resolve) => {
      rec.addEventListener('stop', () => resolve({ blob: new Blob(chunks, { type: rec.mimeType || mimeType }), ext: (rec.mimeType || '').includes('mp4') ? 'm4a' : ext, seconds: (performance.now() - t0) / 1000 }), { once: true });
      rec.stop();
    }),
  };
}

export const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

const played = new Map();   // path → blob URL, so a take is downloaded once per page
/** A playable address for a sent take (fetched with the public key, which may read but not change takes). */
export async function takeUrl(take) {
  if (!played.has(take.path)) {
    played.set(take.path, (async () => {
      const res = await fetch(`${BASE}/storage/v1/object/${BUCKET}/${take.path}`, { headers: { apikey: KEY } });
      if (!res.ok) throw new Error(`play: ${res.status}`);
      return URL.createObjectURL(await res.blob());
    })().catch((e) => { played.delete(take.path); throw e; }));
  }
  return played.get(take.path);
}

/**
 * The voices that go into the film, line by line: `{ cue, takes }`. A line read by one part uses that
 * part's take. A line read together uses everything recorded for it: the group's own take
 * (script.html?role=all) and every reader's own take, laid on top of each other.
 */
export function filmTakes(cues, takes) {
  const all = Object.values(takes);
  return cues.map((cue) => ({
    cue,
    takes: cue.role === 'all'
      ? all.filter((t) => t.cue === cue.n).sort((a, b) => (a.role === 'all' ? -1 : b.role === 'all' ? 1 : 0))
      : [takes[takeKey(cue.n, cue.role)]].filter(Boolean),
  }));
}

/**
 * How loud each of a line's takes goes into the mix (all takes are first brought to the same
 * loudness). Voices that are not in step add up by power, so n of them at 1/√n sound as loud as one.
 * On a line read together, the group's take and the readers' own takes get half the power each, so
 * the room and every single voice are both heard, and the line is as loud as any other.
 */
export function takeGains(takes) {
  const group = takes.filter((t) => t.role === 'all').length, own = takes.length - group;
  const share = group && own ? 2 : 1;
  return takes.map((t) => 1 / Math.sqrt(share * (t.role === 'all' ? group : own)));
}
