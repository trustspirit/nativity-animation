// Subtitle line and the rehearsal panel. Pure view: reads the script, writes the DOM.
import { CUES, ROLES } from './script.js';
import { cueAt, nextCueAfter, seconds } from './timeline.js';

const $ = (id) => document.getElementById(id);
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const roleLabel = (key) => {
  const role = ROLES[key];
  return role.reader ? `${role.label} · ${role.reader}` : role.label;
};

let shownCue;   // undefined = nothing rendered yet
let shownNext;

export function renderSubtitles(t, { rehearse = false, focusRole = '' } = {}) {
  const cue = cueAt(t, CUES);
  if (cue !== shownCue) {
    shownCue = cue;
    $('sub-line').textContent = cue ? cue.text : '';
    $('sub-role').textContent = cue ? roleLabel(cue.role) : '';
    $('sub-role').style.color = cue ? ROLES[cue.role].color : '';
    $('re-num').textContent = cue ? `#${cue.n} · ${seconds(cue)}` : '—';
    $('re-role').textContent = cue ? roleLabel(cue.role) : '쉼';
    $('re-role').style.color = cue ? ROLES[cue.role].color : '';
    $('rehearsal').classList.toggle('unverified', !!cue && cue.verified === false);
  }
  $('subs').classList.toggle('dim', rehearse && !!focusRole && !!cue && cue.role !== focusRole && cue.role !== 'all');
  if (!rehearse) return;

  $('re-bar').firstElementChild.style.width = cue ? `${(100 * (cue.end - t) / (cue.end - cue.start)).toFixed(1)}%` : '0%';
  const next = nextCueAfter(t, CUES);
  const wait = next ? Math.max(0, next.start - t) : 0;
  const key = next ? `${next.n}:${Math.ceil(wait)}` : 'end';
  if (key !== shownNext) {
    shownNext = key;
    const box = $('re-next');
    box.textContent = '';
    if (next) {
      const head = document.createElement('b');
      head.textContent = `다음 #${next.n} ${roleLabel(next.role)} · ${Math.ceil(wait)}초 뒤 (${clock(next.start)}) · ${seconds(next)} 동안 읽기\n`;
      box.append(head, next.text);
    } else box.textContent = '마지막 자막입니다';
  }
}
