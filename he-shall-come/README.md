# 그가 오시리라 — 수천 년의 약속, 한 아기의 탄생

와드 성탄 모임을 위한 약 11분 40초짜리 종이 오리기 애니메이션입니다.
구약의 예언, 몰몬경의 예언, 베들레헴의 탄생, 같은 밤 바다 건너의 표적, 그리고 후기와 오늘의 증거를
화면 아래의 시간 축을 따라 보여 줍니다. 낭독은 18명이 나누어 맡습니다.

> **이 폴더는 독립 프로젝트입니다.** 저장소 루트의 그림자극(「예수 그리스도의 탄생」)과 코드·테스트·명령을
> 공유하지 않습니다. 모든 명령은 **이 폴더(`he-shall-come/`) 안에서** 실행합니다. 이 폴더의 파일이 그대로
> GitHub Pages로 공개되므로(빌드·복사 단계 없음) 커밋·푸시하면 곧 https://trustspirit.github.io/nativity-animation/he-shall-come/ 에 반영됩니다.
> 공개 저장소이므로 `music/`(합창단 음원)과 `docs/`(초안·참고 자료)는 커밋하지 않습니다(`.gitignore`).

## 배포와 데이터베이스

- **페이지:** `nativity-animation` 저장소(master)에 커밋·푸시하면 GitHub Pages가 이 폴더를 그대로 공개합니다.
  푸시 전에 이 폴더에서 `npm test` 를 통과시킵니다.
- **데이터베이스: 별도 Supabase 프로젝트가 없습니다. ministering 프로젝트(`hqpnukjnylvyisrhovoo`)를 함께 씁니다.**
  주소와 공개 키는 `src/supabase.js` 한 곳에만 있습니다. 새 프로젝트를 만들거나 주소를 바꾸지 마세요.
  - 테이블·버킷·권한은 ministering 저장소의 `supabase/migrations/*nativity*.sql` 이 만듭니다.
    DB를 바꿀 때는 그 저장소에서 `supabase migration new` → `supabase db push` 로 배포합니다.
  - `nativity_readers`(배역표 이름), `nativity_takes`(줄·배역별 최신 녹음), 저장소 버킷 `nativity-takes`(녹음 파일:
    추가와 재생만 가능, 덮어쓰기·삭제 불가)
  - 브라우저 코드에는 공개(publishable) 키만 둡니다. service_role·secret 키는 절대 넣지 않습니다.
  - 실제 낭독자의 녹음이 들어 있으므로, 시험 후 정리할 때는 시험이 만든 파일·행만 경로로 골라 지웁니다.

## 보기

```bash
cd he-shall-come
npm start        # http://127.0.0.1:5181 에서 열기 (루트 그림자극은 5173)
npm test         # 대본·경전 본문·시간 검사
```

- `index.html` — 영상 (Space 재생, C 자막, R 녹음 연습, 1–6 장면 이동, F 전체 화면)
- `gallery.html` — 인물, 동물, 건물, 자연, 배경을 한곳에 모은 그림 갤러리
- `cast.html` — 배역표. 낭독 배역 18개와 분량, 낭독자 이름을 적는 칸. 이름은 Supabase 테이블 `nativity_readers`(ministering 프로젝트의 마이그레이션)에 저장되어 링크를 가진 모두에게 공유되고, 녹음 연습과 대본 인쇄에도 표시됨
- `script.html` — 낭독 대본 페이지. 줄마다 읽는 시간(초) 표시. `script.html?role=<배역>`은 그 배역 대사만 모아 보여 주고, 그 배역의 녹음 할 일 목록: 줄마다 "녹음"·"연습"(3초 준비 뒤 글자가 영상 속도로 칠해짐), 녹음을 들어 보고 보내면 완료로 접히고 다음 줄이 앞으로 나옴. "다 함께" 줄도 각자 자기 배역으로 녹음해 나중에 겹침. 녹음은 ministering 프로젝트의 비공개 버킷 `nativity-takes`에 추가만 가능하고, 줄·배역마다 최신 녹음은 `nativity_takes` 테이블(기본키 cue+role)에 기록됨 (배역표의 "대사 모아 보기"). 모든 녹음은 글자가 칠해지기 0.4초 전(`PREROLL`, src/tasks.js)부터 시작하므로, 영상에 넣을 때 앞 0.4초를 잘라 줄 시작 시각에 맞춤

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

대사가 나오는 동안에는 배경 음악이 평소 음량의 25%(약 −12dB)로 낮아지고, 대사 사이 쉼(2.5초 이상)에서 다시 올라옵니다. 웹 재생과 `--mux`로 만든 영상 모두 같은 기준(`src/music.js`의 `DUCK`)을 씁니다.

## 영상 파일로 내보내기

```bash
npm install                 # 처음 한 번
npm run export              # out/he-shall-come-1080p.mp4 와 자막 파일
npm run export -- --subs    # 자막을 입힌 영상
```

Google Chrome 과 ffmpeg 가 설치되어 있어야 합니다.

### 녹음한 목소리 입히기

```bash
npm run music                                        # 처음 한 번: music/soundtrack.m4a
npm run voices -- --mux out/he-shall-come-1080p-subs.mp4  # 자막 입힌 영상 → out/he-shall-come-1080p-subs-final.mp4
```

- 줄마다 최신 녹음을 공개 키로 내려받아 `out/takes/`에 둡니다(사람 목소리이므로 git에 넣지 않음). 다시 실행하면 새로 녹음된 줄만 받습니다.
- 녹음 앞의 0.4초(`PREROLL`)를 자르고, 낭독자가 늦게 들어온 만큼 당겨 목소리가 줄 시작에 맞게 합니다. 모든 녹음을 같은 크기(−18 LUFS)로 맞춥니다.
- "다 함께" 줄은 함께 녹음한 것(`?role=all`)과 각자 녹음한 것을 모두 겹칩니다. 함께 녹음한 것과 각자의 목소리가 소리의 절반씩을 나눠 가져, 방 전체 소리와 한 사람 한 사람이 다 들리면서도 다른 줄과 같은 크기가 됩니다.
- 줄을 새로 녹음하거나 다시 녹음했으면 이 명령만 다시 실행하면 됩니다. 그림은 다시 그리지 않아도 됩니다.

소리 없이 녹음되어 다시 녹음할 수 없는 줄은 `out/stand-ins/<줄 번호>-<배역>.wav`(앞에 0.4초 무음)를 두면 그 녹음 대신 씁니다. 지금은 #28 베냐민 왕 한 줄을 Supertonic 3의 기본 목소리 M1으로 합성해 넣었습니다. 사람 목소리를 복제한 것이 아닙니다.

### 엔딩 화면 (함께한 분들)

```bash
npm run credits -- out/he-shall-come-1080p-subs-final.mp4   # → out/he-shall-come-1080p-subs-final-credits.mp4
```

`credits.html` 은 배역마다 낭독자 이름(배역표)을 이름표로 보여 주는 마지막 화면입니다. 이 명령은 그 화면을 찍어
12초(페이드 인·아웃) 영상으로 만들어 영화 끝에 붙입니다. 이름은 실행하는 순간의 배역표를 따릅니다.
