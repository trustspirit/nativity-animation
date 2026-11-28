// The cast sheet: every speaking part with its scenes and share of the script, and a field for the reader's name.
import { CUES, ROLES, SCENES } from './script.js';
import { castSummary, peopleNeeded, loadReaders, saveReaders } from './readers.js';

const $ = (id) => document.getElementById(id);
const { parts, everyone } = castSummary(CUES, ROLES, SCENES);
const names = loadReaders();
const sceneName = (id) => `${id}. ${SCENES[id - 1].title}`;

$('total').textContent = `${parts.length}명`;
let lastScene = 0;
parts.forEach((p, i) => {
  const tr = document.createElement('tr');
  if (p.scenes[0] !== lastScene) { tr.className = 'scene-start'; lastScene = p.scenes[0]; }
  tr.innerHTML = `<td class="n">${i + 1}</td><td class="part"><b></b><small></small></td><td class="num">${p.lines}줄</td><td class="num">${p.seconds}초</td><td class="name"><input autocomplete="off"></td>`;
  tr.querySelector('b').textContent = p.label;
  tr.querySelector('small').textContent = p.scenes.map(sceneName).join(' · ');
  const input = tr.querySelector('input');
  input.value = names[p.key] || '';
  input.placeholder = '이름';
  input.setAttribute('aria-label', `${p.label} 낭독자`);
  input.addEventListener('input', () => { names[p.key] = input.value; saveReaders(names); update(); });
  $('rows').append(tr);
});

const lines = everyone.map((c) => `「${c.text.replace('\n', ' ')}」`).join(', ');
$('everyone').innerHTML = `<b>전원 낭독</b> — 모든 낭독자가 함께 읽는 대사 ${everyone.length}줄 (장면 ${[...new Set(everyone.map((c) => SCENES.find((s) => c.start >= s.start && c.start < s.end).id))].join(', ')}): <span></span>`;
$('everyone').querySelector('span').textContent = lines;

function update() {
  const { named, open } = peopleNeeded(parts, names);
  $('status').textContent = named || open < parts.length
    ? `지금까지 ${named}명이 배정되었습니다${open ? ` · 아직 비어 있는 배역 ${open}개` : ' · 모든 배역이 채워졌습니다'}`
    : '배역마다 낭독자 이름을 적어 주세요. 적은 내용은 자동으로 저장됩니다.';
}
update();
$('print').addEventListener('click', () => window.print());
$('clear').addEventListener('click', () => {
  if (!confirm('적은 이름을 모두 지울까요?')) return;
  for (const k of Object.keys(names)) delete names[k];
  saveReaders(names);
  document.querySelectorAll('#rows input').forEach((i) => { i.value = ''; });
  update();
});
