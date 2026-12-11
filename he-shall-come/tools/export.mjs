// Renders the film to an mp4, frame by frame, and writes the subtitles as an .srt file.
//
//   node tools/export.mjs                       whole film, no subtitles  → out/he-shall-come-1080p.mp4
//   node tools/export.mjs --subs                subtitles burned in       → out/he-shall-come-1080p-subs.mp4
//   node tools/export.mjs --from 278 --to 284   just a part
//
// Each frame is drawn by asking the page for an exact moment (window.__renderAt), so the result
// does not depend on how fast this computer is. Several browser pages work on different parts at once.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { CUES, DURATION } from '../src/script.js';
import { toSrt } from '../src/timeline.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));

function options(argv) {
  const opt = { from: 0, to: DURATION, fps: 30, subs: false, out: null, workers: Math.max(1, Math.min(4, availableParallelism() - 2)), width: 1920, height: 1080 };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].replace(/^--/, '');
    if (key === 'subs') opt.subs = true;
    else if (key in opt) opt[key] = key === 'out' ? argv[++i] : Number(argv[++i]);
    else throw new Error(`알 수 없는 옵션: ${argv[i]}`);
  }
  if (!(opt.to > opt.from)) throw new Error('--to 는 --from 보다 커야 합니다');
  opt.out = resolve(ROOT, opt.out ?? `out/he-shall-come-1080p${opt.subs ? '-subs' : ''}.mp4`);
  return opt;
}

/** Render frames [first, last) on one page and encode them to `file`. */
async function renderPart(browser, url, opt, first, last, file, onFrame) {
  const page = await browser.newPage({ viewport: { width: opt.width, height: opt.height }, deviceScaleFactor: 1 });
  await page.goto(`${url}index.html?export=1&sub=${opt.subs ? 1 : 0}`);
  await page.evaluate(() => window.__ready);
  const ffmpeg = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(opt.fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(opt.fps), '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = once(ffmpeg, 'close');
  for (let frame = first; frame < last; frame++) {
    await page.evaluate((t) => window.__renderAt(t), frame / opt.fps);
    const image = await page.screenshot({ type: 'jpeg', quality: 96 });
    if (!ffmpeg.stdin.write(image)) await once(ffmpeg.stdin, 'drain');
    onFrame();
  }
  ffmpeg.stdin.end();
  const [code] = await closed;
  await page.close();
  if (code !== 0) throw new Error(`ffmpeg 가 실패했습니다 (${code})`);
}

function run(command, args) {
  return new Promise((done, fail) => {
    const child = spawn(command, args, { stdio: ['ignore', 'inherit', 'inherit'] });
    child.on('close', (code) => (code === 0 ? done() : fail(new Error(`${command} 가 실패했습니다 (${code})`))));
  });
}

const opt = options(process.argv.slice(2));
await mkdir(dirname(opt.out), { recursive: true });
const { server, url } = await startServer(0);
const browser = await chromium.launch({ channel: 'chrome', args: ['--force-color-profile=srgb'] });
const firstFrame = Math.round(opt.from * opt.fps), lastFrame = Math.round(opt.to * opt.fps), total = lastFrame - firstFrame;
const workers = Math.min(opt.workers, Math.max(1, Math.floor(total / opt.fps)));
const parts = Array.from({ length: workers }, (_, i) => ({
  first: firstFrame + Math.floor(total * i / workers), last: firstFrame + Math.floor(total * (i + 1) / workers), file: `${opt.out}.part${i}.mp4`,
}));

let done = 0;
const started = Date.now();
const report = () => {
  done += 1;
  if (done % 300 === 0 || done === total) {
    const rate = done / ((Date.now() - started) / 1000);
    console.log(`${done}/${total} 프레임 (${(100 * done / total).toFixed(0)}%) · 남은 시간 약 ${Math.ceil((total - done) / rate / 60)}분`);
  }
};

try {
  console.log(`${opt.from}초–${opt.to}초, ${total} 프레임을 ${workers}개 작업으로 그립니다${opt.subs ? ' (자막 포함)' : ''}`);
  await Promise.all(parts.map((p) => renderPart(browser, url, opt, p.first, p.last, p.file, report)));
  if (parts.length === 1) await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', parts[0].file, '-c', 'copy', '-movflags', '+faststart', opt.out]);
  else {
    const list = `${opt.out}.parts.txt`;
    await writeFile(list, parts.map((p) => `file '${p.file.replace(/'/g, "'\\''")}'`).join('\n'));
    await run('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', opt.out]);
    await rm(list);
  }
  const srt = resolve(dirname(opt.out), 'he-shall-come.srt');
  await writeFile(srt, toSrt(CUES), 'utf8');
  console.log(`완료: ${opt.out}\n자막 파일: ${srt}`);
} finally {
  await Promise.all(parts.map((p) => rm(p.file, { force: true })));
  await browser.close();
  server.close();
}
