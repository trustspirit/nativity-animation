// The cast sheet: every speaking part with its scenes and share of the script, and a field for the reader's name.
import { CUES, ROLES, SCENES } from './script.js';
import { castSummary, peopleNeeded, loadReaders, saveReaders } from './readers.js';
import { fetchSharedReaders, saveSharedReader } from './shared-readers.js';

const $ = (id) => document.getElementById(id);
const { parts, everyone } = castSummary(CUES, ROLES, SCENES);
const names = loadReaders();          // last copy seen in this browser, shown until the shared list arrives
const inputs = new Map();
const timers = new Map();
let online = null;                     // null: not heard yet · true: shared list in use · false: offline
const sceneName = (id) => `${id}. ${SCENES[id - 1].title}`;

$('total').textContent = `${parts.length}명`;
let lastScene = 0;
parts.forEach((p, i) => {
  const tr = document.createElement('tr');
  if (p.scenes[0] !== lastScene) { tr.className = 'scene-start'; lastScene = p.scenes[0]; }
  tr.innerHTML = `<td class="n">${i + 1}</td><td class="part"><b></b><small></small><a class="lines"></a></td><td class="num">${p.lines}줄</td><td class="num">${p.seconds}초</td><td class="name"><input autocomplete="off"></td>`;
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
  $('rows').append(tr);
});

const lines = everyone.map((c) => `「${c.text.replace('\n', ' ')}」`).join(', ');
$('everyone').innerHTML = `<b>전원 낭독</b> — 모든 낭독자가 함께 읽는 대사 ${everyone.length}줄 (장면 ${[...new Set(everyone.map((c) => SCENES.find((s) => c.start >= s.start && c.start < s.end).id))].join(', ')}): <span></span>`;
$('everyone').querySelector('span').textContent = lines;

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
  update();
}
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
