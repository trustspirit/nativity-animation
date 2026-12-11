// Playback clock, scene switching, controls and modes.
// Scenes never read the clock themselves: render(t) is the only way anything gets drawn,
// which is what makes seeking and frame-by-frame export exact.
import { DURATION, SCENES, CUES, ROLES } from './script.js';
import { sceneAt, cueAt, nextCueAfter, cueStep } from './timeline.js';
import { clamp, seg } from './easing.js';
import { makeFx } from './art/paper.js';
import { buildTimebar } from './timebar.js';
import { builders } from './scenes/index.js';
import { renderSubtitles, roleLabel } from './subtitles.js';
import { scriptHref } from './print.js';
import { applyReaders, setReaders, saveReaders } from './readers.js';
import { fetchSharedReaders } from './shared-readers.js';
import { SOUNDTRACK, TRACKS, musicAt, musicLevel } from './music.js';


// names typed on the cast sheet (cast.html) show in rehearsal mode and on the printed scripts
applyReaders(ROLES);
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const FADE = 0.6;        // seconds of fade on each side of a scene boundary
const PRE_ROLL = 2;      // seconds played before a cue when jumping or looping

if (params.get('mode') === 'print') location.replace(scriptHref(params.get('role') || ''));   // old links to the script

const state = {
  t: clamp(parseFloat(params.get('t')) || 0, 0, DURATION),
  playing: false,
  subs: params.get('sub') !== '0',
  mode: params.get('mode') === 'rehearse' ? 'rehearse' : 'show',   // show | rehearse
  exporting: params.get('export') === '1',
  focusRole: ROLES[params.get('focus')] ? params.get('focus') : '',   // ?focus=<role> from the script page
  loop: null,                                   // {from, to} while looping one cue
};

// ---------- drawing ----------
const sceneRoot = $('scene');
const film = $('film');
const updateTimebar = buildTimebar($('timebar'));
let activeIndex = -1;
let updateScene = () => {};

function render(t) {
  const { index, localT, duration } = sceneAt(t);
  if (index !== activeIndex) {
    activeIndex = index;
    sceneRoot.replaceChildren();
    updateScene = builders[index](sceneRoot, makeFx(sceneRoot));
  }
  updateScene(localT, duration);
  updateTimebar(t);
  // SVG animations (twinkling stars, blinking eyes, wing beats) run on the film's clock, not the wall
  // clock, so a paused frame or an exported frame always looks the same.
  film.pauseAnimations();
  film.setCurrentTime(t);
  $('fade').style.opacity = fadeAt(t).toFixed(3);
  renderSubtitles(t, { rehearse: state.mode === 'rehearse', focusRole: state.focusRole });
  if (!state.exporting) renderChrome(t, index);
}

/** Black level 0–1: dips to black at every scene boundary, and at both ends of the film. */
function fadeAt(t) {
  let level = Math.max(1 - seg(t, 0, 1.5), seg(t, DURATION - 2, DURATION));
  for (const s of SCENES) if (s.start > 0) level = Math.max(level, 1 - Math.abs(t - s.start) / FADE);
  return clamp(level);
}

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function renderChrome(t, index) {
  $('k-loop').classList.toggle('on', !!state.loop);
  $('progress').firstElementChild.style.width = `${(100 * t / DURATION).toFixed(2)}%`;
  $('time').textContent = `${clock(t)} / ${clock(DURATION)}`;
  $('b-play').textContent = state.playing ? '❚❚' : '▶';
  [...$('scenes').children].forEach((b, i) => b.classList.toggle('on', i === index));
}

// ---------- background music ----------
// The film's clock is the master; the sound is started, stopped and nudged to follow it.
// Two sources: a soundtrack file built by `npm run music` (used when it is there, e.g. on your own
// computer), otherwise the recordings are played one after another straight from the Church's servers.
// One <audio> element does all the playing, so a phone that allowed the first play() allows the rest.
const MUSIC_VOLUME = 0.4;   // between lines; under a voice it drops to DUCK.level of this
const music = { audio: null, on: true, mode: null, loaded: -1, pending: null };

function loadMusic() {
  if (state.exporting || !TRACKS.length) return;
  const audio = new Audio();
  audio.preload = 'auto'; audio.volume = MUSIC_VOLUME;
  audio.addEventListener('loadedmetadata', () => {
    if (!music.mode) { music.mode = 'file'; music.audio = audio; $('b-music').hidden = false; }
    if (music.pending !== null) { audio.currentTime = music.pending; music.pending = null; }
    syncMusic();
  });
  audio.addEventListener('error', () => {
    if (music.mode) return;                     // a stream hiccup: leave it, the next sync tries again
    music.mode = 'stream'; music.audio = audio; $('b-music').hidden = false;
    syncMusic();
  });
  // ?music=stream skips the local file, to hear what a visitor to the web page hears
  if (params.get('music') === 'stream') { music.mode = 'stream'; music.audio = audio; $('b-music').hidden = false; }
  else audio.src = SOUNDTRACK;
  window.__music = music;
}

/** Point the element at one of the Church's recordings (loading it if it is not the current one). */
function cue(index, offset) {
  const audio = music.audio;
  if (music.loaded !== index) { music.loaded = index; music.pending = offset; audio.src = TRACKS[index].url; return false; }
  if (music.pending !== null) return false;     // still loading
  if (Math.abs(audio.currentTime - offset) > 0.3) audio.currentTime = offset;
  return true;
}

function syncMusic() {
  const audio = music.audio;
  if (!audio) return;
  $('b-music').classList.toggle('on', music.on);
  audio.volume = MUSIC_VOLUME * musicLevel(state.t);   // the choir steps back under every spoken line
  let shouldPlay = music.on && state.playing;
  if (music.mode === 'file') {
    if (Math.abs(audio.currentTime - state.t) > 0.25) audio.currentTime = Math.min(state.t, audio.duration || state.t);
  } else {
    const now = musicAt(state.t);
    if (now.index >= 0) shouldPlay = cue(now.index, now.offset) && shouldPlay;
    else { shouldPlay = false; if (music.on && now.next >= 0) cue(now.next, 0); }   // a pause: get the next piece ready
  }
  if (shouldPlay && audio.paused) audio.play().catch(() => {});
  if (!shouldPlay && !audio.paused) audio.pause();
}

// ---------- clock ----------
let last = 0;
function tick(now) {
  requestAnimationFrame(tick);          // scheduled first, so one bad frame can never stop the film
  const elapsed = now - last;
  last = now;
  if (state.playing) {
    state.t += elapsed / 1000;
    if (state.loop && state.t >= state.loop.to) state.t = state.loop.from;
    if (state.t >= DURATION) { state.t = DURATION; state.playing = false; }
    render(state.t);
    syncMusic();
  }
}

function seek(t) { state.t = clamp(t, 0, DURATION); render(state.t); syncMusic(); }
function play(on = !state.playing) {
  if (on && state.t >= DURATION) state.t = 0;
  state.playing = on; last = performance.now(); render(state.t); syncMusic();
}

// ---------- modes ----------
function applyMode() {
  document.body.classList.toggle('rehearse', state.mode === 'rehearse');
  document.body.classList.toggle('no-subs', !state.subs);
  document.body.classList.toggle('export', state.exporting);
  $('b-subs').classList.toggle('on', state.subs);
  $('b-rehearse').classList.toggle('on', state.mode === 'rehearse');
  render(state.t);
}
function setMode(mode) { cancelCountdown(); state.mode = mode; state.loop = null; if (mode === 'rehearse') state.subs = true; applyMode(); }

/** Jump to a cue with a short run-up so the reader can find their entry. */
function gotoCue(cue) { if (cue) { state.loop = null; seek(cue.start - PRE_ROLL); } }
function toggleLoop() {
  if (state.loop) { state.loop = null; return; }
  const cue = cueAt(state.t, CUES) ?? nextCueAfter(state.t, CUES);
  if (!cue) return;
  state.loop = { from: Math.max(0, cue.start - PRE_ROLL), to: cue.end + 0.6 };
  seek(state.loop.from); play(true);
}
/** Group take: 3-2-1 on screen, then continuous playback from the start of the current scene. */
let countdown = null;
function cancelCountdown() { clearInterval(countdown); countdown = null; $('countdown').classList.remove('on'); }
function groupTake() {
  cancelCountdown(); play(false); state.loop = null;
  seek(sceneAt(state.t).scene.start);
  const box = $('countdown');
  let n = 3;
  box.textContent = n; box.classList.add('on');
  countdown = setInterval(() => {
    n -= 1;
    if (n > 0) { box.textContent = n; return; }
    cancelCountdown(); play(true);
  }, 1000);
}

// ---------- controls ----------
function buildChrome() {
  SCENES.forEach((s) => {
    const b = document.createElement('button');
    b.textContent = s.id; b.title = s.title;
    b.addEventListener('click', () => { state.loop = null; seek(s.start); });
    $('scenes').append(b);
    if (s.start > 0) {
      const mark = document.createElement('span');
      mark.style.left = `${100 * s.start / DURATION}%`;
      $('marks').append(mark);
    }
  });
  const focus = $('b-focus');
  focus.append(new Option('모든 역할', ''));
  Object.keys(ROLES).filter((k) => k !== 'all').forEach((k) => focus.append(new Option(roleLabel(k), k)));
  // give the keyboard back to the film once a role is picked
  focus.value = state.focusRole;
  focus.addEventListener('change', () => { state.focusRole = focus.value; focus.blur(); render(state.t); });

  $('b-play').addEventListener('click', () => play());
  $('b-music').addEventListener('click', () => { music.on = !music.on; syncMusic(); });
  $('b-subs').addEventListener('click', () => { state.subs = !state.subs; applyMode(); });
  $('b-rehearse').addEventListener('click', () => setMode(state.mode === 'rehearse' ? 'show' : 'rehearse'));
  $('b-print').addEventListener('click', () => { play(false); location.href = scriptHref(state.focusRole); });
  $('b-full').addEventListener('click', fullscreen);
  // touch screens have no keys: the rehearsal panel carries the same actions as buttons
  $('k-prev').addEventListener('click', () => gotoCue(cueStep(state.t, -1, CUES, PRE_ROLL)));
  $('k-next').addEventListener('click', () => gotoCue(cueStep(state.t, +1, CUES, PRE_ROLL)));
  $('k-loop').addEventListener('click', toggleLoop);
  $('k-group').addEventListener('click', groupTake);
  // tapping the picture plays or pauses, and brings the controls up
  $('screen').addEventListener('click', () => { cancelCountdown(); play(); showControls(); });
  $('progress').addEventListener('click', (e) => {
    const box = $('progress').getBoundingClientRect();
    state.loop = null; seek(DURATION * (e.clientX - box.left) / box.width);
  });

  document.addEventListener('mousemove', showControls);
  document.addEventListener('keydown', onKey);
}
let hideControls;
function showControls() {
  document.body.classList.add('ui');
  clearTimeout(hideControls);
  hideControls = setTimeout(() => document.body.classList.remove('ui'), 2500);
}
function fullscreen() { document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen?.(); }

function onKey(e) {
  if (e.target.tagName === 'SELECT' || e.metaKey || e.ctrlKey) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const actions = {
    ' ': () => play(),
    c: () => { state.subs = !state.subs; applyMode(); },
    m: () => { music.on = !music.on; syncMusic(); },
    r: () => setMode(state.mode === 'rehearse' ? 'show' : 'rehearse'),
    f: fullscreen,
    l: toggleLoop,
    g: groupTake,
    ArrowLeft: () => { state.loop = null; seek(state.t - 5); },
    ArrowRight: () => { state.loop = null; seek(state.t + 5); },
    ArrowDown: () => gotoCue(cueStep(state.t, +1, CUES, PRE_ROLL)),
    ArrowUp: () => gotoCue(cueStep(state.t, -1, CUES, PRE_ROLL)),
  };
  if (key !== 'g') cancelCountdown();
  if (/^[1-9]$/.test(key)) { state.loop = null; seek(SCENES[Number(key) - 1].start); }
  else if (actions[key]) actions[key]();
  else return;
  e.preventDefault();
}

/** Film grain as a small tiled noise image, drawn once. */
function buildGrain() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  let s = 7;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const v = 96 + (s >>> 24) / 255 * 96;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 46;
  }
  g.putImageData(img, 0, 0);
  $('grain').style.backgroundImage = `url(${c.toDataURL()})`;
}

// ---------- start ----------
buildGrain();
buildChrome();
loadMusic();

// the cast sheet is shared: once the list arrives, show those names (and keep a copy for offline use)
if (!state.exporting) fetchSharedReaders().then((names) => {
  saveReaders(names); setReaders(ROLES, names);
  [...$('b-focus').options].forEach((o) => { if (ROLES[o.value]) o.text = roleLabel(o.value); });
  applyMode();
}).catch(() => { /* offline: the names saved in this browser stay */ });
applyMode();
requestAnimationFrame(tick);

/** Export hooks: draw an exact moment synchronously. */
window.__renderAt = (t) => { state.playing = false; state.loop = null; state.t = clamp(t, 0, DURATION); render(state.t); return true; };
window.__ready = document.fonts.ready.then(() => { render(state.t); return true; });
