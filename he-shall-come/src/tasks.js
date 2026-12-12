// One reader's recording page (script.html?role=<key>): their lines as a short to-do list.
// Each line is a card. Pressing 녹음 counts 3·2·1, then the words colour in from left to right at the
// pace of the film (like karaoke) while the microphone records; afterwards the reader listens and
// sends it. Sent lines fold away as done and the next line to record comes forward.
import { CUES, ROLES } from './script.js';
import { seconds } from './timeline.js';
import { canRecord, microphone, startRecording, uploadTake, takeKey, takeUrl } from './takes.js';

const LEAD = 3;          // countdown seconds
const TAIL = 0.8;        // seconds still recorded after the words have all coloured in
const FILL = 0.9;        // the words are all coloured at 90% of the line's time, leaving a breath
/** Seconds the microphone records before the words start (phones take a moment to start recording,
 * which would clip the first syllable). Every take begins with exactly this much; cut it when mixing. */
export const PREROLL = 0.4;

/**
 * Where a run stands `elapsed` seconds after pressing: a `lead`-second countdown ("ready", `count`
 * 3·2·1), then the line's own time ("read", `progress` 0→1, `left` seconds), then "done".
 */
export function practicePhase(elapsed, duration, lead = LEAD) {
  if (elapsed < lead) return { phase: 'ready', count: Math.ceil(lead - elapsed), progress: 0, left: duration };
  const into = elapsed - lead;
  if (into < duration) return { phase: 'read', count: 0, progress: into / duration, left: duration - into };
  return { phase: 'done', count: 0, progress: 1, left: 0 };
}

/** How many of a line's `letters` (spaces and line breaks not counted) are coloured at `progress`. */
export const litLetters = (letters, progress, fill = FILL) => Math.min(letters, Math.floor((letters * progress) / fill + 1e-9));

/**
 * The reader's lines in order, split into the ones recorded and the ones still to do. `keyOf(cue)`
 * names the take that counts for this reader (their own part, also on lines read together).
 */
export function taskState(cues, takes, keyOf) {
  const done = cues.filter((c) => takes[keyOf(c)]), todo = cues.filter((c) => !takes[keyOf(c)]);
  return { done, todo, next: todo[0] || null };
}

const tag = (name, className, text) => {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const button = (className, text, onClick) => {
  const b = tag('button', className, text);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
};
const when = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
const roleName = (key) => ROLES[key].label;

/** The words of a line as one span per letter, so they can colour in one by one. */
function karaoke(text) {
  const p = tag('p', 'words'), letters = [];
  for (const ch of text) {
    if (ch === '\n') { p.append(tag('br')); continue; }
    const s = tag('span', '', ch);
    p.append(s);
    if (ch.trim()) letters.push(s);
  }
  return { p, paint(progress) { const k = litLetters(letters.length, progress); letters.forEach((s, i) => s.classList.toggle('lit', i < k)); } };
}

let takes = {};
let running = null;       // the card that is counting, reading or recording
let unsent = 0;           // takes recorded but not sent yet: leaving the page would lose them
if (typeof window !== 'undefined') window.addEventListener('beforeunload', (e) => { if (unsent > 0 || running?.mic) { e.preventDefault(); e.returnValue = ''; } });
const lastTake = {};      // take key → this session's sent recording, to listen back to

/** Fill `root` with the to-do page for `group` (from groupByReader). `bar` is the page's toolbar. */
export function renderTasks(root, { group, takes: known = {}, bar }) {
  takes = { ...known };
  // every line is a task, the ones read together too: each reader records their own voice for those
  // under their own part, and the voices are mixed later
  const own = group.cues, mine = group.keys[0];
  const partOf = (cue) => (cue.role === 'all' ? mine : cue.role);
  const keyOf = (cue) => takeKey(cue.n, partOf(cue));
  const together = mine === 'all';
  document.body.classList.toggle('together', together);   // read off a big screen by the whole group
  const reader = group.reader, title = together ? '전원 · 다 함께' : group.roles.includes(reader) ? reader : `${reader} · ${group.roles.join(', ')}`;

  const head = tag('header', 'tasks-head');
  head.append(tag('p', 'kicker', together ? '그가 오시리라 · 함께 읽는 대사 녹음' : '그가 오시리라 · 내 대사 녹음'), tag('h1', '', title));
  const count = tag('p', 'count'), meter = tag('div', 'meter'), help = tag('p', 'help');
  help.textContent = canRecord() && together
    ? '모든 낭독자가 큰 화면 앞에 모여 컴퓨터 한 대로 함께 녹음하는 페이지입니다. ‘● 녹음’을 누르면 3·2·1 뒤에 글자가 영상 속도에 맞춰 칠해집니다. 칠해지는 글자에 맞춰 다 같이 읽으세요. 들어 보고 ‘보내기’를 누르면 한 줄이 끝납니다. 마이크는 모두의 가운데에 두세요.'
    : canRecord()
    ? '‘● 녹음’을 누르면 3·2·1 뒤에 글자가 영상 속도에 맞춰 칠해집니다. 칠해지는 글자를 따라 읽으세요. 녹음이 끝나면 들어 보고 ‘보내기’를 누르면 한 줄이 끝납니다. ‘다 함께’ 줄도 각자 녹음하면 나중에 모든 목소리를 겹쳐 넣습니다. 조용한 곳에서, 이어폰 마이크가 있으면 더 좋습니다.'
    : '이 브라우저에서는 녹음을 할 수 없습니다. ‘연습’으로 속도를 익히고, 녹음은 휴대폰의 크롬·사파리에서 해 주세요.';
  head.append(count, meter, help);

  const list = tag('section', 'tasks');
  const cards = new Map();
  for (const cue of own) {
    const card = makeCard(cue, { record: canRecord() });
    cards.set(cue.n, card);
    list.append(card.el);
    meter.append(Object.assign(tag('button', 'seg'), { type: 'button', title: `#${cue.n}`, onclick: () => card.el.scrollIntoView({ behavior: 'smooth', block: 'center' }) }));
  }

  root.append(bar, head, list);

  function refresh({ scroll = false } = {}) {
    const { done, next } = taskState(own, takes, keyOf);
    count.replaceChildren();
    if (done.length === own.length) count.append(tag('b', '', '모두 녹음했습니다'), ' — 고맙습니다! 다시 녹음하고 싶은 줄은 언제든 다시 보낼 수 있습니다.');
    else count.append(tag('b', '', `${done.length} / ${own.length}`), ` 줄 녹음 완료 · 남은 ${own.length - done.length}줄`);
    [...meter.children].forEach((seg, i) => { const c = own[i]; seg.className = `seg${takes[keyOf(c)] ? ' done' : ''}${c.role === 'all' ? ' shared' : ''}${next === c ? ' next' : ''}`; });
    for (const cue of own) cards.get(cue.n).set(takes[keyOf(cue)] ? 'done' : next === cue ? 'next' : 'todo');
    if (scroll && next) setTimeout(() => cards.get(next.n).el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350);
  }

  function makeCard(cue, { record }) {
    const el = tag('article', 'task');
    const meta = tag('div', 'meta-line');
    meta.append(tag('span', 'n', `#${cue.n}`), tag('span', 'd', `${seconds(cue)} 동안`), tag('span', 'state'));
    const before = CUES[CUES.indexOf(cue) - 1];
    if (before) {
      const prev = tag('p', partOf(before) === partOf(cue) || (before.role !== 'all' && group.keys.includes(before.role)) ? 'prev own' : 'prev');
      prev.append(tag('b', '', `앞 줄 · ${roleName(before.role)}`), ` ${before.text.replace('\n', ' ')}`);
      el.append(meta, prev);
    } else el.append(meta);
    const words = karaoke(cue.text);
    el.append(words.p);
    if (cue.source) el.append(tag('p', 'src', cue.source));
    const stage = tag('div', 'stage'), acts = tag('div', 'acts');
    el.append(stage, acts);

    const status = el.querySelector('.state');
    let state = 'todo';
    const drawActs = () => {
      acts.replaceChildren();
      if (state === 'done') {
        const sent = takes[keyOf(cue)];
        if (lastTake[keyOf(cue)] || sent) {
          const listen = button('ghost', '▶ 들어 보기', async () => {
            listen.disabled = true;
            try { await new Audio(lastTake[keyOf(cue)] || await takeUrl(sent)).play(); }
            catch { listen.textContent = '불러오지 못함'; }
            listen.disabled = false;
          });
          acts.append(listen);
        }
        if (record) acts.append(button('ghost', '다시 녹음', () => run(true)));
        acts.append(button('ghost', '연습', () => run(false)));
      } else {
        if (record) acts.append(button('primary', '● 녹음', () => run(true)));
        acts.append(button(record ? 'ghost' : 'primary', '연습 ▶', () => run(false)));
      }
    };
    const card = {
      el,
      set(next) {
        if (el.classList.contains('busy')) return;
        state = next;
        el.className = `task ${next}${cue.role === 'all' ? ' shared' : ''}`;
        const t = takes[keyOf(cue)];
        status.textContent = next === 'done' ? `✓ 녹음 완료${t ? ` · ${when(t.updated_at)}` : ''}` : next === 'next' ? '다음 차례' : '';
        drawActs();
      },
    };
    if (cue.role === 'all') meta.append(tag('span', 'badge', '다 함께'));
    card.set('todo');

    async function run(withMic) {
      if (running) running.stop();
      el.classList.add('busy'); el.classList.remove('done', 'todo', 'next');
      const bar = tag('div', 'bar'), fill = tag('i'), say = tag('p', 'say'), stop = button('ghost', '■ 멈춤', () => finish(false));
      bar.append(fill);
      stage.replaceChildren(bar, say);
      acts.replaceChildren(stop);
      let frame = 0, rec = null, over = false;
      const finish = (keep) => {
        if (over) return;
        over = true;
        cancelAnimationFrame(frame);
        if (rec && !keep) rec.stop();
        running = null;
        el.classList.remove('busy', 'reading', 'recording');
        if (!keep) { words.paint(0); stage.replaceChildren(); refresh(); }
      };
      running = { stop: () => finish(false), mic: withMic };
      let stream = null;
      if (withMic) {
        say.textContent = '마이크 확인 중…';
        try { stream = await microphone(); }
        catch { finish(false); stage.replaceChildren(tag('p', 'say warn', '마이크를 쓸 수 없습니다. 브라우저 설정에서 이 사이트의 마이크를 허용해 주세요.')); return; }
        if (over) return;
      }
      const duration = cue.end - cue.start, t0 = performance.now();
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const step = () => {
        const elapsed = (performance.now() - t0) / 1000, p = practicePhase(elapsed, duration);
        fill.style.width = `${(p.progress * 100).toFixed(1)}%`;
        words.paint(p.progress);
        if (withMic && !rec && elapsed >= LEAD - PREROLL) rec = startRecording(stream);
        if (p.phase === 'ready') { say.replaceChildren(tag('b', 'count', String(p.count)), withMic ? ' 녹음 준비' : ' 준비'); }
        else if (p.phase === 'read') {
          el.classList.add('reading'); if (withMic) el.classList.add('recording');
          say.textContent = `${withMic ? '● 녹음 중' : '읽으세요'} · ${p.left.toFixed(1)}초`;
        } else if (withMic && elapsed < LEAD + duration + TAIL) say.textContent = '● 마무리 중…';
        else {
          finish(true);
          if (withMic) review(rec);
          else { say.textContent = `끝 — ${duration.toFixed(1)}초 안에 읽었으면 딱 맞습니다.`; acts.replaceChildren(); setTimeout(() => { if (!running) { words.paint(0); stage.replaceChildren(); refresh(); } }, 1800); }
          return;
        }
        frame = requestAnimationFrame(step);
      };
      step();
    }

    async function review(rec) {
      const take = await rec.stop();
      unsent++;
      let pending = true;
      const settle = () => { if (pending) { pending = false; unsent--; } };
      const url = URL.createObjectURL(take.blob);
      const audio = tag('audio'); audio.controls = true; audio.src = url;
      const note = tag('p', 'say', '들어 보고 괜찮으면 보내 주세요.');
      stage.replaceChildren(audio, note);
      el.classList.add('busy');
      const send = button('primary', '보내기 ✓', async () => {
        send.disabled = redo.disabled = true; note.textContent = '보내는 중…';
        try {
          const part = partOf(cue);
          takes[keyOf(cue)] = await uploadTake({ cue: cue.n, role: part, reader: ROLES[part].reader || '', ...take });
          if (lastTake[keyOf(cue)]) URL.revokeObjectURL(lastTake[keyOf(cue)]);
          lastTake[keyOf(cue)] = url;
          settle();
          el.classList.remove('busy'); words.paint(0); stage.replaceChildren();
          refresh({ scroll: true });
        } catch {
          note.textContent = '보내지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.';
          send.disabled = redo.disabled = false;
        }
      });
      const redo = button('ghost', '다시 녹음', () => { settle(); URL.revokeObjectURL(url); el.classList.remove('busy'); words.paint(0); run(true); });
      const drop = button('ghost', '취소', () => { settle(); URL.revokeObjectURL(url); el.classList.remove('busy'); words.paint(0); stage.replaceChildren(); refresh(); });
      acts.replaceChildren(send, redo, drop);
    }
    return card;
  }

  refresh();
}
