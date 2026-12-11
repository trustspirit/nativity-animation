// Gallery of every drawing, so the whole look can be reviewed on one page.
import { el, W, H, C } from './svg.js';
import { makeFx, paperOverlay } from './art/paper.js';
import { figure, child, baby } from './art/figures.js';
import { CAST } from './art/cast.js';
import * as A from './art/animals.js';
import * as B from './art/buildings.js';
import * as N from './art/nature.js';
import * as Sets from './scenes/sets.js';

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
const SETS = [
  ['주전 약 740년 · 예루살렘 — 이사야의 예언', Sets.jerusalem],
  ['주전 약 700년 · 베들레헴이 보이는 언덕 — 미가', Sets.micahHill],
  ['주전 600년 · 광야 — 리하이의 가족', Sets.wilderness],
  ['바다 건너 — 약속의 땅으로', Sets.sea],
  ['니파이의 시현 — 나사렛의 처녀', Sets.vision],
  ['주전 약 124년 · 베냐민 왕의 탑', Sets.benjaminTower],
  ['주전 약 83년 · 기드온 — 앨마의 간증', Sets.gideon],
  ['주전 약 6년 · 제이라헤믈라 성벽 — 레이맨인 사무엘', Sets.samuelWall],
  ['나사렛 — 마리아를 찾아온 가브리엘', Sets.nazareth],
  ['베들레헴으로 가는 길 — 요셉과 마리아', Sets.journey],
  ['베들레헴의 마구간 — 구유에 누인 아기', Sets.stableNight],
  ['그리스도 탄생 · 베들레헴 들판 — 목자들에게 나타난 주의 사자', Sets.shepherdsField],
  ['제이라헤믈라 — 종일 기도하는 니파이', Sets.zarahemla],
  ['같은 밤 · 바다 건너 — 해가 져도 어둡지 않음', Sets.signNight],
  ['동방 — 별을 따라온 박사들', Sets.magiDesert],
  ['주후 1830년 · 뉴욕 페이에트 — 교회의 조직', Sets.fayette],
  ['주후 1832년 · 오하이오 하이럼 — 조셉 스미스의 간증', Sets.hiram],
  ['주후 2000년 — 사도들의 간증', Sets.apostles],
  ['오늘 — 성탄의 저녁, 교회로 가는 가족', Sets.today],
];
for (const [caption, set] of SETS) frame(caption, (svg, fx) => {
  const L = Sets.makeLayers(svg);
  const parts = set(L, fx);
  if (parts.night) { parts.night.setAttribute('opacity', 0); parts.lit.setAttribute('opacity', 0); }
});
