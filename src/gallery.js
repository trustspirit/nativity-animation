// Gallery of every drawing, so the whole look can be reviewed on one page.
import { el, W, H, C } from './svg.js';
import { makeFx, paperOverlay } from './art/paper.js';
import { figure, child, baby } from './art/figures.js';
import { CAST } from './art/cast.js';
import * as A from './art/animals.js';
import * as B from './art/buildings.js';
import * as N from './art/nature.js';
import * as S from './art/backdrops.js';

const main = document.getElementById('main');
const nav = document.getElementById('nav');
let section = 0;

function heading(text) {
  const id = `s${++section}`;
  el('h2', { id }, main).textContent = text;
  const a = document.createElement('a');
  a.href = `#${id}`; a.textContent = text;
  nav.appendChild(a);
}

function frame(caption, draw) {
  const fig = document.createElement('figure');
  const svg = el('svg', { class: 'frame', viewBox: `0 0 ${W} ${H}` }, fig);
  const fx = makeFx(svg);
  draw(svg, fx);
  paperOverlay(svg, fx);
  const cap = document.createElement('figcaption');
  cap.textContent = caption;
  fig.appendChild(cap);
  main.appendChild(fig);
}

/** Plain paper sheet with a sand floor, for line-ups. */
function sheet(svg, fx, floor = 700) {
  el('rect', { width: W, height: H, fill: C.cream }, svg);
  el('path', { d: `M0,${floor} Q800,${floor - 30} 1600,${floor} L1600,900 L0,900Z`, fill: C.sand, filter: fx.lift }, svg);
}
function label(svg, x, y, text, size = 24) {
  text.split('\n').forEach((line, i) => {
    el('text', { x, y: y + i * (size + 4), 'text-anchor': 'middle', 'font-family': 'Gowun Dodum', 'font-size': i ? size - 4 : size, fill: i ? '#7a6e5e' : '#4a3f33' }, svg).textContent = line;
  });
}
function lineup(svg, fx, people, { y = 700, s = 1.2, x0, gap } = {}) {
  gap = gap || (W - 160) / people.length;
  x0 = x0 ?? 80 + gap / 2;
  people.forEach(([name, o, extra = {}], i) => {
    const x = x0 + i * gap;
    (extra.child ? child : figure)(svg, fx, { ...o, x, y, s, blinkOffset: i * 0.37, ...extra });
    label(svg, x, y + 56, name);
  });
}

// ---------------- people ----------------
heading('인물');
frame('고대 선지자 — 구약과 몰몬경', (svg, fx) => {
  sheet(svg, fx);
  lineup(svg, fx, [
    ['이사야', CAST.isaiah, { pose: 'raise1' }], ['미가', CAST.micah, { pose: 'open' }], ['리하이', CAST.lehi], ['니파이', CAST.nephi],
    ['베냐민 왕', CAST.benjamin, { pose: 'open' }], ['앨마', CAST.alma, { pose: 'point' }], ['사무엘\n레이맨인', CAST.samuel, { pose: 'raise' }], ['니파이\n제3니파이', CAST.nephi3, { pose: 'pray' }],
  ]);
});
frame('성탄 — 하늘의 사자, 거룩한 가족, 목자, 박사 (천사는 날개 없이 빛으로)', (svg, fx) => {
  sheet(svg, fx);
  lineup(svg, fx, [
    ['가브리엘', CAST.gabriel, { pose: 'open' }], ['주의 사자', CAST.angel, { pose: 'raise1' }], ['마리아', CAST.mary, { pose: 'hold', baby: true }], ['요셉', CAST.joseph],
    ['목자', CAST.shepherdOld], ['젊은 목자', CAST.shepherdYoung, { mood: 'awe' }], ['목동', CAST.shepherdBoy, { child: true, mood: 'joy', prop: 'lamb', pose: 'hold' }],
    ['박사 1', CAST.magi1, { pose: 'hold' }], ['박사 2', CAST.magi2, { pose: 'hold' }], ['박사 3', CAST.magi3, { pose: 'hold' }],
  ], { s: 1.05 });
});
frame('후기와 오늘 — 조셉 스미스, 사도, 오늘의 가족, 군중', (svg, fx) => {
  sheet(svg, fx);
  lineup(svg, fx, [
    ['조셉 스미스\n1830', CAST.josephSmith], ['사도\n2000', CAST.apostle, { pose: 'open' }], ['아버지', CAST.father], ['어머니', CAST.mother, { mood: 'joy' }],
    ['딸', CAST.girl, { child: true, mood: 'joy' }], ['아들', CAST.boy, { child: true, pose: 'wave' }],
    ['백성\n니파이', CAST.nephiteMan], ['백성\n니파이', CAST.nephiteWoman], ['마을 사람\n베들레헴', CAST.townsman], ['마을 사람\n베들레헴', CAST.townswoman],
  ], { s: 1.05 });
});
frame('자세와 표정 — 같은 인물로 바꿔 본 모습', (svg, fx) => {
  sheet(svg, fx, 840);
  const poses = [['쉬기', 'rest'], ['두 팔 들기', 'raise'], ['한 팔 들기', 'raise1'], ['들고 있기', 'hold'], ['기도 (팔짱)', 'pray'], ['가리키기', 'point'], ['맞이하기', 'open'], ['손 흔들기', 'wave']];
  poses.forEach(([name, pose], i) => { figure(svg, fx, { ...CAST.nephi, x: 130 + i * 190, y: 380, s: 0.95, pose, blinkOffset: i * 0.3 }); label(svg, 130 + i * 190, 420, name, 22); });
  const moods = [['평온', 'calm'], ['기쁨', 'joy'], ['놀람', 'awe'], ['잠', 'sleep'], ['슬픔', 'sorrow']];
  moods.forEach(([name, mood], i) => { figure(svg, fx, { ...CAST.mary, x: 130 + i * 190, y: 800, s: 0.95, mood, blink: mood === 'calm' }); label(svg, 130 + i * 190, 836, name, 22); });
  figure(svg, fx, { ...CAST.mary, x: 1150, y: 800, s: 0.95, kneel: true, pose: 'pray' });
  label(svg, 1150, 836, '무릎 꿇기', 22);
  B.stable(svg, fx, { x: 1420, y: 800, w: 260, s: 0.8 });
  baby(svg, fx, { x: 1420, y: 770, s: 0.8 });
  label(svg, 1420, 836, '구유의 아기', 22);
});

// ---------------- animals ----------------
heading('동물');
frame('양, 어린 양, 나귀, 소, 낙타, 비둘기', (svg, fx) => {
  sheet(svg, fx);
  const row = [['양', A.sheep, 150, 1.5], ['어린 양', A.lamb, 340, 1.5], ['나귀', A.donkey, 560, 1.3], ['소', A.ox, 850, 1.3], ['낙타', A.camel, 1170, 1.25]];
  row.forEach(([name, fn, x, s]) => { fn(svg, fx, { x, y: 700, s }); label(svg, x + 10, 756, name); });
  A.dove(svg, fx, { x: 1440, y: 360, s: 1.6 });
  label(svg, 1440, 460, '비둘기');
  A.sheep(svg, fx, { x: 280, y: 520, s: 0.8, face: -1 });
  for (const [x, y, s] of [[600, 250, 1], [660, 220, 0.8], [720, 270, 0.9]]) A.bird(svg, fx, { x, y, s });
  label(svg, 660, 320, '먼 새', 20);
});

// ---------------- buildings ----------------
heading('건물');
frame('고대 근동 — 예루살렘 성전, 성벽, 집, 여관', (svg, fx) => {
  sheet(svg, fx, 720);
  B.templeJerusalem(svg, fx, { x: 360, y: 640, s: 0.85 }); label(svg, 360, 690, '예루살렘 성전');
  B.cityWall(svg, fx, { x: 1180, y: 380, w: 520, s: 0.8 }); label(svg, 1180, 420, '성벽');
  B.house(svg, fx, { x: 820, y: 640, stairs: true }); label(svg, 830, 690, '집 (바깥 계단)');
  B.house(svg, fx, { x: 1060, y: 640, w: 130, h: 160, color: C.stoneLight, lit: true }); label(svg, 1060, 690, '집 (불 켜짐)');
  B.inn(svg, fx, { x: 1360, y: 640, s: 0.9 }); label(svg, 1360, 690, '여관');
});
frame('여정과 탄생 — 마구간, 광야의 장막, 니파이의 배', (svg, fx) => {
  sheet(svg, fx, 720);
  B.stable(svg, fx, { x: 330, y: 660 }); label(svg, 330, 700, '마구간과 구유');
  B.tent(svg, fx, { x: 740, y: 660, s: 1.2 }); B.tent(svg, fx, { x: 860, y: 600, s: 0.7, color: C.robeOchre }); label(svg, 760, 700, '광야의 장막');
  B.ship(svg, fx, { x: 1260, y: 660, s: 1.1 }); label(svg, 1260, 700, '니파이의 배');
});
frame('바다 건너와 후기 — 계단식 성전, 초가집, 통나무집, 농가, 오늘의 교회 건물', (svg, fx) => {
  sheet(svg, fx, 720);
  B.steppedTemple(svg, fx, { x: 230, y: 660, s: 0.85 }); label(svg, 230, 700, '계단식 성전');
  B.thatchHouse(svg, fx, { x: 520, y: 660 }); label(svg, 520, 700, '니파이 사람의 집');
  B.logHouse(svg, fx, { x: 790, y: 660, s: 0.75 }); label(svg, 790, 700, '통나무집\n1830');
  B.farmhouse(svg, fx, { x: 1080, y: 660, s: 0.7 }); label(svg, 1080, 700, '농가\n1832');
  B.chapel(svg, fx, { x: 1400, y: 660, s: 0.6, lit: true }); label(svg, 1400, 700, '오늘의 교회 건물');
});

// ---------------- nature ----------------
heading('자연');
frame('대추야자, 올리브, 사이프러스, 활엽수, 덤불, 풀, 바위, 꽃', (svg, fx) => {
  sheet(svg, fx);
  N.palm(svg, fx, { x: 150, y: 700, h: 380, lean: 60 }); label(svg, 190, 756, '대추야자');
  N.olive(svg, fx, { x: 460, y: 700, s: 1.2 }); label(svg, 460, 756, '올리브');
  N.cypress(svg, fx, { x: 700, y: 700, h: 380 }); label(svg, 700, 756, '사이프러스');
  N.oak(svg, fx, { x: 960, y: 700, s: 1.1 }); label(svg, 960, 756, '활엽수\n뉴욕·오하이오');
  N.bush(svg, fx, { x: 1220, y: 700 }); label(svg, 1220, 756, '덤불');
  N.grass(svg, fx, { x: 1340, y: 700, s: 1.4 }); label(svg, 1340, 756, '풀');
  N.rock(svg, fx, { x: 1450, y: 700 }); label(svg, 1450, 756, '바위');
  N.flowers(svg, fx, { x: 1540, y: 700, s: 1.3 }); label(svg, 1540, 756, '꽃');
});

// ---------------- composed backgrounds ----------------
heading('배경 장면');
frame('주전 약 740년 · 예루살렘 — 이사야의 예언', (svg, fx) => {
  S.sky(svg, fx, 'day');
  S.sun(svg, fx, 1380, 150, 60);
  S.cloud(svg, fx, 300, 170, 1.1); S.cloud(svg, fx, 900, 120, 0.8);
  S.hills(svg, fx, 500, '#9fb08c', { seed: 3, filter: 'far' });
  B.cityWall(svg, fx, { x: 1050, y: 560, w: 900, s: 0.7 });
  B.templeJerusalem(svg, fx, { x: 1150, y: 520, s: 0.7 });
  B.house(svg, fx, { x: 720, y: 560, s: 0.7 }); B.house(svg, fx, { x: 860, y: 560, w: 120, h: 150, s: 0.7, color: C.stoneLight });
  S.hills(svg, fx, 620, '#c9a86e', { seed: 8, amp: 20 });
  N.olive(svg, fx, { x: 140, y: 700, s: 1.1 }); N.olive(svg, fx, { x: 1480, y: 690, s: 0.9, seed: 9 });
  S.hills(svg, fx, 720, '#b08d55', { seed: 5, amp: 14 });
  figure(svg, fx, { ...CAST.isaiah, x: 560, y: 800, s: 1.2, pose: 'raise1' });
  figure(svg, fx, { ...CAST.townsman, x: 820, y: 810, s: 1, face: -1 });
  figure(svg, fx, { ...CAST.townswoman, x: 940, y: 815, s: 0.95, face: -1, blinkOffset: 1 });
  child(svg, fx, { ...CAST.shepherdBoy, x: 1040, y: 820, face: -1, mood: 'awe' });
  N.grass(svg, fx, { x: 300, y: 820 }); N.grass(svg, fx, { x: 1300, y: 830, s: 1.2 });
});
frame('주전 600년 · 광야 — 리하이의 가족', (svg, fx) => {
  S.sky(svg, fx, 'dusk');
  S.sun(svg, fx, 980, 520, 80, '#fbd38a');
  S.hills(svg, fx, 560, '#c98a5a', { seed: 11, amp: 60, step: 260, filter: 'far' });
  S.hills(svg, fx, 650, '#d9a066', { seed: 12, amp: 40, step: 300 });
  B.tent(svg, fx, { x: 1240, y: 690, s: 1.2 }); B.tent(svg, fx, { x: 1440, y: 660, s: 0.8, color: C.robeOchre });
  N.palm(svg, fx, { x: 120, y: 720, h: 420, lean: 70 }); N.palm(svg, fx, { x: 1560, y: 690, h: 280, lean: -50, seed: 4 });
  S.hills(svg, fx, 740, '#b9773f', { seed: 13, amp: 16 });
  A.camel(svg, fx, { x: 960, y: 800, s: 1.1, face: -1 });
  figure(svg, fx, { ...CAST.lehi, x: 470, y: 820, s: 1.1, pose: 'open' });
  figure(svg, fx, { ...CAST.nephi, x: 640, y: 820, s: 1.05, face: -1 });
  figure(svg, fx, { ...CAST.townswoman, x: 750, y: 824, s: 0.95, face: -1, blinkOffset: 2 });
});
frame('바다 건너 — 약속의 땅으로', (svg, fx) => {
  S.sky(svg, fx, 'day');
  S.cloud(svg, fx, 260, 140, 1); S.cloud(svg, fx, 1200, 200, 1.3); S.cloud(svg, fx, 700, 90, 0.7);
  S.sea(svg, fx, 600);
  const boat = el('g', {}, svg);
  B.ship(boat, fx, { x: 800, y: 720, s: 1.2 });
  el('animateTransform', { attributeName: 'transform', type: 'rotate', values: '-1.5 800 720;1.5 800 720;-1.5 800 720', dur: '6s', repeatCount: 'indefinite' }, boat);
  for (const [x, y, s] of [[300, 300, 1], [360, 270, 0.8], [1320, 360, 0.9]]) A.bird(svg, fx, { x, y, s, color: '#3a4a5a' });
  S.sea(svg, fx, 780, { color: '#2f5f76', bands: 2 });
});
frame('그리스도 탄생 · 베들레헴 들판 — 목자들에게 나타난 주의 사자', (svg, fx) => {
  S.sky(svg, fx, 'night', { seed: 4 });
  S.newStar(svg, fx, 360, 120, 20);
  S.hills(svg, fx, 470, '#2b3d52', { seed: 21, filter: 'far' });
  for (const [x, w, h] of [[180, 90, 80], [270, 70, 110], [360, 110, 80], [470, 80, 95]]) B.house(svg, fx, { x, y: 470, w, h, s: 0.7, color: '#4a5a70', lit: true, door: false });
  S.hills(svg, fx, 600, '#2f5a5e', { seed: 22, amp: 60 });
  figure(svg, fx, { ...CAST.angel, x: 1120, y: 560, s: 1.15, pose: 'open', mood: 'joy' });
  S.hills(svg, fx, 720, '#244a55', { seed: 23, amp: 20 });
  for (const [x, y, s, f] of [[250, 760, 1, 1], [380, 790, 0.9, 1], [520, 770, 0.85, -1], [180, 820, 1.1, 1], [640, 810, 0.8, 1]]) A.sheep(svg, fx, { x, y, s, face: f });
  A.lamb(svg, fx, { x: 450, y: 830 });
  figure(svg, fx, { ...CAST.shepherdOld, x: 790, y: 830, s: 1.1, mood: 'awe' });
  figure(svg, fx, { ...CAST.shepherdYoung, x: 920, y: 836, s: 1.05, mood: 'awe', pose: 'raise1' });
  child(svg, fx, { ...CAST.shepherdBoy, x: 690, y: 840, s: 1.1, mood: 'awe' });
});
frame('같은 밤 · 바다 건너 — 해가 져도 어둡지 않음', (svg, fx) => {
  S.sky(svg, fx, 'sign');
  S.newStar(svg, fx, 1180, 160, 28);
  S.hills(svg, fx, 520, '#d79a5e', { seed: 31, filter: 'far' });
  B.steppedTemple(svg, fx, { x: 1160, y: 600, s: 0.95 });
  B.thatchHouse(svg, fx, { x: 300, y: 620, s: 0.9 }); B.thatchHouse(svg, fx, { x: 520, y: 600, w: 130, s: 0.75 });
  N.palm(svg, fx, { x: 760, y: 640, h: 300, lean: 30, seed: 7 });
  S.hills(svg, fx, 680, '#b97a45', { seed: 32, amp: 20 });
  figure(svg, fx, { ...CAST.nephi3, x: 640, y: 830, s: 1.15, pose: 'raise', mood: 'joy' });
  figure(svg, fx, { ...CAST.nephiteMan, x: 820, y: 830, s: 1.05, pose: 'point', mood: 'awe' });
  figure(svg, fx, { ...CAST.nephiteWoman, x: 940, y: 834, s: 1, mood: 'awe', blinkOffset: 1 });
  child(svg, fx, { ...CAST.nephiteWoman, x: 1040, y: 840, s: 1.1, mood: 'joy', pose: 'wave' });
  figure(svg, fx, { ...CAST.nephiteMan, x: 400, y: 840, s: 1.05, mood: 'awe', face: 1, skin: C.skin2, robe: C.robeRed });
});
frame('주후 1830년 · 뉴욕 페이에트 — 교회의 조직', (svg, fx) => {
  S.sky(svg, fx, 'spring');
  S.cloud(svg, fx, 380, 150, 1.2); S.cloud(svg, fx, 1250, 110, 0.9);
  S.hills(svg, fx, 520, '#8fae7a', { seed: 41, filter: 'far' });
  N.oak(svg, fx, { x: 160, y: 640, s: 1.2 }); N.oak(svg, fx, { x: 1460, y: 640, s: 1.05, seed: 7, color: C.leafLight });
  B.logHouse(svg, fx, { x: 820, y: 640 });
  S.hills(svg, fx, 660, '#7d9e66', { seed: 42, amp: 16 });
  B.fence(svg, fx, { x: 300, y: 700, w: 420 });
  figure(svg, fx, { ...CAST.josephSmith, x: 640, y: 820, s: 1.1, pose: 'open' });
  figure(svg, fx, { outfit: 'coat1830', coat: '#4a4a3e', hair: 'short', hairColor: C.hairBrown, beard: C.hairBrown, beardStyle: 'short', skin: C.skin1, x: 830, y: 824, s: 1.05, face: -1 });
  figure(svg, fx, { outfit: 'dress', robe: '#5d6b8a', robe2: C.cream, hair: 'bun', hairColor: C.hairBrown, skin: C.skin1, x: 950, y: 826, s: 1, face: -1, mood: 'joy' });
  N.flowers(svg, fx, { x: 1150, y: 840, s: 1.2 }); N.flowers(svg, fx, { x: 420, y: 860, color: C.gold });
});
frame('오늘 — 성탄의 저녁, 교회로 가는 가족', (svg, fx) => {
  S.sky(svg, fx, 'dusk');
  S.newStar(svg, fx, 1300, 120, 14);
  S.hills(svg, fx, 560, '#6d6a7a', { seed: 51, filter: 'far' });
  B.chapel(svg, fx, { x: 1000, y: 680, lit: true });
  N.oak(svg, fx, { x: 260, y: 690, s: 1.1, color: '#5d7550' });
  S.hills(svg, fx, 690, '#4f5d55', { seed: 52, amp: 12 });
  figure(svg, fx, { ...CAST.father, x: 560, y: 820, s: 1.05 });
  figure(svg, fx, { ...CAST.mother, x: 680, y: 824, s: 1, mood: 'joy' });
  child(svg, fx, { ...CAST.girl, x: 770, y: 830, s: 1.1, mood: 'joy' });
  child(svg, fx, { ...CAST.boy, x: 460, y: 830, s: 1.1, pose: 'wave', mood: 'joy' });
  const snow = el('g', { fill: C.white, opacity: 0.85 }, svg);
  for (let i = 0; i < 60; i++) {
    const x = (i * 137) % 1600, y = (i * 263) % 700;
    const f = el('circle', { cx: x, cy: y, r: 2 + (i % 3) }, snow);
    el('animateTransform', { attributeName: 'transform', type: 'translate', values: `0 0;${(i % 5) * 6 - 12} 200`, dur: `${8 + (i % 5)}s`, repeatCount: 'indefinite', begin: `-${i % 7}s` }, f);
  }
});
