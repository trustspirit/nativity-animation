// Writes script.txt — the narration as plain text, generated from src/script.js so the two never drift.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { SCENES, CUES, ROLES, DURATION } from '../src/script.js';
import { syllables } from '../src/timeline.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const name = (key) => (ROLES[key].reader ? `${ROLES[key].label} (${ROLES[key].reader})` : ROLES[key].label);

export function scriptText() {
  const total = CUES.reduce((sum, c) => sum + syllables(c.text), 0);
  const out = [
    '예수 그리스도의 탄생 — 낭독 대본',
    `전체 ${clock(DURATION)} · 자막 ${CUES.length}개 · 약 ${total}음절`,
    '',
    '읽는 법: [번호] 시작 시각  역할 — 본문. 경전 인용은 끝에 출처가 붙습니다.',
    '경전 인용은 교회 공식 사이트(churchofjesuschrist.org, 한국어)의 본문 그대로입니다.',
    '장면 6의 "주의 음성"은 제3니파이 1:13 전체이며 한 글자도 바꾸지 않습니다.',
    '',
    '역할',
    ...Object.keys(ROLES).map((key) => `  ${name(key)}${key === 'all' ? ' — 모두 함께 읽습니다' : ''}`),
  ];
  for (const scene of SCENES) {
    out.push('', '─'.repeat(40), `장면 ${scene.id}. ${scene.title}  (${clock(scene.start)}–${clock(scene.end)})`, '─'.repeat(40));
    for (const cue of CUES.filter((c) => c.start >= scene.start && c.start < scene.end)) {
      const mark = cue.source ? `  〔${cue.source}${cue.verified ? '' : ' · 본문 확인 필요'}〕` : '';
      out.push('', `[${cue.n}] ${clock(cue.start)}  ${name(cue.role)}`, ...cue.text.split('\n').map((line) => `    ${line}`));
      if (mark) out.push(mark.trimStart().padStart(mark.trimStart().length + 4));
    }
  }
  return `${out.join('\n')}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = fileURLToPath(new URL('../script.txt', import.meta.url));
  await writeFile(file, scriptText(), 'utf8');
  console.log(`script.txt 를 만들었습니다 (${CUES.length}개 자막)`);
}
