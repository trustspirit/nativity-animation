// Background music.
//
//   npm run music                              download the tracks and build music/soundtrack.m4a
//   npm run music -- --mux out/nativity-1080p.mp4 [--volume 0.35]
//                                              also write out/nativity-1080p-music.mp4 with the music under the picture
//
// The pieces are played whole and joined where one ends and the next begins (see src/music.js).
import { spawn } from 'node:child_process';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRACKS, SOUNDTRACK, LEAD, TRAIL, layoutTracks, musicLevel, DUCK } from '../src/music.js';
import { DURATION } from '../src/script.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const exists = (file) => access(file).then(() => true, () => false);

function run(command, args, { capture = false } = {}) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { stdio: ['ignore', capture ? 'pipe' : 'inherit', 'inherit'] });
    let out = '';
    if (capture) child.stdout.on('data', (chunk) => { out += chunk; });
    child.on('error', fail);
    child.on('close', (code) => (code === 0 ? done(out) : fail(new Error(`${command} 가 실패했습니다 (${code})`))));
  });
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

async function download() {
  await mkdir(resolve(ROOT, 'music'), { recursive: true });
  for (const track of TRACKS) {
    const file = resolve(ROOT, 'music', track.file);
    if (await exists(file)) continue;
    console.log(`내려받는 중: ${track.title}`);
    const response = await fetch(track.url);
    if (!response.ok) throw new Error(`${track.title} 을(를) 내려받지 못했습니다 (${response.status})`);
    await writeFile(file, Buffer.from(await response.arrayBuffer()));
  }
}

/** Length of the music in a file, ignoring the silence the recordings carry after the last chord. */
async function musicLength(file) {
  const total = Number(await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { capture: true }));
  const log = await new Promise((done, fail) => {
    const child = spawn('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'silencedetect=noise=-45dB:d=0.3', '-f', 'null', '-'], { stdio: ['ignore', 'ignore', 'pipe'] });
    let text = '';
    child.stderr.on('data', (chunk) => { text += chunk; });
    child.on('error', fail); child.on('close', () => done(text));
  });
  const silences = [...log.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const tail = silences.at(-1);
  // keep a little of the silence so the last chord can ring out
  return tail && tail[1] > total - 0.2 ? Math.min(total, tail[0] + 0.8) : total;
}

async function build() {
  const files = TRACKS.map((t) => resolve(ROOT, 'music', t.file));
  const durations = [];
  for (const file of files) durations.push(await musicLength(file));
  const { starts, overlap } = layoutTracks(durations, DURATION, { lead: LEAD, trail: TRAIL });
  const last = TRACKS.length - 1, pause = Math.max(0, -overlap);
  // Trim each piece to its music and even out the loudness. Where the pieces overlap they cross-fade;
  // where there is spare time each one is followed by a short pause before the next begins.
  const chains = TRACKS.map((_, i) => {
    const lead = i === 0 ? `,adelay=${LEAD * 1000}|${LEAD * 1000}` : '';
    const rest = i < last && pause ? `,apad=pad_dur=${pause.toFixed(3)}` : '';
    return `[${i}:a]atrim=0:${durations[i].toFixed(3)},aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-19:TP=-2:LRA=11,afade=t=out:st=${(durations[i] - 0.6).toFixed(3)}:d=0.6${rest}${lead}[a${i}]`;
  });
  let joined = '[a0]';
  if (pause) { chains.push(`${TRACKS.map((_, i) => `[a${i}]`).join('')}concat=n=${TRACKS.length}:v=0:a=1[seq]`); joined = '[seq]'; }
  else for (let i = 1; i <= last; i++) { chains.push(`${joined}[a${i}]acrossfade=d=${overlap.toFixed(3)}:c1=qsin:c2=qsin[x${i}]`); joined = `[x${i}]`; }
  const mix = `${joined}apad=whole_dur=${DURATION},atrim=0:${DURATION}[out]`;
  await run('ffmpeg', ['-loglevel', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', [...chains, mix].join(';'), '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', resolve(ROOT, SOUNDTRACK)]);
  console.log(`배경 음악을 만들었습니다: ${SOUNDTRACK} (${pause ? `곡 사이 쉼 ${pause.toFixed(1)}초` : `이음매마다 ${overlap.toFixed(1)}초 겹침`})`);
  TRACKS.forEach((t, i) => console.log(`  ${clock(starts[i])}–${clock(starts[i] + durations[i])}  ${t.title}`));
}

/** ffmpeg commands that follow musicLevel(): the volume at every tenth of a second where it changes. */
function duckCommands(volume) {
  const lines = [];
  let prev = null;
  for (let i = 0; i <= DURATION * 10; i++) {
    const t = i / 10, v = +(volume * musicLevel(t)).toFixed(3);
    if (v !== prev) lines.push(`${t.toFixed(1)} volume volume ${v};`);
    prev = v;
  }
  return lines.join('\n') + '\n';
}

async function mux(video, volume) {
  const source = resolve(ROOT, video), target = source.replace(/\.mp4$/, '-music.mp4');
  // the choir dips under every spoken line, exactly as on the web page
  const cmds = resolve(ROOT, 'music/duck.cmd');
  await writeFile(cmds, duckCommands(volume));
  await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', source, '-i', resolve(ROOT, SOUNDTRACK), '-map', '0:v', '-map', '1:a',
    '-c:v', 'copy', '-filter:a', `asendcmd=f=${cmds},volume=${volume}:eval=frame`, '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', target]);
  console.log(`음악을 입힌 영상: ${target} (음량 ${volume}, 대사 동안 ${Math.round(DUCK.level * 100)}%로 낮춤)`);
}

const args = process.argv.slice(2);
const value = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
await download();
await build();
if (args.includes('--mux')) await mux(value('--mux'), Number(value('--volume', '0.35')));
