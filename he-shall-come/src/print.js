// The script page (script.html): the whole narration, then one page per reader with their lines
// marked; or, with ?role=<key>, only that reader's lines, ready to practise.
import { CUES, ROLES, SCENES } from './script.js';
import { seconds } from './timeline.js';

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

function cueRow(cue, { mine = true, practice = '' } = {}) {
  const row = tag('div', mine ? 'cue' : 'cue other');
  const role = ROLES[cue.role];
  row.append(tag('span', 'n', `#${cue.n}`), tag('span', 't', clock(cue.start)), tag('span', 'd', seconds(cue)), tag('span', 'r', role.reader ? `${role.label} (${role.reader})` : role.label));
  const text = tag('span', 'x', cue.text);
  if (cue.source) text.append(tag('span', cue.verified ? 's' : 's warn', cue.verified ? cue.source : `${cue.source} · 본문 확인 필요`));
  if (practice) {
    // jump into rehearsal a few seconds before this line, with this role highlighted
    const a = tag('a', 'go', '연습 ▶');
    a.href = `index.html?mode=rehearse&t=${Math.max(0, cue.start - 3).toFixed(1)}&focus=${encodeURIComponent(practice)}`;
    text.append(a);
  }
  row.append(text);
  return row;
}

const total = (cues) => cues.reduce((sum, c) => sum + c.end - c.start, 0);
const groupTitle = (g) => (g.roles.includes(g.reader) ? g.reader : `${g.reader} — ${g.roles.join(', ')}`);

/** One reader's lines, each after a faint copy of the line before it (the cue to come in on). */
function readerSection(group, { practice = false } = {}) {
  const page = tag('section', 'reader');
  const own = group.cues.filter((c) => c.role !== 'all');
  page.append(tag('h2', '', groupTitle(group)), tag('p', 'meta',
    `내 대사 ${own.length}줄 · 읽는 시간 모두 ${Math.round(total(own))}초${group.cues.length > own.length ? ` · 다 함께 ${group.cues.length - own.length}줄` : ''} · 굵은 줄이 내 차례이고, 흐린 줄은 바로 앞 사람의 마지막 줄입니다. 시간 옆의 초는 그 줄을 읽을 시간입니다.`));
  for (const cue of group.cues) {
    const before = CUES[CUES.indexOf(cue) - 1];
    if (before && !group.cues.includes(before)) page.append(cueRow(before, { mine: false }));
    page.append(cueRow(cue, { practice: practice ? (cue.role === 'all' ? group.keys[0] : cue.role) : '' }));
  }
  return page;
}

/** Address of the script page, whole (no role) or for one reader. */
export const scriptHref = (role = '') => (role ? `script.html?role=${encodeURIComponent(role)}` : 'script.html');

/**
 * Fill `root` with the script: the whole of it, or only the lines of the reader who has `role`
 * (a role key). Picking another reader goes to that reader's own page address.
 */
export function renderPrint(root, { role = '' } = {}) {
  root.replaceChildren();
  const groups = groupByReader(CUES, ROLES);
  const bar = tag('div', 'toolbar');
  const back = tag('a', 'btn', '← 영상'), cast = tag('a', 'btn', '배역표'), print = tag('button', '', '인쇄');
  back.href = 'index.html'; cast.href = 'cast.html';
  print.addEventListener('click', () => window.print());
  const pick = tag('select', 'pick');
  pick.append(new Option('전체 대본', ''));
  for (const g of groups) pick.append(new Option(`${groupTitle(g)} · ${g.cues.filter((c) => c.role !== 'all').length}줄`, g.keys[0]));
  const mine = groups.find((g) => g.keys.includes(role));
  pick.value = mine ? mine.keys[0] : '';
  pick.addEventListener('change', () => { location.href = scriptHref(pick.value); });
  bar.append(back, cast, pick, print);

  if (mine) {
    root.append(bar, tag('h1', '', '그가 오시리라 — 내 대사 모아 보기'),
      tag('p', 'meta', '위에서 다른 역할을 고르거나 ‘전체 대본’으로 돌아갈 수 있습니다. ‘연습 ▶’을 누르면 그 줄 3초 전부터 녹음 연습 화면이 열립니다.'),
      readerSection(mine, { practice: true }));
    root.querySelector('section.reader').classList.add('alone');
    return;
  }

  root.append(bar, tag('h1', '', '그가 오시리라 — 낭독 대본'),
    tag('p', 'meta', `전체 ${clock(SCENES.at(-1).end)} · 자막 ${CUES.length}개 · 시작 시각 옆의 초는 그 줄을 읽을 시간입니다 · 경전 인용은 교회 공식 한국어 본문 그대로입니다. 위의 목록에서 역할을 고르면 그 역할의 대사만 모아 볼 수 있습니다.`));

  for (const scene of SCENES) {
    root.append(tag('h2', '', `장면 ${scene.id}. ${scene.title} (${clock(scene.start)}–${clock(scene.end)})`));
    for (const cue of CUES.filter((c) => c.start >= scene.start && c.start < scene.end)) root.append(cueRow(cue));
  }
  for (const group of groups) root.append(readerSection(group));
}
