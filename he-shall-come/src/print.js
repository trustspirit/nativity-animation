// Printable scripts: the whole narration, then one page per reader with their lines marked.
import { CUES, ROLES, SCENES } from './script.js';
import { seconds } from './timeline.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/**
 * Group the script by the person reading. A role with a reader name belongs to that person
 * (so two roles given the same name merge); a role without one stands for itself.
 * Lines for "everyone" are added to every entry. Returns [{ reader, roles: [labels], cues }] in script order.
 */
export function groupByReader(cues, roles) {
  const groups = new Map();
  for (const cue of cues) {
    if (cue.role === 'all') continue;
    const role = roles[cue.role], key = (role.reader ?? '').trim() || role.label;
    if (!groups.has(key)) groups.set(key, { reader: key, roles: [], cues: [] });
    const group = groups.get(key);
    if (!group.roles.includes(role.label)) group.roles.push(role.label);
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

/** Fill `root` with the print view. `onClose` returns to the film. */
export function renderPrint(root, onClose) {
  root.replaceChildren();
  const bar = tag('div', 'toolbar');
  const back = tag('button', '', '← 영상으로'), print = tag('button', '', '인쇄');
  back.addEventListener('click', onClose); print.addEventListener('click', () => window.print());
  bar.append(back, print);
  root.append(bar, tag('h1', '', '그가 오시리라 — 낭독 대본'),
    tag('p', 'meta', `전체 ${clock(SCENES.at(-1).end)} · 자막 ${CUES.length}개 · 시작 시각 옆의 초는 그 줄을 읽을 시간입니다 · 경전 인용은 교회 공식 한국어 본문 그대로입니다.`));

  for (const scene of SCENES) {
    root.append(tag('h2', '', `장면 ${scene.id}. ${scene.title} (${clock(scene.start)}–${clock(scene.end)})`));
    for (const cue of CUES.filter((c) => c.start >= scene.start && c.start < scene.end)) root.append(cueRow(cue));
  }

  for (const group of groupByReader(CUES, ROLES)) {
    const page = tag('section', 'reader');
    const title = group.roles.includes(group.reader) ? group.reader : `${group.reader} — ${group.roles.join(', ')}`;
    page.append(tag('h2', '', title), tag('p', 'meta', `읽을 자막 ${group.cues.length}개 · 굵은 줄이 내 차례이고, 흐린 줄은 바로 앞 사람의 마지막 줄입니다. 시간 옆의 초는 그 줄을 읽을 시간입니다.`));
    for (const cue of group.cues) {
      const before = CUES[CUES.indexOf(cue) - 1];
      if (before && !group.cues.includes(before)) page.append(cueRow(before, { mine: false }));
      page.append(cueRow(cue));
    }
    root.append(page);
  }
}
