# 그가 오시리라 — 수천 년의 약속, 한 아기의 탄생

와드 성탄 모임을 위한 약 11분 40초짜리 종이 오리기 애니메이션입니다.
구약의 예언, 몰몬경의 예언, 베들레헴의 탄생, 같은 밤 바다 건너의 표적, 그리고 후기와 오늘의 증거를
화면 아래의 시간 축을 따라 보여 줍니다. 낭독은 18명이 나누어 맡습니다.

## 보기

```bash
npm start        # http://127.0.0.1:5173 에서 열기
npm test         # 대본·경전 본문·시간 검사
```

- `index.html` — 영상 (Space 재생, C 자막, R 녹음 연습, 1–6 장면 이동, F 전체 화면)
- `gallery.html` — 인물, 동물, 건물, 자연, 배경을 한곳에 모은 그림 갤러리
- `cast.html` — 배역표. 낭독 배역 18개와 분량, 낭독자 이름을 적는 칸 (적은 이름은 녹음 연습과 대본 인쇄에 표시)

## 대본과 경전 본문

- 대본은 `src/script.js` 의 `NARRATION` 에 있습니다. 각 줄은 `[장면 시작 후 몇 초, 길이(초), 역할, 본문, 경전 출처]` 입니다.
- 경전 인용은 교회 공식 사이트(churchofjesuschrist.org, 한국어)의 본문을 `tools/fetch-scripture.mjs` 로 가져와
  `src/scripture.js` 에 보관합니다. `npm test` 가 대본의 모든 인용문이 이 본문과 글자 그대로 일치하는지 확인합니다.
- 장면 5의 **주의 음성**은 제3니파이 1:13 전체입니다. 줄이거나 바꾸지 않습니다.
- 천사는 날개 없이, 빛으로 그렸습니다.
- 화면 아래 시간 축과 왼쪽 위 장소 표시는 `src/script.js` 의 `ERAS`, `PLACES` 를 따릅니다.

## 배경 음악

태버내클 합창단(The Tabernacle Choir at Temple Square)의 성탄 녹음 세 곡을 씁니다. 교회 음악 라이브러리의
「Tabernacle Choir Christmas Music」에 있는 곡이며, 와드 모임용으로 승인을 받아 사용합니다.

1. A Christmas Meditation — 여는 장면부터 몰몬경의 예언까지
2. Oh, Come, All Ye Faithful — 베들레헴의 밤
3. Joy to the World — 같은 밤 바다 건너부터 마지막 장면까지

음원 파일은 git에 넣지 않습니다. 웹 페이지는 교회 서버에서 바로 재생합니다.

```bash
npm run music                                            # 내려받아 music/soundtrack.m4a 만들기
npm run music -- --mux out/he-shall-come-1080p.mp4       # 영상에 음악 입히기 (기본 음량 0.35)
```

## 영상 파일로 내보내기

```bash
npm install                 # 처음 한 번
npm run export              # out/he-shall-come-1080p.mp4 와 자막 파일
npm run export -- --subs    # 자막을 입힌 영상
```

Google Chrome 과 ffmpeg 가 설치되어 있어야 합니다.
