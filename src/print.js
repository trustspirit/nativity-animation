// Printable scripts. Filled in fully with the per-reader pages later; lists every cue for now.
import { CUES, ROLES, SCENES } from './script.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function renderPrint(root, onClose) {
  root.replaceChildren();
  const bar = document.createElement('div');
  bar.className = 'toolbar';
  const back = document.createElement('button'); back.textContent = '← 영상으로'; back.addEventListener('click', onClose);
  bar.append(back);
  const h1 = document.createElement('h1'); h1.textContent = '예수 그리스도의 탄생 — 낭독 대본';
  root.append(bar, h1);
  for (const cue of CUES) {
    const row = document.createElement('div'); row.className = 'cue';
    for (const [cls, text] of [['n', `#${cue.n}`], ['t', clock(cue.start)], ['r', ROLES[cue.role].label], ['x', cue.text]]) {
      const cell = document.createElement('span'); cell.className = cls; cell.textContent = text; row.append(cell);
    }
    root.append(row);
  }
  void SCENES;
}
