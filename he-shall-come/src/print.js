// The script page (script.html): the whole narration, then one page per reader with their lines
// marked; or, with ?role=<key>, that reader's recording to-do list (tasks.js).
import { CUES, ROLES, SCENES } from './script.js';
import { seconds } from './timeline.js';
import { renderTasks } from './tasks.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * Group the script by the person reading. A role with a reader name belongs to that person
 * (so two roles given the same name merge); a role without one stands for itself.
 * Lines for "everyone" are added to every entry. Returns [{ reader, roles: [labels], keys: [role keys], cues }] in script order.
 */
export function groupByReader(cues, roles) {
  const groups = new Map();
  for (const cue of cues) {
    if (cue.role === 'all') continue;
    const role = roles[cue.role], key = (role.reader ?? '').trim() || role.label;
    if (!groups.has(key)) groups.set(key, { reader: key, roles: [], keys: [], cues: [] });
    const group = groups.get(key);
    if (!group.roles.includes(role.label)) { group.roles.push(role.label); group.keys.push(cue.role); }
    group.cues.push(cue);
  }
  const shared = cues.filter((c) => c.role === 'all');
  return [...groups.values()].map((g) => ({ ...g, cues: [...g.cues, ...shared].sort((a, b) => a.start - b.start) }));
}

const tag = (name, className, text) => {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

function cueRow(cue, { mine = true } = {}) {
  const row = tag('div', mine ? 'cue' : 'cue other');
  const role = ROLES[cue.role];
  row.append(tag('span', 'n', `#${cue.n}`), tag('span', 't', clock(cue.start)), tag('span', 'd', seconds(cue)), tag('span', 'r', role.reader ? `${role.label} (${role.reader})` : role.label));
  const text = tag('span', 'x', cue.text);
  if (cue.source) text.append(tag('span', cue.verified ? 's' : 's warn', cue.verified ? cue.source : `${cue.source} · 본문 확인 필요`));
  row.append(text);
  return row;
}

const total = (cues) => cues.reduce((sum, c) => sum + c.end - c.start, 0);
const groupTitle = (g) => (g.roles.includes(g.reader) ? g.reader : `${g.reader} — ${g.roles.join(', ')}`);

/** One reader's lines, each after a faint copy of the line before it (the cue to come in on). */
function readerSection(group) {
  const page = tag('section', 'reader');
  const own = group.cues.filter((c) => c.role !== 'all');
  page.append(tag('h2', '', groupTitle(group)), tag('p', 'meta',
    `내 대사 ${own.length}줄 · 읽는 시간 모두 ${Math.round(total(own))}초${group.cues.length > own.length ? ` · 다 함께 ${group.cues.length - own.length}줄` : ''} · 굵은 줄이 내 차례이고, 흐린 줄은 바로 앞 사람의 마지막 줄입니다. 시간 옆의 초는 그 줄을 읽을 시간입니다.`));
  for (const cue of group.cues) {
    const before = CUES[CUES.indexOf(cue) - 1];
    if (before && !group.cues.includes(before)) page.append(cueRow(before, { mine: false }));
    page.append(cueRow(cue));
  }
  return page;
}

/**
 * The lines everyone reads together, as one "reader": the whole group records each of them at once on
 * script.html?role=all, kept under the part 'all' (each reader's own takes of them stay as they are).
 */
export const togetherGroup = (cues) => ({ reader: '전원', roles: ['전원'], keys: ['all'], cues: cues.filter((c) => c.role === 'all') });

/** Address of the script page, whole (no role) or for one reader. */
export const scriptHref = (role = '') => (role ? `script.html?role=${encodeURIComponent(role)}` : 'script.html');

/**
 * Fill `root` with the script: the whole of it, or only the lines of the reader who has `role`
 * (a role key). Picking another reader goes to that reader's own page address.
 */
export function renderPrint(root, { role = '', takes = {} } = {}) {
  root.replaceChildren();
  const groups = groupByReader(CUES, ROLES);
  const bar = tag('div', 'toolbar');
  const back = tag('a', 'btn', '← 영상'), cast = tag('a', 'btn', '배역표'), print = tag('button', '', '인쇄');
  back.href = 'index.html'; cast.href = 'cast.html';
  print.addEventListener('click', () => window.print());
  const pick = tag('select', 'pick');
  pick.append(new Option('전체 대본', ''));
  for (const g of groups) pick.append(new Option(`${groupTitle(g)} · ${g.cues.filter((c) => c.role !== 'all').length}줄`, g.keys[0]));
  const together = togetherGroup(CUES);
  pick.append(new Option(`전원 다 함께 녹음 · ${together.cues.length}줄`, 'all'));
  const mine = role === 'all' ? together : groups.find((g) => g.keys.includes(role));
  pick.value = mine ? mine.keys[0] : '';
  pick.addEventListener('change', () => { location.href = scriptHref(pick.value); });
  bar.append(back, cast, pick, print);

  if (mine) { document.body.classList.add('tasks-mode'); renderTasks(root, { group: mine, takes, bar }); return; }
  document.body.classList.remove('tasks-mode');

  root.append(bar, tag('h1', '', '그가 오시리라 — 낭독 대본'),
    tag('p', 'meta', `전체 ${clock(SCENES.at(-1).end)} · 자막 ${CUES.length}개 · 시작 시각 옆의 초는 그 줄을 읽을 시간입니다 · 경전 인용은 교회 공식 한국어 본문 그대로입니다. 위의 목록에서 역할을 고르면 그 역할의 대사를 모아 연습하고 녹음할 수 있습니다.`));

  for (const scene of SCENES) {
    root.append(tag('h2', '', `장면 ${scene.id}. ${scene.title} (${clock(scene.start)}–${clock(scene.end)})`));
    for (const cue of CUES.filter((c) => c.start >= scene.start && c.start < scene.end)) root.append(cueRow(cue));
  }
  for (const group of groups) root.append(readerSection(group));
}
