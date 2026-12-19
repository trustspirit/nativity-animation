// The recorded voices, laid under the picture.
//
//   node tools/voices.mjs                                   download new takes, build out/voices.wav
//   node tools/voices.mjs --mux out/he-shall-come-1080p.mp4  also write out/he-shall-come-1080p-final.mp4:
//                                                           picture + voices + the choir, dipped under every line
//
// Takes are fetched with the page's public key (read only) into out/takes/ (git-ignored: they are
// people's voices) and kept, so running it again only fetches lines recorded since. Run it again
// whenever a line is recorded or re-recorded; the picture does not need to be rendered again.
// Each take starts PREROLL seconds before its line (src/tasks.js); that much is cut so the words
// land on the line's start. Every take is brought to the same loudness so no reader is louder.
import { spawn } from 'node:child_process';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CUES, ROLES, DURATION } from '../src/script.js';
import { SUPABASE_URL, KEY } from '../src/supabase.js';
import { fetchTakes, filmTakes, takeGains } from '../src/takes.js';
import { SOUNDTRACK, duckCommands, DUCK } from '../src/music.js';

const PREROLL = 0.4;   // = PREROLL in src/tasks.js (not imported: that module is for the browser)
const TAIL = 0.8;      // at least this long is kept after a line's time
const FADE = 0.25;     // the take fades out over its last quarter second
const MAX_LATE = 1.6;  // a reader coming in later than this is left where they are (it is probably noise)
const LEAD_IN = 0.05;  // the voice starts this long after the line, so the first consonant is kept
const LOUD = -18;      // LUFS every take is brought to
const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = resolve(ROOT, 'out');
const exists = (file) => access(file).then(() => true, () => false);

function run(command, args, { stderr = false } = {}) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', (c) => { err += c; });
    child.on('error', fail);
    child.on('close', (code) => (code === 0 ? done(stderr ? err : '') : fail(new Error(`${command} 가 실패했습니다 (${code})\n${err.slice(-800)}`))));
  });
}

// the table is writable with the public key, so a path is only trusted in the shape the database allows
const SAFE_PATH = /^[0-9]{1,3}\/[A-Za-z0-9]{1,16}-[0-9]{10,16}\.(webm|ogg|m4a|mp4|aac|mp3)$/;

// takes are uploaded by anyone with the public key: ffmpeg reads them only as the format their name
// says (no guessing, so no playlists or other demuxers that could open further files) and only from disk
const DEMUXER = { webm: 'matroska', ogg: 'ogg', m4a: 'mov', mp4: 'mov', aac: 'aac', mp3: 'mp3', wav: 'wav' };
const takeInput = (file) => ['-protocol_whitelist', 'file', '-f', DEMUXER[file.split('.').pop()], '-i', file];

async function download(take) {
  if (!SAFE_PATH.test(take.path) || !(take.role in ROLES)) throw new Error(`알 수 없는 녹음 경로: ${take.path}`);
  const file = resolve(OUT, 'takes', take.path);
  if (await exists(file)) return file;
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/nativity-takes/${take.path}`, { headers: { apikey: KEY } });
  if (!res.ok) throw new Error(`${take.path} 을(를) 받지 못했습니다 (${res.status})`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
  return file;
}

/**
 * Where the reader's voice starts and stops in a take, in seconds after PREROLL. Readers often come in
 * a little after the words start to colour, and some take a little longer than the line's time.
 */
async function speech(file) {
  const log = await run('ffmpeg', ['-hide_banner', '-nostats', ...takeInput(file), '-af', `atrim=start=${PREROLL},asetpts=PTS-STARTPTS,highpass=f=80,silencedetect=noise=-38dB:d=0.12`, '-f', 'null', '-'], { stderr: true });
  const length = Number((log.match(/time=(\d+):(\d+):([\d.]+)/g) || []).pop()?.split('=')[1].split(':').reduce((t, x) => t * 60 + Number(x), 0) || 0);
  const quiet = [...log.matchAll(/silence_start: (-?[\d.]+)(?:[\s\S]*?silence_end: ([\d.]+))?/g)].map((m) => [Math.max(0, Number(m[1])), m[2] === undefined ? Infinity : Number(m[2])]);
  const start = quiet[0] && quiet[0][0] <= 0.05 ? quiet[0][1] : 0;
  // the last quiet stretch runs to the end of the file (ffmpeg closes it at the end, or not at all)
  const last = quiet.at(-1), end = last && last[1] >= length - 0.05 ? last[0] : length;
  return { start: Math.min(start, MAX_LATE), end, length };
}

/** One take, cut to its line and brought to LOUD, as a 48 kHz mono wav. `room` is the time until the next line. */
async function prepare(file, cue, room, target) {
  const voice = await speech(file);
  const late = Math.max(0, voice.start - LEAD_IN);
  // keep the whole voice (a slow reader's last syllable too) but stop before the next line's voice
  const said = voice.end - late + 0.3, keep = Math.max(0.5, Math.min(Math.max(cue.end - cue.start + TAIL, said), room + 0.15, voice.length - late));
  const trim = `atrim=start=${(PREROLL + late).toFixed(3)},asetpts=PTS-STARTPTS,highpass=f=80,atrim=0:${keep.toFixed(3)}`;
  const log = await run('ffmpeg', ['-hide_banner', '-nostats', ...takeInput(file), '-af', `${trim},loudnorm=I=${LOUD}:TP=-2:print_format=json`, '-f', 'null', '-'], { stderr: true });
  const m = JSON.parse(log.slice(log.lastIndexOf('{')));
  // a near-silent take (no one spoke) is left as it is rather than blown up into noise
  const norm = Number(m.input_i) > -60
    ? `,loudnorm=I=${LOUD}:TP=-2:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`
    : '';
  const fade = Math.min(FADE, keep / 3);
  await run('ffmpeg', ['-loglevel', 'error', '-y', ...takeInput(file), '-af', `${trim},afade=t=in:d=0.03${norm},aresample=48000,afade=t=out:st=${(keep - fade).toFixed(3)}:d=${fade.toFixed(3)}`, '-ac', '1', target]);
  return { loud: Number(m.input_i), late, cut: said > keep + 0.05 && keep <= room + 0.15 + 1e-6 && keep < voice.length - late - 0.05 };
}

async function build() {
  const lines = filmTakes(CUES, await fetchTakes());
  await mkdir(resolve(OUT, 'voices'), { recursive: true });
  const parts = [], missing = [], silent = [], lateness = [];
  for (const [i, { cue, takes }] of lines.entries()) {
    const room = (lines[i + 1]?.cue.start ?? DURATION) - cue.start;
    if (!takes.length) { missing.push(cue); continue; }
    const gains = takeGains(takes);
    for (const [k, take] of takes.entries()) {
      const target = resolve(OUT, 'voices', `${cue.n}-${take.role}.wav`);
      // a wav at out/stand-ins/<n>-<role>.wav (with PREROLL of silence first) replaces a take that can't be re-recorded
      const standIn = resolve(OUT, 'stand-ins', `${cue.n}-${take.role}.wav`);
      const file = (await exists(standIn)) ? standIn : await download(take);
      if (file === standIn) console.log(`  #${cue.n} ${ROLES[take.role].label}: 녹음 대신 ${standIn} 을(를) 씁니다`);
      const { loud, late, cut } = await prepare(file, cue, room, target);
      lateness.push(late);
      if (cut) console.log(`  #${cue.n} ${ROLES[take.role].label}: 다음 줄까지 다 읽지 못해 끝을 줄였습니다`);
      // ffmpeg reports a take with no sound at all as "-inf", which Number() turns into NaN
      if (!(loud > -45)) { silent.push({ cue, take }); console.log(`  #${cue.n} ${ROLES[take.role].label}: 소리가 녹음되지 않았습니다 (${Number.isFinite(loud) ? `${loud.toFixed(0)} LUFS` : '무음'}) — 다시 녹음이 필요합니다`); }
      parts.push({ file: target, at: cue.start, gain: gains[k] });
    }
  }
  // lay every take at its line's start; amix divides by the number of inputs, so multiply it back
  const inputs = parts.flatMap((p) => ['-i', p.file]);
  const chains = parts.map((p, i) => `[${i}:a]volume=${p.gain.toFixed(3)},adelay=${Math.round(p.at * 1000)},apad=whole_dur=${DURATION}[v${i}]`);
  const mix = `${parts.map((_, i) => `[v${i}]`).join('')}amix=inputs=${parts.length}:dropout_transition=0,volume=${parts.length},atrim=0:${DURATION},alimiter=limit=0.9[out]`;
  const script = resolve(OUT, 'voices.filter');
  await writeFile(script, [...chains, mix].join(';\n'));
  await run('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex_script', script, '-map', '[out]', '-ac', '1', resolve(OUT, 'voices.wav')]);
  console.log(`목소리: out/voices.wav — ${lines.length - missing.length}/${lines.length}줄 · 늦게 들어온 녹음을 줄 시작에 맞춤 (평균 ${(lateness.reduce((a, b) => a + b, 0) / lateness.length).toFixed(2)}초, 최대 ${Math.max(...lateness).toFixed(2)}초)`);
  if (silent.length) console.log(`소리 없이 녹음된 줄 (다시 녹음): ${silent.map(({ cue, take }) => `#${cue.n} ${ROLES[take.role].label}`).join(', ')}`);
  if (missing.length) console.log(`아직 녹음이 없는 줄: ${missing.map((c) => `#${c.n} ${ROLES[c.role].label}`).join(', ')}`);
}

async function mux(video, volume) {
  const source = resolve(ROOT, video), target = source.replace(/\.mp4$/, '-final.mp4');
  const cmds = resolve(OUT, 'duck.cmd');
  await writeFile(cmds, duckCommands(volume, DURATION));
  await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', source, '-i', resolve(ROOT, SOUNDTRACK), '-i', resolve(OUT, 'voices.wav'),
    '-filter_complex', `[1:a]asendcmd=f=${cmds},volume=${volume}:eval=frame[m];[2:a]aformat=channel_layouts=stereo[v];[m][v]amix=inputs=2:dropout_transition=0,volume=2,alimiter=limit=0.95[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', target]);
  console.log(`완성 영상: ${target} (음악 ${volume}, 대사 동안 ${Math.round(DUCK.level * 100)}%)`);
}

const args = process.argv.slice(2);
const value = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
await build();
if (args.includes('--mux')) await mux(value('--mux'), Number(value('--volume', '0.35')));
