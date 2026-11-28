// The single source of truth for the film's timing and every spoken word.
// Edit reader names in ROLES to assign parts; give two roles the same name to merge them.

export const DURATION = 697;
export const syllableBudget = 2300;

export const SCENES = [
  { id: 1, key: 'opening', title: '여는 장면', start: 0, end: 40 },
  { id: 2, key: 'old-testament', title: '오래된 약속', start: 40, end: 140 },
  { id: 3, key: 'book-of-mormon', title: '바다 건너의 예언', start: 140, end: 315 },
  { id: 4, key: 'bethlehem', title: '베들레헴의 밤', start: 315, end: 485 },
  { id: 5, key: 'same-night', title: '같은 밤, 바다 건너', start: 485, end: 590 },
  { id: 6, key: 'latter-days', title: '오늘까지 이어지는 증거', start: 590, end: 697 },
];

const role = (label, color) => ({ label, color, reader: '' });
const NARR = '#f3e3b8';
export const ROLES = {
  narr1: role('해설 1', NARR), narr2: role('해설 2', NARR), narr3: role('해설 3', NARR), narr4: role('해설 4', NARR), narr5: role('해설 5', NARR),
  isaiah: role('이사야', '#c9a8e0'), micah: role('미가', '#e8c07a'),
  nephi: role('니파이', '#a8d08c'), visionAngel: role('시현의 천사', '#ffe9a8'),
  benjamin: role('베냐민 왕', '#f0a890'), alma: role('앨마', '#9cc0ec'), samuel: role('레이맨인 사무엘', '#e8a86a'),
  gabriel: role('가브리엘', '#ffe08a'), angel: role('주의 사자', '#ffe08a'),
  magi: role('박사', '#f0a8c8'), lord: role('주의 음성', '#ffffff'),
  josephSmith: role('조셉 스미스', '#b8d8e8'), apostle: role('사도', '#d8d0b8'),
  all: role('전원', '#ffd166'),
};

// ---------------------------------------------------------------------------------------------
// The narration. Each row: [seconds into the scene, length in seconds, role, text, scripture source].
// A row with a source is a quotation copied from the official text (see src/scripture.js);
// rows without one are narration written for this film.
// The words of the Lord in scene 5 are 3 Nephi 1:13 in full — never shorten or reword them.
// ---------------------------------------------------------------------------------------------
const NARRATION = {
  1: [
    [5, 6.7, 'narr1', '한 아기의 탄생을 두고\n수천 년 동안 선지자들이 증거했습니다'],
    [14.5, 6.4, 'narr1', '예루살렘에서, 바다 건너 아메리카에서,\n그리고 오늘날까지'],
    [23.7, 3.6, 'narr1', '그 약속의 시간을 따라가 봅니다'],
  ],
  2: [
    [3, 6.4, 'narr1', '주전 약 740년, 예루살렘\n선지자 이사야가 한 표적을 전했습니다'],
    [11.1, 5.7, 'isaiah', '그러므로 주께서 친히\n징조를 너희에게 주실 것이라', '이사야 7:14'],
    [17.5, 4.7, 'isaiah', '보라 처녀가 잉태하여\n아들을 낳을 것이요', '이사야 7:14'],
    [22.9, 3.9, 'isaiah', '그의 이름을 임마누엘이라 하리라', '이사야 7:14'],
    [28.5, 5.7, 'narr1', '임마누엘,\n‘하나님이 우리와 함께 계시다’는 뜻입니다'],
    [35.9, 7.2, 'isaiah', '이는 한 아기가 우리에게 났고\n한 아들을 우리에게 주신 바 되었는데', '이사야 9:6'],
    [43.8, 6.4, 'isaiah', '그의 어깨에는 정사를 메었고\n그의 이름은 기묘자라, 모사라,', '이사야 9:6'],
    [50.9, 7.7, 'isaiah', '전능하신 하나님이라, 영존하시는 아버지라,\n평강의 왕이라 할 것임이라', '이사야 9:6'],
    [61.2, 7.4, 'narr1', '같은 시대의 선지자 미가는\n그분이 나실 마을의 이름까지 말했습니다'],
    [70.3, 5.9, 'micah', '베들레헴에브라다야 너는\n유다족속 중에 작을지라도', '미가 5:2'],
    [76.9, 5.7, 'micah', '이스라엘을 다스릴 자가\n네게서 내게로 나올 것이라', '미가 5:2'],
    [83.3, 4.2, 'micah', '그의 근본은 상고에,\n영원에 있느니라', '미가 5:2'],
    [90.2, 5.2, 'narr1', '그리고 수백 년 동안,\n이스라엘은 기다렸습니다'],
  ],
  3: [
    [3.0, 6.9, 'narr2', '주전 600년, 선지자 리하이는\n가족을 이끌고 예루살렘을 떠났습니다'],
    [10.8, 4.9, 'narr2', '그는 메시야가 오실 때를\n햇수로 말했습니다'],
    [17.3, 6.4, 'nephi', '참으로 나의 부친이\n예루살렘을 떠나신 때로부터 육백 년에,', '니파이전서 10:4'],
    [24.6, 7.4, 'nephi', '주 하나님께서 유대인들 가운데\n한 선지자를 일으키시리라 하셨으니,', '니파이전서 10:4'],
    [32.9, 4.9, 'nephi', '곧 메시야 즉 달리 말하자면\n세상의 구주시라.', '니파이전서 10:4'],
    [39.4, 7.7, 'narr2', '리하이의 아들 니파이는 시현 중에\n멀리 나사렛의 한 처녀를 보았습니다'],
    [48.7, 4.7, 'visionAngel', '보라, 네가 보는 처녀는\n육의 방식에 의하면', '니파이전서 11:18'],
    [54.3, 3.4, 'visionAngel', '하나님 아들의 어머니시니라', '니파이전서 11:18'],
    [58.6, 6.4, 'visionAngel', '하나님의 어린 양 곧 참으로\n영원하신 아버지의 아들을 보라!', '니파이전서 11:21'],
    [66.6, 7.7, 'narr2', '거의 오백 년 뒤, 베냐민 왕은\n천사에게 들은 말씀을 백성에게 전했습니다'],
    [75.9, 6.7, 'benjamin', '그리고 그는 예수 그리스도, 하나님의 아들,\n하늘과 땅의 아버지,', '모사이야서 3:8'],
    [83.5, 4.2, 'benjamin', '그의 모친은 마리아라 칭하여지리라.', '모사이야서 3:8'],
    [89.3, 5.9, 'narr2', '선지자 앨마는\n그분이 어떻게 나실지를 증거했습니다'],
    [96.8, 7.7, 'alma', '또 보라, 그는 우리 선조들의 땅인\n예루살렘에서 마리아에게서 나시리니,', '앨마서 7:10'],
    [105.4, 8.9, 'alma', '성신의 권능으로 덮으심을 입고 잉태하여,\n아들을 낳으리니, 곧 하나님의 아들이니라.', '앨마서 7:10'],
    [115.9, 7.7, 'narr2', '그리고 그분이 나시기 다섯 해 전,\n레이맨인 사무엘이 성벽 위에 섰습니다'],
    [125.2, 4.7, 'samuel', '보라, 내가 너희에게\n한 가지 표적을 주노니,', '힐라맨서 14:2'],
    [130.8, 4.4, 'samuel', '곧 오 년이 지나고 나서,\n보라, 그러고 나면', '힐라맨서 14:2'],
    [136.1, 7.7, 'samuel', '하나님의 아들이 그의 이름을 믿게 될\n모든 자를 구속하시려 오시느니라.', '힐라맨서 14:2'],
    [144.7, 7.4, 'samuel', '이는 보라, 하늘에 큰 빛이 있어,\n그가 오시기 전날 밤은 어둠이 없으므로', '힐라맨서 14:3'],
    [153.0, 4.4, 'samuel', '사람에게는 마치 낮인 것 같을 것임이라.', '힐라맨서 14:3'],
    [158.3, 7.7, 'samuel', '또 보라, 새 별이 하나 돋으리니,\n너희가 결코 본 적이 없는 그러한 것일지라,', '힐라맨서 14:5'],
  ],
  4: [
    [3.0, 2.6, 'narr3', '마침내 때가 찼습니다'],
    [7.2, 5.7, 'narr3', '천사 가브리엘이\n나사렛의 마리아를 찾아왔습니다'],
    [14.3, 6.4, 'gabriel', '보라 네가 잉태하여 아들을 낳으리니\n그 이름을 예수라 하라', '누가복음 1:31'],
    [22.7, 6.4, 'narr3', '니파이가 육백 년 전 시현으로 보았던,\n바로 그 처녀였습니다'],
    [31.1, 6.7, 'narr3', '요셉과 마리아는 호적을 하러\n베들레헴으로 길을 떠났습니다'],
    [40.2, 5.2, 'narr3', '미가가 이름을 불렀던\n바로 그 작은 마을입니다'],
    [47.8, 8.4, 'narr3', '첫아들을 낳아 강보로 싸서 구유에 뉘었으니\n이는 여관에 있을 곳이 없음이러라', '누가복음 2:7'],
    [59.8, 5.9, 'narr3', '그 지역에 목자들이 밤에 밖에서\n자기 양 떼를 지키더니', '누가복음 2:8'],
    [67.5, 8.2, 'narr3', '주의 사자가 곁에 서고 주의 영광이\n그들을 두루 비추매 크게 무서워하는지라', '누가복음 2:9'],
    [77.3, 4.9, 'angel', '무서워하지 말라 보라\n내가 온 백성에게 미칠', '누가복음 2:10'],
    [82.9, 4.7, 'angel', '큰 기쁨의 좋은 소식을\n너희에게 전하노라', '누가복음 2:10'],
    [88.8, 7.9, 'angel', '오늘 다윗의 동네에 너희를 위하여\n구주가 나셨으니 곧 그리스도 주시니라', '누가복음 2:11'],
    [97.9, 6.2, 'angel', '너희가 가서 강보에 싸여\n구유에 뉘어 있는 아기를 보리니', '누가복음 2:12'],
    [104.8, 3.4, 'angel', '이것이 너희에게 표적이니라', '누가복음 2:12'],
    [110.6, 6.9, 'narr3', '홀연히 수많은 천군이 그 천사와 함께\n하나님을 찬송하여 이르되', '누가복음 2:13'],
    [119.1, 4.7, 'all', '지극히 높은 곳에서는 하나님께 영광이요', '누가복음 2:14'],
    [124.6, 5.7, 'all', '땅에서는 하나님이 기뻐하신\n사람들 중에 평화로다', '누가복음 2:14'],
    [134.3, 4.7, 'narr3', '목자들은 서둘러 베들레헴으로 갔습니다'],
    [141.0, 5.9, 'narr3', '빨리 가서 마리아와 요셉과\n구유에 누인 아기를 찾아서', '누가복음 2:16'],
    [149.5, 5.4, 'narr3', '마리아는 이 모든 말을\n마음에 새기어 생각하니라', '누가복음 2:19'],
    [157.5, 6.7, 'narr3', '이사야와 미가와 사무엘이 말한 그 아기가,\n마침내 오셨습니다'],
  ],
  5: [
    [3.0, 3.6, 'narr4', '같은 때, 바다 건너 아메리카 대륙'],
    [7.5, 5.7, 'narr4', '사무엘이 말한 다섯 해가\n거의 지나가고 있었습니다'],
    [14.1, 8.4, 'narr4', '믿지 않는 자들은 표적이 이루어지지 않으면\n믿는 자들을 죽이겠다고 했습니다'],
    [23.4, 6.7, 'narr4', '선지자 니파이는 그 날 종일토록\n주께 간절히 부르짖었습니다'],
    [31.0, 4.7, 'narr4', '보라, 주의 음성이 그에게 임하여 이르시되,', '제3니파이 1:12'],
    [37.3, 5.4, 'lord', '네 머리를 들고 기뻐하라, 보라,\n때가 가까이 왔으니', '제3니파이 1:13'],
    [43.6, 5.9, 'lord', '이 밤에 표적이 주어질 것이요,\n내일은 내가 세상에 와서', '제3니파이 1:13'],
    [50.4, 7.4, 'lord', '내가 나의 거룩한 선지자들의 입으로\n말하게 한 모든 것을 이룰 것임을', '제3니파이 1:13'],
    [58.7, 2.9, 'lord', '세상에 보일 것임이니라.', '제3니파이 1:13'],
    [63.2, 4.4, 'narr4', '이는 보라 해가 져도 어둡지 아니함이라,', '제3니파이 1:15'],
    [68.5, 7.2, 'narr4', '이에 백성들은 밤이 되어도\n어둡지 아니하므로 놀라기 시작하더라.', '제3니파이 1:15'],
    [76.6, 5.7, 'narr4', '또한 이렇게 되었나니\n말씀대로 새 별이 나타났더라.', '제3니파이 1:21'],
    [83.2, 4.4, 'narr4', '같은 별을, 동방의 박사들도 보았습니다'],
    [89.2, 4.4, 'magi', '유대인의 왕으로 나신 이가 어디 계시냐', '마태복음 2:2'],
    [94.5, 6.2, 'magi', '우리가 동방에서 그의 별을 보고\n그에게 경배하러 왔노라', '마태복음 2:2'],
  ],
  6: [
    [3.0, 6.7, 'narr5', '그리고 시간이 흘러,\n주님의 교회가 땅 위에 다시 세워졌습니다'],
    [10.6, 6.2, 'narr5', '경전은 그 해를\n그리스도께서 나신 때로부터 세었습니다'],
    [17.7, 9.7, 'narr5', '우리의 주요 구원자이신 예수 그리스도께서\n육체로 온 때로부터 일천팔백삼십년이 되는 때', '교리와 성약 20:1'],
    [29.0, 5.2, 'josephSmith', '그리고 이제, 그에 대하여 드린\n많은 간증 다음에', '교리와 성약 76:22'],
    [35.1, 6.2, 'josephSmith', '마지막으로 우리가 그에 대하여\n드리는 간증은 이러하니,', '교리와 성약 76:22'],
    [42.2, 3.6, 'josephSmith', '곧 그는 살아 계시다는 것이니라.', '교리와 성약 76:22'],
    [47.4, 7.7, 'narr5', '그리스도께서 나신 지 이천 년이 되던 해,\n현대의 사도들이 간증했습니다'],
    [56.7, 7.9, 'apostle', '그분은 위대한 왕인 임마누엘이시며\n오늘날 아버지의 우편에 서 계십니다.', '살아 계신 그리스도'],
    [65.5, 5.2, 'apostle', '그분은 세상의 빛이요 생명이요 소망이십니다.', '살아 계신 그리스도'],
    [72.3, 7.4, 'narr5', '이사야가 임마누엘이라 부른 그 아기는,\n오늘도 우리와 함께 계십니다'],
    [81.3, 8.7, 'all', '그 어느 것에도 비길 데 없는 선물로서\n거룩한 아들을 주신 하나님께 감사드립시다.', '살아 계신 그리스도'],
  ],
};

const round = (v) => Math.round(v * 100) / 100;
let number = 0;
export const CUES = SCENES.flatMap((scene) => NARRATION[scene.id].map(([at, length, role, text, source]) => {
  const cue = { n: ++number, role, start: round(scene.start + at), end: round(scene.start + at + length), text };
  if (source) { cue.source = source; cue.verified = true; }
  return cue;
}));

/**
 * The time bar along the bottom of the picture. ERAS are its stops, left to right ([label, position 0–1]).
 * PLACES move the marker: from subtitle number `cue` on, the bar points at `era` and the corner caption
 * reads `caption`. They hang off subtitle numbers, so retiming the script moves them too.
 */
export const ERAS = [
  ['주전 740', 0], ['700', 0.075], ['600', 0.16], ['124', 0.32], ['83', 0.4], ['6', 0.5],
  ['탄생', 0.57], ['1830', 0.74], ['2000', 0.87], ['오늘', 1],
];
/** Each place is found by the first words of the subtitle it starts on, so cutting or adding lines never shifts it. */
const cueStarting = (words) => {
  const c = CUES.find((cue) => cue.text.startsWith(words));
  if (!c) throw new Error(`PLACES: no subtitle starts with "${words}"`);
  return c.n;
};
export const PLACES = [
  { cue: cueStarting('주전 약 740년, 예루살렘'), era: 0, caption: '주전 약 740년 · 예루살렘' },
  { cue: cueStarting('같은 시대의 선지자 미가는'), era: 1, caption: '주전 약 700년 · 유다' },
  { cue: cueStarting('주전 600년, 선지자 리하이는'), era: 2, caption: '주전 600년 · 예루살렘에서 광야로' },
  { cue: cueStarting('거의 오백 년 뒤, 베냐민 왕은'), era: 3, caption: '주전 약 124년 · 제이라헤믈라' },
  { cue: cueStarting('선지자 앨마는'), era: 4, caption: '주전 약 83년 · 기드온' },
  { cue: cueStarting('그리고 그분이 나시기 다섯 해 전,'), era: 5, caption: '주전 약 6년 · 제이라헤믈라 성벽' },
  { cue: cueStarting('천사 가브리엘이'), era: 6, caption: '나사렛' },
  { cue: cueStarting('요셉과 마리아는 호적을 하러'), era: 6, caption: '베들레헴' },
  { cue: cueStarting('같은 때, 바다 건너 아메리카 대륙'), era: 6, caption: '같은 밤 · 아메리카 대륙' },
  { cue: cueStarting('그리고 시간이 흘러,'), era: 7, caption: '주후 1830년 · 뉴욕 페이에트' },
  { cue: cueStarting('그리고 이제, 그에 대하여 드린'), era: 7, caption: '주후 1832년 · 오하이오 하이럼' },
  { cue: cueStarting('그리스도께서 나신 지 이천 년이 되던 해,'), era: 8, caption: '주후 2000년 · 「살아 계신 그리스도」' },
  { cue: cueStarting('이사야가 임마누엘이라 부른 그 아기는,'), era: 9, caption: '오늘' },
];

/** The finale after the last line: every witness of the film gathers under the star. Seconds at the end of the film. */
export const FINALE = 16;

/** The closing card. `credit` is an optional last line, e.g. the name of the ward and quorum. */
export const CLOSING = { title: '그가 오시리라', source: '제3니파이 1:13', credit: '' };
