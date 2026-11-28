// script.html — the reading script as a page of its own. script.html shows everything;
// script.html?role=<key> shows one reader's lines with links into rehearsal.
import { ROLES } from './script.js';
import { renderPrint } from './print.js';
import { applyReaders, setReaders, saveReaders } from './readers.js';
import { fetchSharedReaders } from './shared-readers.js';
import { fetchTakes } from './takes.js';

const root = document.getElementById('print');
const role = new URLSearchParams(location.search).get('role') || '';
let takes = {};
const draw = () => {
  renderPrint(root, { role, takes });
  const sel = root.querySelector('.toolbar .pick');
  document.title = sel && sel.value ? `${sel.selectedOptions[0].text.split(' · ')[0]} — 그가 오시리라 대본` : '그가 오시리라 — 낭독 대본';
};

applyReaders(ROLES);          // names last seen in this browser, until the shared cast sheet answers
draw();
const shared = fetchSharedReaders().then((names) => { saveReaders(names); setReaders(ROLES, names); }).catch(() => {});
const recorded = role ? fetchTakes().then((t) => { takes = t; }).catch(() => {}) : Promise.resolve();
Promise.all([shared, recorded]).then(() => { if (!document.querySelector('.cue.running, .run')) draw(); });
