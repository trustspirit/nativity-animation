// Recorded lines. A reader records a line on the script page and sends it to a private Supabase
// bucket (nativity-takes, created by a migration in the ministering project). The public key may only
// ADD files there — it cannot list, play back, replace or delete them — and a small table
// (public.nativity_takes) says which take is the latest for each line and part, so the page can show
// progress. Lines everyone reads together are recorded by each reader under their own part and mixed
// later, so re-recording one replaces only that reader's voice.
import { KEY } from './shared-readers.js';

const BASE = 'https://hqpnukjnylvyisrhovoo.supabase.co';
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
