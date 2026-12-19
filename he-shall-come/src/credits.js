// credits.html — the closing card: every part in the order it is first heard, with the name of the
// person who read it (from the shared cast sheet). tools/credits.mjs films it after the end.
import { CUES, ROLES, SCENES } from './script.js';
import { castSummary } from './readers.js';
import { fetchSharedReaders } from './shared-readers.js';

const card = document.getElementById('card');
const fit = () => { const s = Math.min(innerWidth / 1920, innerHeight / 1080); card.style.transform = `scale(${s})`; };
addEventListener('resize', fit); fit();

// a quiet sky like the last scene's: small stars, a few four-pointed ones, always the same
const sky = document.getElementById('sky');
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const NS = 'http://www.w3.org/2000/svg';
const onWords = (x, y) => (x > 600 && x < 1320 && y > 60 && y < 205) || (x > 640 && x < 1280 && y > 1000 && y < 1050);
for (let i = 0; i < 140; i++) {
  const x = rand() * 1920, y = rand() * 1080, c = document.createElementNS(NS, 'circle');
  if (onWords(x, y)) { rand(); rand(); continue; }
  c.setAttribute('cx', x.toFixed(0)); c.setAttribute('cy', y.toFixed(0));
  c.setAttribute('r', (0.8 + rand() * 1.8).toFixed(1)); c.setAttribute('fill', '#f6efdf'); c.setAttribute('opacity', (0.25 + rand() * 0.6).toFixed(2));
  sky.append(c);
}
// the bright stars stay in the margins, off the words
const margin = (x, y) => x < 150 || x > 1770 || y < 56;
for (let i = 0, placed = 0; placed < 16 && i < 2000; i++) {
  const x = rand() * 1920, y = rand() * 1080, r = 6 + rand() * 8;
  if (!margin(x, y)) continue;
  placed++;
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`);
  p.setAttribute('fill', '#e8c56a'); p.setAttribute('opacity', '0.8');
  sky.append(p);
}

const { parts } = castSummary(CUES, ROLES, SCENES);
const names = await fetchSharedReaders().catch(() => ({}));
const tags = document.getElementById('tags');
for (const p of parts) {
  const tag = document.createElement('div'), part = document.createElement('span'), name = document.createElement('span');
  tag.className = 'tag'; part.className = 'part'; name.className = 'name';
  part.textContent = p.label;
  name.textContent = (names[p.key] || '').trim() || '—';
  tag.append(part, name);
  tags.append(tag);
}
await document.fonts.ready;
window.__ready = true;
