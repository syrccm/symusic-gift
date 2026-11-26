# SY Music Gift

축하곡을 QR 코드로 전하는 작은 웹서비스입니다.
받는 분이 QR 을 찍으면 `/g/{slug}` 페이지가 열리고, 축하 메시지와 함께 곡을 듣고 가사를 보며 MP3·WAV 를 내려받을 수 있습니다.

- 사이트: https://gift.symusic.win (Cloudflare Pages, 정적)
- 음원: 선물 전용 R2 공개 버킷 `https://gift-files.symusic.win/{slug}/{파일명}`
- 구성: Vite + React + TypeScript + Tailwind

## 새 선물 추가 절차

### 1. JSON 작성

`gifts/sample.json` 을 복사해 `gifts/{slug}.json` 으로 저장하고 내용을 바꿉니다.
slug 는 영문 소문자·숫자·하이픈(-)만 쓰고, 파일명과 `slug` 값을 같게 맞춥니다.

| 필드 | 설명 |
| --- | --- |
| `slug` | 주소에 쓰이는 이름. 파일명과 같게 |
| `title` | 예: `"결혼을 축하합니다"` |
| `names` | 예: `"OO & OO"` |
| `date` | `"2026-12-05"` 형식이면 "2026년 12월 5일"로 보여 줍니다. 다른 형식은 적힌 그대로 보여 줍니다 |
| `message` | 축하 메시지. 줄바꿈은 `\n` |
| `from` | 보내는 사람 |
| `lyrics` | 가사 한 줄씩의 문자열 배열. 빈 문자열 `""` 은 절 구분 |
| `audio` | `{ "mp3": "파일명.mp3", "wav": "파일명.wav" }` — 폴더 없이 파일명만. 한글 파일명도 됩니다 |
| `song` | (선택) 곡 제목. 가사 카드 머리글에 "♪ 곡 제목"으로 보이고, 카카오톡 미리보기 설명에 "날짜 · 축하곡 '곡 제목'"으로 들어갑니다 |
| `cover` | (선택) `public/covers/` 안 이미지 파일명. 페이지 상단과 카카오톡 미리보기에 쓰입니다 |
| `theme` | (선택) `purple`(기본) · `rose` · `gold` · `blue` · `green` |

### 2. 음원 R2 업로드

선물 전용 R2 버킷의 `{slug}/` 폴더에 MP3·WAV 를 올립니다. 파일명은 JSON 의 `audio` 와 같게 합니다.
올린 뒤 두 주소가 열리는지 확인해 주세요.

```bash
curl -I https://gift-files.symusic.win/{slug}/파일명.mp3
curl -I https://gift-files.symusic.win/{slug}/파일명.wav
```

### 3. 빌드

```bash
npm run build
```

타입 검사 → 사이트 빌드 → 선물별 페이지(`dist/g/{slug}/index.html`)와 QR(`qr/{slug}.png`) 생성 순서로 진행됩니다.
JSON 에 빠진 값이 있거나, 생성된 페이지에 카카오톡 미리보기 정보(og:title·og:description·og:image)가 없거나, QR 이 만들어지지 않으면 빌드가 멈추고 이유를 알려 줍니다.

QR 에 담기는 주소는 `SITE_ORIGIN` 환경변수 + `/g/{slug}` 입니다. 기본값은 `https://gift.symusic.win` 입니다.

```bash
# 다른 주소로 QR 을 만들 때 (PowerShell)
$env:SITE_ORIGIN = "https://example.com"; npm run build
```

### 4. 배포

```bash
npx wrangler pages deploy dist --project-name symusic-gift --branch main
```

빌드와 배포를 한 번에 하려면 `npm run deploy` 를 씁니다.

### 5. QR 인쇄

`qr/{slug}.png` (1024px, 여백 포함)를 인쇄합니다. `qr/` 폴더는 빌드할 때마다 새로 만들어지며 저장소에는 올리지 않습니다.
인쇄 전에 휴대폰으로 QR 을 찍어 페이지가 열리고 곡이 재생되는지 확인해 주세요.

## 로컬 미리보기

```bash
npm install        # 처음 한 번
npm run dev        # http://localhost:5173/g/sample
```

`npm run dev` 는 `gifts/{slug}.json` 을 바로 읽어 보여 주므로, JSON 을 고치면 화면이 새로 고쳐집니다.

빌드 결과 그대로 확인하려면:

```bash
npm run build
npm run preview    # http://localhost:4173/g/sample
```

## 그 밖의 명령

```bash
npm run typecheck  # 타입 검사
npm run lint       # 린트
```

## 폴더 구성

```
gifts/            선물 JSON (파일 하나가 선물 하나)
public/covers/    커버 이미지
public/og-default.png  커버가 없을 때 쓰는 미리보기 이미지
scripts/gifts.mjs        JSON 읽기·검증, HTML 삽입 (개발 서버·빌드 공용)
scripts/build-gifts.mjs  선물별 HTML·QR 생성과 결과 검증
src/              화면 (React)
qr/               QR PNG (빌드 산출물, 저장소 제외)
```

## 참고

- 모바일 브라우저는 자동재생을 막으므로 "축하곡 듣기" 버튼을 눌러야 재생됩니다.
- 저장 버튼은 주소 뒤에 `?dl=1` 을 붙여 새 탭으로 엽니다(Cloudflare 규칙으로 첨부 파일로 내려받힘).
- 검색엔진에 노출되지 않도록 모든 페이지에 `noindex` 를 넣었습니다.
- 없는 주소는 `dist/404.html` 이 "선물을 찾을 수 없어요" 안내를 보여 줍니다.
