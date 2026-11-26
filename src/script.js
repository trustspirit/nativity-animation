// The single source of truth for the film's timing and every spoken word.
// Edit reader names in ROLES to assign parts; give two roles the same name to merge them.

export const DURATION = 600;

export const SCENES = [
  { id: 1, key: 'promise', title: '오래된 약속', start: 0, end: 70 },
  { id: 2, key: 'annunciation', title: '가브리엘과 마리아', start: 70, end: 140 },
  { id: 3, key: 'journey', title: '베들레헴으로 가는 길', start: 140, end: 205 },
  { id: 4, key: 'manger', title: '마구간과 구유', start: 205, end: 280 },
  { id: 5, key: 'shepherds', title: '목자와 천사', start: 280, end: 365 },
  { id: 6, key: 'nephites', title: '니파이 땅의 표적', start: 365, end: 430 },
  { id: 7, key: 'simeon', title: '성전의 시므온', start: 430, end: 485 },
  { id: 8, key: 'magi', title: '동방 박사', start: 485, end: 560 },
  { id: 9, key: 'light', title: '세상의 빛', start: 560, end: 600 },
];

const role = (label, color) => ({ label, color, reader: '' });
export const ROLES = {
  narr1: role('해설 1', '#f3e3b8'), narr2: role('해설 2', '#f3e3b8'), narr3: role('해설 3', '#f3e3b8'),
  narr4: role('해설 4', '#f3e3b8'), narr5: role('해설 5', '#f3e3b8'), narr6: role('해설 6', '#f3e3b8'),
  narr7: role('해설 7', '#f3e3b8'), narr8: role('해설 8', '#f3e3b8'), narr9: role('해설 9', '#f3e3b8'),
  isaiah: role('이사야', '#8fd3c8'), samuel: role('레이맨인 사무엘', '#e8a86a'),
  gabriel: role('가브리엘', '#ffe08a'), angel: role('천사', '#ffe08a'),
  shepherd1: role('목자 1', '#b9d98c'), shepherd2: role('목자 2', '#9cc7e8'),
  lord: role('주의 음성', '#ffffff'), simeon: role('시므온', '#d9b8f0'),
  magi1: role('동방 박사 1', '#f0a8a0'), magi2: role('동방 박사 2', '#a8c0f0'), magi3: role('동방 박사 3', '#c8e0a0'),
  all: role('전원', '#ffd166'),
};

// Placeholder cues; the full narration replaces these.
export const CUES = SCENES.flatMap((s, i) => [
  { n: i * 2 + 1, role: `narr${s.id}`, start: s.start + 5, end: s.start + 10, text: `${s.title}` },
  { n: i * 2 + 2, role: `narr${s.id}`, start: s.start + 14, end: s.start + 20, text: `장면 ${s.id}의 둘째 자막` },
]);
