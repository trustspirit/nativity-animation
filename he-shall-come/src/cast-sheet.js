// The cast sheet: every speaking part with its scenes and share of the script, and a field for the reader's name.
import { CUES, ROLES, SCENES } from './script.js';
import { castSummary, peopleNeeded, loadReaders, saveReaders } from './readers.js';
import { fetchSharedReaders, saveSharedReader } from './shared-readers.js';
import { fetchTakes, partTakes, takeUrl } from './takes.js';
import { groupByReader } from './print.js';

const $ = (id) => document.getElementById(id);
const { parts, everyone } = castSummary(CUES, ROLES, SCENES);
const names = loadReaders();          // last copy seen in this browser, shown until the shared list arrives
const inputs = new Map();
const takeBoxes = new Map();   // part → the row's list of recorded lines
let takes = {};
const timers = new Map();
let online = null;                     // null: not heard yet · true: shared list in use · false: offline
const sceneName = (id) => `${id}. ${SCENES[id - 1].title}`;

$('total').textContent = `${parts.length}명`;
let lastScene = 0;
parts.forEach((p, i) => {
  const tr = document.createElement('tr');
  if (p.scenes[0] !== lastScene) { tr.className = 'scene-start'; lastScene = p.scenes[0]; }
  tr.innerHTML = `<td class="n">${i + 1}</td><td class="part"><b></b><small></small><a class="lines"></a><div class="takes"></div></td><td class="num">${p.lines}줄</td><td class="num">${p.seconds}초</td><td class="name"><input autocomplete="off"></td>`;
  tr.querySelector('b').textContent = p.label;
  tr.querySelector('small').textContent = p.scenes.map(sceneName).join(' · ');
  // each part's own script page: only its lines, with links into rehearsal
  const link = tr.querySelector('a.lines');
  link.href = `script.html?role=${encodeURIComponent(p.key)}`;
  link.textContent = '대사 모아 보기 →';
  link.title = `${p.label} 대사 모아 보기`;
  const input = tr.querySelector('input');
  input.value = names[p.key] || '';
  input.placeholder = '이름';
  input.setAttribute('aria-label', `${p.label} 낭독자`);
  input.addEventListener('input', () => {
    names[p.key] = input.value; saveReaders(names); update();
    // save shortly after the typing stops, so each name is one write
    clearTimeout(timers.get(p.key));
    timers.set(p.key, setTimeout(async () => { await push(p.key, input.value); timers.delete(p.key); }, 700));
  });
  inputs.set(p.key, input);
  takeBoxes.set(p.key, tr.querySelector('.takes'));
  $('rows').append(tr);
});

const lines = everyone.map((c) => `「${c.text.replace('\n', ' ')}」`).join(', ');
$('everyone').innerHTML = `<b>전원 낭독</b> — 모든 낭독자가 함께 읽는 대사 ${everyone.length}줄 (장면 ${[...new Set(everyone.map((c) => SCENES.find((s) => c.start >= s.start && c.start < s.end).id))].join(', ')}): <span></span>`;
$('everyone').querySelector('span').textContent = lines;
const togetherLink = document.createElement('a');
togetherLink.className = 'lines'; togetherLink.href = 'script.html?role=all'; togetherLink.textContent = '다 함께 녹음하기 →';
const togetherBox = document.createElement('div');
togetherBox.className = 'takes';
$('everyone').append(document.createElement('br'), togetherLink, togetherBox);

let note = '';
function update() {
  const { named, open } = peopleNeeded(parts, names);
  const tally = named || open < parts.length
    ? `지금까지 ${named}명이 배정되었습니다${open ? ` · 아직 비어 있는 배역 ${open}개` : ' · 모든 배역이 채워졌습니다'}`
    : '맡을 배역 옆에 이름을 적어 주세요. 모두에게 바로 공유됩니다.';
  const where = online === false ? ' · 연결이 안 되어 이 기기에만 저장 중' : note ? ` · ${note}` : '';
  $('status').textContent = tally + where;
}

async function push(key, value) {
  try {
    await saveSharedReader(key, value);
    online = true; note = '저장됨'; update();
  } catch {
    online = false; update();
  }
}

/** Bring in everyone else's names; a field someone is typing in here is left alone. */
async function pull() {
  try {
    const shared = await fetchSharedReaders();
    online = true;
    for (const p of parts) {
      const input = inputs.get(p.key);
      if (document.activeElement === input || timers.has(p.key) && input.value !== (shared[p.key] || '')) continue;
      names[p.key] = shared[p.key] || '';
      input.value = names[p.key];
    }
    saveReaders(names);
  } catch {
    online = false;
  }
  try { takes = await fetchTakes(); } catch { /* keep the last list */ }
  drawTakes();
  update();
}

// ---------- recorded lines: one button per line, to play what was sent ----------
const player = new Audio();
let playing = null;               // { key, queue } while something plays
function stopPlaying() { player.pause(); playing = null; paintPlaying(); }
function paintPlaying() {
  document.querySelectorAll('.takes button').forEach((b) => b.classList.toggle('on', !!playing && b.dataset.play === playing.now));
  document.querySelectorAll('.takes button.all').forEach((b) => { b.textContent = playing && b.dataset.play === `${playing.key}:*` ? '■ 멈춤' : '▶ 이어 듣기'; });
}
async function play(key, queue) {
  playing = { key, queue: [...queue], now: null };
  while (playing && playing.key === key && playing.queue.length) {
    const { id, take } = playing.queue.shift();
    playing.now = id; paintPlaying();
    try {
      player.src = await takeUrl(take);
      if (!playing || playing.key !== key) return;
      await player.play();
      await new Promise((done) => { player.onended = done; player.onpause = done; });
    } catch { /* skip a take that will not load */ }
    if (player.paused && !player.ended) break;      // stopped by the listener
  }
  if (playing && playing.key === key) stopPlaying();
}
/** Fill `box` with a part's recorded lines: a tally, "play all", and one button per line. */
function drawBox(box, key, label, list) {
  const sent = list.filter((x) => x.take);
  box.replaceChildren();
  if (!sent.length) return;
  const head = document.createElement('span');
  head.className = 'tally';
  head.textContent = `녹음 ${sent.length}/${list.length}`;
  box.append(head);
  const all = document.createElement('button');
  all.type = 'button'; all.className = 'all'; all.dataset.play = `${key}:*`;
  all.textContent = '▶ 이어 듣기';
  all.title = `${label} 녹음 모두 듣기`;
  all.addEventListener('click', () => {
    if (playing && playing.key === key) return stopPlaying();
    play(key, sent.map((x) => ({ id: `${key}:${x.cue.n}`, take: x.take })));
  });
  box.append(all);
  for (const x of list) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.play = `${key}:${x.cue.n}`;
    b.textContent = `${x.cue.n}`;
    b.title = `#${x.cue.n} ${x.cue.text.replace('\n', ' ')}${x.take ? '' : ' (아직 녹음 안 됨)'}`;
    if (!x.take) b.disabled = true;
    else b.addEventListener('click', () => {
      if (playing && playing.now === b.dataset.play) return stopPlaying();
      play(`${key}#${x.cue.n}`, [{ id: b.dataset.play, take: x.take }]);
    });
    if (x.cue.role === 'all' && key !== 'all') b.classList.add('shared');
    box.append(b);
  }
}
function drawTakes() {
  // lines read together are recorded once per person, under the first part they hold
  const firstParts = new Set(groupByReader(CUES, ROLES_WITH_NAMES()).map((g) => g.keys[0]));
  for (const p of parts) drawBox(takeBoxes.get(p.key), p.key, p.label, partTakes(CUES, p.key, takes, { shared: firstParts.has(p.key) }));
  // the same lines recorded by the whole group at once (script.html?role=all)
  drawBox(togetherBox, 'all', '전원', partTakes(CUES, 'all', takes));
  paintPlaying();
}
const ROLES_WITH_NAMES = () => Object.fromEntries(Object.entries(ROLES).map(([k, r]) => [k, { ...r, reader: names[k] || '' }]));
pull();
setInterval(() => { if (!document.hidden) pull(); }, 8000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
update();
$('print').addEventListener('click', () => window.print());
$('clear').addEventListener('click', () => {
  if (!confirm('모두가 함께 쓰는 배역표입니다. 적힌 이름을 전부 지울까요?')) return;
  for (const p of parts) { if (!names[p.key]) continue; names[p.key] = ''; inputs.get(p.key).value = ''; push(p.key, ''); }
  saveReaders(names);
  update();
});
