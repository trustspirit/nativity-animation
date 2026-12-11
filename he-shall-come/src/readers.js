// Who reads which part. Names typed on the cast sheet (cast.html) are kept in this browser and
// shown in the player's rehearsal mode and on the printed scripts.
const KEY = 'he-shall-come.readers';

export function loadReaders() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; }
}
export function saveReaders(names) {
  try { localStorage.setItem(KEY, JSON.stringify(names)); } catch { /* private window: names live only on this page */ }
}
/** Replace every part's reader with the shared list (a part missing from it has no reader yet). */
export function setReaders(roles, names) {
  for (const key of Object.keys(roles)) if (key !== 'all') roles[key].reader = (names[key] || '').trim();
}

/** Put saved names into ROLES (a role keeps its own name in script.js when none is saved). */
export function applyReaders(roles, names = loadReaders()) {
  for (const [key, name] of Object.entries(names)) if (roles[key] && typeof name === 'string' && name.trim()) roles[key].reader = name.trim();
}

/**
 * One row per part in order of first appearance: how many lines, roughly how long, and in which scenes.
 * Lines read by everyone ('all') are left out and reported separately.
 */
export function castSummary(cues, roles, scenes) {
  const rows = new Map();
  for (const c of cues) {
    if (c.role === 'all') continue;
    if (!rows.has(c.role)) rows.set(c.role, { key: c.role, label: roles[c.role].label, lines: 0, seconds: 0, scenes: [] });
    const r = rows.get(c.role), scene = scenes.find((s) => c.start >= s.start && c.start < s.end).id;
    r.lines++; r.seconds += c.end - c.start;
    if (!r.scenes.includes(scene)) r.scenes.push(scene);
  }
  const everyone = cues.filter((c) => c.role === 'all');
  return { parts: [...rows.values()].map((r) => ({ ...r, seconds: Math.round(r.seconds) })), everyone };
}

/** How many different people the names add up to (blank parts are counted as still needing someone). */
export function peopleNeeded(parts, names) {
  const people = new Set();
  let open = 0;
  for (const p of parts) { const n = (names[p.key] || '').trim(); if (n) people.add(n); else open++; }
  return { named: people.size, open };
}
