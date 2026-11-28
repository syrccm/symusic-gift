---
version: 1
slug: "src-pages-giftpage-tsx"
primary_target: "src/pages/GiftPage.tsx"
related_targets: ["src/pages/GiftPage.css","src/pages/PlainPage.tsx"]
---

# 선물 페이지 (/g/{slug})

Mode: Experience. 받는 사람(신랑·신부)이 QR·카카오톡 링크로 열어 곡을 듣고, 가사를 읽고, MP3로 간직하고, 나눈다.

- 사용자 피드백(2026-11-28): "너무 밋밋해요. 결혼식 신랑, 신부가 보고 듣는 만큼 아름다웠으면 좋겠어요. 너무 전문적이거나 차갑거나 딱딱하지 않았으면 좋겠습니다."
- 결정: 모바일 청첩장 표준(canon)을 정면으로 따른다. 완성도 기준선은 보자기카드·바른손카드·잇츠카드.
- 결정: 선물별 색 테마 9종을 없애고 한 가지 모습으로 통일한다.
- 결정: 신랑·신부 사진은 있으면 쓰고(`cover`), 없으면 꽃 선화로 대신한다. 둘 다 아름다워야 한다.
- 제약: 재생 → 가사 → 저장 → 공유 흐름과 요소 수는 늘리지 않는다(PRODUCT.md 원칙 1). 결혼 외 축하로 넓힐 수 있게 결혼 전용 장식은 문구 한 곳(영문 머리글)에만 둔다.

## Direction contract

THESIS: 축하곡 페이지를 신랑·신부가 방금 돌린 모바일 청첩장과 같은 언어로 짓는다. 아이보리 지면, 명조, 꽃, 넉넉한 여백, 가운데 정렬. 음악 앱식 어두운 플레이어와 흐린 그라데이션 표지를 버린다.

OWN-WORLD: 아이보리 종이 지면 #fbf8f4(넓은 화면 바깥은 한 톤 깊은 #efe8df 책상), 따뜻한 먹색 #3d3431, 로즈우드 강조 #9c5751(종이색 글자 4.5:1 을 넘기려고 #a8625c 에서 어둡게), 샴페인 금선 #c7ab86, 연분홍 띠 #f6ebe5. 한글은 고운바탕(명조), 영문 머리글은 Great Vibes 필기체, 이름 사이 &는 로즈우드 명조, 작은 UI 글씨만 Pretendard. 로즈우드·금색 선으로 그린 비대칭 매화 스프레이 선화(굵기 세 단계). 카드 상자·그림자·그라데이션 없음, 금색 머리카락 선과 여백으로 구획.

STORY: 이름이 청첩장처럼 적힌 첫 화면을 본다 → 동그란 재생 버튼을 누르면 꽃잎이 천천히 내리며 곡이 흐른다 → 가운데 정렬된 가사를 따라 읽는다 → MP3로 간직하고 가족·친구에게 나눈다 → "with love, 보내는 이"로 끝맺는다.

FIRST VIEWPORT: 390×844 기준 한 줄 가운데 정렬. 맨 위 폭 약 316px 꽃 스프레이 선화(사진이 있으면 높이 min(300px, 36svh) 아치형 사진), 그 아래 "Wedding Song" 필기체(로즈우드, 약 44px), 이름 "종은 & 아림" 명조 28px, 금선, 날짜. 이어서 곡 제목 명조 20px과 로즈우드 원형 재생 버튼(68px), 진행 선과 시간. 재생 버튼은 첫 화면 안에 있다.

FORM: 카테고리 표준(standing exit, 사용자가 직접 선택), 손에 쥔 목록 밖. seed:0ab4485644da8344. 서명 상호작용: 재생 중에만 꽃잎이 내리고 멈추면 그친다(동작 줄이기 설정 시 없음). 움직임 문법: 첫 화면 꽃가지가 펜으로 그리듯 한 번 나타나는 것과 꽃잎, 두 순간뿐이다.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
