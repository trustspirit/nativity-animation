// The closing card (credits.html: every part with its reader's name), filmed and put after the end.
//
//   node tools/credits.mjs out/he-shall-come-1080p-subs-final.mp4   → out/he-shall-come-1080p-subs-final-credits.mp4
//
// The card fades in from the film's last dark frame, holds, and fades out. Names come from the shared
// cast sheet at the moment this runs.
import { spawn } from 'node:child_process';
import { writeFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const HOLD = 12, FADE_IN = 1.5, FADE_OUT = 2;

function run(command, args, { capture = false } = {}) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { stdio: ['ignore', capture ? 'pipe' : 'ignore', 'pipe'] });
    let out = '', err = '';
    if (capture) child.stdout.on('data', (c) => { out += c; });
    child.stderr.on('data', (c) => { err += c; });
    child.on('error', fail);
    child.on('close', (code) => (code === 0 ? done(out) : fail(new Error(`${command} 가 실패했습니다 (${code})\n${err.slice(-800)}`))));
  });
}

const film = process.argv[2];
if (!film) throw new Error('영상 파일을 적어 주세요: node tools/credits.mjs out/<영상>.mp4');
const source = resolve(ROOT, film), target = source.replace(/\.mp4$/, '-credits.mp4');
const still = resolve(ROOT, 'out/credits.png'), clip = resolve(ROOT, 'out/credits.mp4'), list = resolve(ROOT, 'out/credits.txt');

const { server, url } = await startServer(0);
const browser = await chromium.launch({ channel: 'chrome', args: ['--force-color-profile=srgb'] });
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(`${url}credits.html`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 20000 });
  await page.screenshot({ path: still });
} finally {
  await browser.close();
  server.close();
}

// the clip must match the film's streams exactly so the two can be joined without re-encoding the film
const rate = (await run('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', source], { capture: true })).trim();
await run('ffmpeg', ['-y', '-loop', '1', '-framerate', '30', '-t', String(HOLD), '-i', still, '-f', 'lavfi', '-t', String(HOLD), '-i', `anullsrc=channel_layout=stereo:sample_rate=${rate}`,
  '-vf', `fade=t=in:st=0:d=${FADE_IN},fade=t=out:st=${HOLD - FADE_OUT}:d=${FADE_OUT},format=yuv420p`,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-profile:v', 'high', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-shortest', clip]);
await writeFile(list, [source, clip].map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'));
await run('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', target]);
await rm(list);
console.log(`엔딩 화면을 붙인 영상: ${target} (${HOLD}초)`);
