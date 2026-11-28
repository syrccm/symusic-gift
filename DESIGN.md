---
name: SY Music 축하곡 선물
description: 직접 지은 축하곡을 모바일 청첩장의 언어로 건네는 한 장짜리 페이지
colors:
  paper: "#fbf8f4"
  desk: "#efe8df"
  ink: "#3d3431"
  soft: "#74675f"
  rose: "#9c5751"
  rose-deep: "#84463f"
  blush: "#f3e3dd"
  band: "#f6ebe5"
  gold: "#c7ab86"
  gold-ink: "#a98a60"
  line: "#e8ddd2"
typography:
  script-display:
    fontFamily: "'Great Vibes', 'Snell Roundhand', cursive"
    fontSize: "2.875rem"
    fontWeight: 400
    lineHeight: 1.2
  script-heading:
    fontFamily: "'Great Vibes', 'Snell Roundhand', cursive"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.2
  headline:
    fontFamily: "'Gowun Batang', 'Nanum Myeongjo', 'AppleMyungjo', serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.02em"
  title:
    fontFamily: "'Gowun Batang', 'Nanum Myeongjo', 'AppleMyungjo', serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1.35
  lyric:
    fontFamily: "'Gowun Batang', 'Nanum Myeongjo', 'AppleMyungjo', serif"
    fontSize: "1.03rem"
    fontWeight: 400
    lineHeight: 2.05
  body:
    fontFamily: "'Gowun Batang', 'Nanum Myeongjo', 'AppleMyungjo', serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: "0.04em"
  label:
    fontFamily: "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  button:
    fontFamily: "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', sans-serif"
    fontSize: "1rem"
    fontWeight: 600
  caption:
    fontFamily: "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0.08em"
rounded:
  button: "10px"
  circle: "50%"
  arch: "999px 999px 6px 6px"
spacing:
  tight: "8px"
  group: "16px"
  rule: "20px"
  gutter: "24px"
  block: "48px"
  section: "80px"
  page-width: "27.5rem"
components:
  button-play:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.paper}"
    rounded: "{rounded.circle}"
    size: "68px"
  button-play-hover:
    backgroundColor: "{colors.rose-deep}"
    textColor: "{colors.paper}"
  button-share:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    height: "52px"
  button-share-hover:
    backgroundColor: "{colors.rose-deep}"
  button-save:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    height: "52px"
  button-save-hover:
    backgroundColor: "{colors.blush}"
  player-band:
    backgroundColor: "{colors.band}"
    padding: "40px 24px 36px"
  photo-arch:
    rounded: "{rounded.arch}"
    height: "min(300px, 36svh)"
---

# Design System: SY Music 축하곡 선물

## Overview

**Creative North Star: "방금 돌린 청첩장 한 장"**

선물 페이지는 신랑·신부가 며칠 전 직접 고르고 돌린 한국 모바일 청첩장과 같은 말로 지어진다. 아이보리 종이 위에 명조로 이름을 적고, 금색 머리카락 선 하나로 구획을 나누고, 로즈우드와 금빛 선으로 그린 매화 가지 하나를 얹는다. 모든 것은 가운데 정렬이고, 여백이 장식을 대신한다. 완성도 기준선은 보자기카드·바른손카드·잇츠카드이며, 이 범주의 표준을 일부러 정면으로 따른다(사용자 선택). 새것처럼 보이려고 범주의 문법을 비트는 것은 이 시스템의 목표가 아니다.

밀도는 낮다. 한 화면에 한 가지 일만 놓고, 흐름은 재생 → 가사 → 간직하기·공유 → "with love, 보내는 이"의 끝맺음 한 방향뿐이다. 선물별 색 테마는 없앴다. 모습은 하나다. 음악 앱식 어두운 플레이어, 흐린 그라데이션 표지, 차갑고 딱딱한 도구 같은 인상은 거부되었다(실사용평).

결혼 외 축하(생일·기념일)로 넓힐 예정이므로, 결혼을 말하는 장식은 첫 화면의 영문 필기체 머리글 한 줄에만 둔다. 종이·명조·꽃가지·금선은 어떤 축하에도 그대로 쓴다.

**Key Characteristics:**
- 아이보리 종이 한 장, 넓은 화면에서는 한 톤 깊은 책상 위에 놓인다.
- 한글과 이름 사이 &는 고운바탕 명조, 영문 머리글만 Great Vibes 필기체, 작은 UI 글씨만 Pretendard.
- 직접 그린 비대칭 매화 가지 선화(선 굵기 세 단계, 옅은 물빛 채움).
- 상자·그림자·그라데이션 없음. 금선, 연분홍 띠, 여백으로만 구획한다.
- 움직임은 두 순간뿐: 꽃가지가 펜으로 그려지는 첫 등장, 재생 중에만 내리는 꽃잎.

## Colors

따뜻한 종이와 먹, 로즈우드 강조 하나, 샴페인 금선으로 이루어진 낮은 채도의 팔레트다. 모든 값은 `.gp` 범위의 CSS 변수(`--paper`, `--ink` …)로 정의되어 있다.

### Primary
- **로즈우드** (`rose`): 재생 버튼, 공유 버튼, 필기체 머리글, 이름 사이 &, 축하 문구, 후렴, 진행 선. 종이 위 글자 대비 5.09:1, 종이색 글자를 얹은 버튼 5.09:1. 원래 #a8625c였으나 4.5:1을 넘기려고 어둡게 내렸다. 더 밝게 올리지 않는다.
- **짙은 로즈우드** (`rose-deep`): 버튼 눌림·호버, 오류 문구, 글자 선택색. 종이 대비 6.77:1.

### Secondary
- **샴페인 금** (`gold`): 머리카락 선(이름 아래 40px 선), 재생 버튼 바깥 고리, 사진 테두리, 저장 버튼 테두리, 절 사이 점, 꽃술. 종이 대비 2.07:1이므로 **선과 점에만** 쓰고 글자에는 절대 쓰지 않는다.
- **먹금** (`gold-ink`): 꽃가지 줄기·잎의 선. 종이 대비 3.06:1, 그림 선으로 충분하며 글자에는 쓰지 않는다.

### Neutral
- **아이보리 종이** (`paper`): 페이지 지면, 버튼 위 글자색, 브라우저 상단 막대색(`usePageColor`).
- **책상** (`desk`): 40rem 이상 화면에서 종이 바깥.
- **따뜻한 먹** (`ink`): 본문과 이름. 종이 대비 11.44:1.
- **옅은 먹** (`soft`): 날짜, 재생 상태, 시간, 보조 문구, 브랜드 표기. 종이 5.15:1, 연분홍 띠 위 4.66:1.
- **연분홍 띠** (`band`): 플레이어 구획 바탕. 페이지에서 유일한 면 색이다.
- **연분홍** (`blush`): 저장 버튼 호버, 글자 선택 바탕.
- **종이 결 선** (`line`): 띠 위아래 선, 진행 선의 빈 부분, 넓은 화면 종이 가장자리.

### Named Rules
**The 4.5 바닥 Rule.** 글자에 쓰는 색(`ink`, `soft`, `rose`, `rose-deep`)은 종이와 연분홍 띠 위에서 모두 4.5:1 이상이다. 새 글자색은 이 검사를 통과해야 하고, 통과하지 못하는 금색 두 가지는 선 전용이다.

**The 한 가지 모습 Rule.** 선물별 색 테마는 없다. 축하의 종류가 바뀌어도 팔레트는 바뀌지 않는다.

## Typography

**Display Font:** Great Vibes (with Snell Roundhand, cursive), 영문 머리글 전용
**Body Font:** 고운바탕 Gowun Batang 400/700 (with Nanum Myeongjo, AppleMyungjo, serif)
**Label Font:** Pretendard (with -apple-system, Apple SD Gothic Neo, sans-serif)

**Character:** 청첩장의 인쇄 명조에 손글씨 영문 한 줄을 얹은 조합. 고딕은 버튼·상태·시간 같은 작은 기능 글씨에만 물러나 있다.

### Hierarchy
- **Script display** (400, 2.875rem, 1.2): 첫 화면 머리글 "Wedding Song" 한 줄. 로즈우드.
- **Script heading** (400, 2.25rem, 1.2): "Lyrics", "with love" 같은 구획 머리글. 로즈우드, `lang="en"`.
- **Headline** (700, 1.75rem, 1.3, 0.02em): 이름 "종은 & 아림". & 만 같은 명조 400 로즈우드(필기체 아님).
- **Title** (700, 1.3rem, 1.35): 곡 제목.
- **Lyric** (400, 1.03rem, 2.05): 가사. 절마다 한 문단, 절 사이 36px과 금색 점.
- **Body** (400, 1rem): 날짜(0.04em, 옅은 먹), 축하 문구(로즈우드), 빈 화면 안내(1.7).
- **Button** (Pretendard 600, 1rem): 저장·공유 버튼.
- **Label / Caption** (Pretendard 400, 0.875rem / 0.75rem): 재생 상태, 시간(tabular-nums), 브랜드 표기(0.08em).

### Named Rules
**The 필기체는 영문 머리글만 Rule.** Great Vibes는 영문 머리글("Wedding Song", "Lyrics", "with love")에만 쓴다. 이름 사이 &, 한글, 본문, 버튼에는 쓰지 않는다. 필기체 머리글은 읽지 않아도 뜻이 통하는 장식이므로 첫 화면 머리글은 `aria-hidden`이다.

**The 결혼은 한 줄 Rule.** 결혼을 말하는 장식은 첫 화면의 영문 필기체 머리글("Wedding Song") 한 곳뿐이다. 다른 축하로 넓힐 때는 이 한 줄(예: "Birthday Song")만 바꾸면 되도록, 꽃가지·금선·종이·다른 머리글에 결혼 전용 상징(반지, 면사포, 한 쌍의 새 등)을 넣지 않는다.

**The 한글 줄바꿈 Rule.** 한글 제목·이름·가사·문구는 `word-break: keep-all`로 어절 단위로 끊고, 제목류는 `text-wrap: balance`를 쓴다. 긴 이름은 `overflow-wrap: anywhere`로 넘침을 막는다.

## Layout

한 줄 가운데 정렬의 세로 한 장이다. 종이 폭은 최대 27.5rem, 좌우 여백 24px, 하단은 56px에 안전 영역을 더한다. 40rem 이상 화면에서는 종이가 책상 색 위에 가운데 한 장으로 놓이고 가장자리에 1px 종이 결 선이 생긴다. 다단, 좌우 배치, 비대칭 격자는 없다.

**간격 리듬:** 묶음 안은 좁게, 구획 사이는 넓게. 묶음 안 8~10px(이름과 머리글, 날짜와 축하 문구), 금선 위아래 20px/16px, 플레이어 안 16~24px, 첫 화면 머리와 플레이어 사이 48px, 구획(가사, 버튼, 끝맺음) 사이 80px(`--section`). 연분홍 띠만 좌우 여백을 넘어(-24px) 종이 폭 전체로 깔린다.

### Named Rules
**The 첫 화면 재생 Rule.** 재생 버튼은 사진이 있든 없든 첫 화면 안에 있어야 하고, 375×667에서도 지켜야 한다. 사진이 없으면 머리에 꽃가지 선화(폭 min(316px, 100%)), 사진이 있으면 아치형 사진(높이 min(300px, 36svh), 최대 폭 72%, 4:5)을 놓고, 필기체 머리글이 아치의 금색 테두리에 닿지 않도록 머리글 위 여백을 28px로 둔다(꽃가지일 때는 20px). 높이 760px 이하에서는 머리 여백을 28px로, 꽃가지를 276px로, 사진을 30svh로, 머리글을 2.5rem으로(위 여백 꽃가지 10px, 사진 24px), 금선·플레이어 위 여백을 줄여 버튼을 첫 화면에 남긴다. 머리에 요소를 더하면 이 검사를 다시 한다.

## Elevation & Depth

평면이다. 깊이는 그림자가 아니라 색의 층(책상 → 종이 → 연분홍 띠)과 1px 선으로만 표현한다. 페이지 어디에도 그림자가 없다(알림 토스트 포함). 넓은 화면의 종이 가장자리는 `box-shadow: 0 0 0 1px` 형태의 1px 선이며 그림자가 아니다.

### Named Rules
**The 상자 없음 Rule.** 카드 상자, 그림자, 그라데이션을 쓰지 않는다. 구획은 금선, 연분홍 띠, 여백으로만 나눈다. 새 구획이 필요하면 띠나 선을 먼저 쓰고, 둥근 상자에 담지 않는다.

## Shapes

형태는 세 가지뿐이다. 완전한 원(재생 버튼과 바깥 금색 고리, 진행 손잡이, 절 사이 점), 아래가 살짝 각진 아치(사진, 999px 999px 6px 6px, 6px 띄운 1px 금색 테두리), 부드러운 직사각(저장·공유 버튼, 10px). 선은 모두 1px 머리카락 선이고 진행 선만 2px이다.

### 꽃가지 선화 (Sprig)
직접 그린 SVG 선화이며, 페이지의 유일한 그림이다. 다시 그리거나 새 그림을 더할 때 지킬 규칙:

- **비대칭 스프레이.** 왼쪽 아래에서 오른쪽 위로 흐르는 가지 하나에 크기가 다른 매화 세 송이(가운데 한 송이만 겹꽃), 봉오리 셋, 잎 열넷, 작은 열매. 크기·각도·잎 모양을 하나하나 달리한다.
- **굵기 세 단계.** 가지 1.4, 꽃·잎·봉오리 1, 잔가지 0.9, 잎맥·꽃술 0.6. 끝과 이음은 모두 둥글게.
- **선 색.** 가지·잎은 먹금, 꽃잎·봉오리는 로즈우드, 꽃 속 꽃술은 로즈우드, 꽃 중심과 열매는 금색 점.
- **물빛 채움.** 선이 형태를 잡고, 안쪽은 옅은 반투명으로만 채운다: 잎 금색 22%, 꽃잎 분홍(229 184 176) 45%, 겹꽃 안쪽 55%. 채움이 선보다 진해지지 않는다.
- **클립아트 대칭 금지.** 반쪽을 거울로 복제해 좌우 대칭 장식을 만들지 않는다. 끝맺음의 작은 꽃가지(150px)는 같은 그림 전체를 좌우로 한 번 뒤집어 흐름 방향만 바꾼 것이며, 이것이 허용되는 유일한 뒤집기다.
- **결혼 상징 금지.** 그림에는 꽃과 가지만 있다(결혼은 한 줄 Rule).

## Components

### Buttons
차분하고 손에 잡히는 느낌. 누르면 살짝 작아지고, 호버(마우스 기기만)에서 짙은 로즈우드로 바뀐다.
- **재생 (원형, 68px):** 로즈우드 바탕, 종이색 아이콘(28px). 바깥 -7px에 1px 금색 고리, 재생 중에는 고리가 -10px로 넓어지고 70%로 옅어진다. 호버 scale 1.04, 눌림 0.95. 불러오는 동안 종이색 회전 고리. 아래에 상태 문구(Pretendard 0.875rem 옅은 먹, 오류는 600 짙은 로즈우드).
- **공유 (주):** 높이 52px, 10px 모서리, 로즈우드 바탕, 종이색 글자, 20px 선 아이콘.
- **저장 (보조):** 같은 크기, 투명 바탕, 1px 금색 테두리, 먹 글자. 호버 시 연분홍 바탕.
- **포커스:** 2px 먹색 외곽선, 버튼은 3px, 재생 버튼은 고리 바깥 12px 띄운다. 눌림 0.98.
- 두 버튼은 최대 20rem 폭에 10px 간격으로 세로로 쌓는다.

### Player Band
연분홍 띠 위 가운데 정렬: 곡 제목(명조 700) → 재생 버튼 → 상태 문구 → 진행 선과 시간. 진행 선은 2px 종이 결 선 위에 로즈우드 채움, 끝에 12px 로즈우드 원 손잡이. 범위 입력은 투명하게 겹쳐 28px 높이 전체가 터치 영역이다. 시간은 Pretendard 0.75rem, 양 끝 정렬, 최대 폭 18rem.

### Lyrics
가운데 정렬, 행마다 한 줄, 절마다 문단. 후렴 절은 로즈우드. 절 사이 4px 금색 점. 머리글은 필기체 "Lyrics".

### Closing
작은 꽃가지(뒤집힌 150px) → 필기체 "with love" → 보내는 이(명조 700 1.05rem) → 40px 아래 브랜드 표기(Pretendard 0.75rem, 0.08em, 옅은 먹).

### Plain Page
선물이 없는 화면(첫 화면, 주소 오류)은 같은 종이 위에 꽃가지와 명조 제목(1.5rem 700), 옅은 먹 안내 문구(최대 22rem)를 화면 가운데 세로로 놓는다.

### Motion
움직임은 두 순간뿐이며, 둘 다 `prefers-reduced-motion: reduce`에서 꺼진다(꽃잎은 아예 없앰, 꽃가지는 처음부터 다 그려진 상태, 버튼 전환도 없음).
- **펜 그리기 등장:** 첫 화면 꽃가지의 선이 1.8초 동안 그려지고(`cubic-bezier(0.16, 1, 0.3, 1)`), 0.9초 뒤부터 1.2초 동안 물빛 채움이 번진다. 한 번뿐이다. 점선은 그리는 동안만 쓰고 끝나면 온전한 선이다.
- **꽃잎:** 재생 중에만 꽃잎 12장이 10~16초에 걸쳐 흔들리며 내린다. 멈추면 그 자리에 멈추고 1.6초에 걸쳐 사라진다. 터치를 막지 않는다.
- 버튼 전환(0.2~0.4초)은 상태 응답이며 세 번째 순간으로 치지 않는다.

## Do's and Don'ts

### Do:
- **Do** 모든 글자색을 종이와 연분홍 띠 위 4.5:1 이상으로 유지한다(로즈우드 5.09:1, 옅은 먹 5.15:1).
- **Do** 금색(`gold`, `gold-ink`)은 선·점·테두리·그림에만 쓴다.
- **Do** 한글과 이름 사이 &는 고운바탕, 영문 머리글만 Great Vibes, 작은 기능 글씨만 Pretendard로 쓴다.
- **Do** 묶음 안 8~16px, 구획 사이 80px의 리듬을 지킨다.
- **Do** 재생 버튼이 사진 유무와 상관없이 375×667 첫 화면 안에 보이는지 확인한다.
- **Do** 다른 축하로 넓힐 때는 첫 화면 영문 필기체 머리글 한 줄만 바꾼다.
- **Do** 꽃가지 선화는 굵기 세 단계와 옅은 물빛 채움, 비대칭 구성을 지킨다.

### Don't:
- **Don't** 카드 상자, 그림자, 그라데이션으로 구획을 만든다.
- **Don't** 음악 앱식 어두운 플레이어나 흐린 그라데이션 표지를 쓴다.
- **Don't** 선물별 색 테마를 되살린다.
- **Don't** 필기체를 한글, 본문, 버튼, 이름 사이 &에 쓴다.
- **Don't** 꽃가지 외의 장식, 반쪽을 거울 복제한 대칭 클립아트, 결혼 전용 상징을 더한다.
- **Don't** 펜 그리기 등장과 재생 중 꽃잎 밖의 장식 움직임을 더하거나, 동작 줄이기 설정에서 이 둘을 남긴다.
- **Don't** 로즈우드를 #a8625c처럼 밝게 되돌린다(종이 위 4.5:1 미달).

## 관리자 화면

관리자 화면(`src/pages/Admin*.tsx`, `adminUi.ts`)은 업무 화면이라 같은 색을 쓰되 장식을 쓰지 않는다. 색은 `tailwind.config.js` 의 `paper`·`desk`·`ink`·`soft`·`line`·`band`·`gold`·`accent`·`danger`·`warn`·`ok` 만 쓴다.

- 글꼴은 Pretendard 하나만 쓴다. 명조, 필기체, 꽃가지 그림은 쓰지 않는다.
- 주 버튼은 먹색(`bg-ink`)이다. 장미색(`accent`)은 초점 고리, 주소·선물 코드 같은 강조 글자에만 쓴다. 삭제 같은 위험 동작은 `danger` 로 따로 구분한다.
- 그라데이션, 흐림, 그림자를 쓰지 않는다. 구획은 `border-line` 카드와 `desk` 바탕의 대비로 나눈다.
- 글자색 `soft`(#6f625a)는 `desk` 바탕에서도 4.5:1 을 넘기도록 선물 페이지의 `--soft` 보다 한 단계 어둡다.
