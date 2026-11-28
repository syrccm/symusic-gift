# SY Music Gift

축하곡을 QR 코드로 전하는 작은 웹서비스입니다.
받는 분이 QR 을 찍으면 `/g/{slug}` 페이지가 열리고, 곡을 들으며 가사를 보고 MP3·WAV 를 내려받을 수 있습니다.
선물은 관리자 화면(`/admin`)에서 만들며, 저장하면 배포 없이 바로 주소가 열립니다.

- 사이트: https://gift.symusic.win (Cloudflare Pages + Pages Functions)
- 관리자: https://gift.symusic.win/admin
- 선물 저장소: Cloudflare KV `GIFTS` (키 = slug, 값 = 선물 JSON)
- 음원: 선물 전용 R2 공개 버킷 `https://gift-files.symusic.win/{slug}/song.mp3`, `song.wav`

## 새 선물 만들기

### 1. 음원 올리기

R2 gift 버킷의 `{선물 코드}/` 폴더에 `song.mp3` 와 `song.wav` 를 올립니다.
선물 코드(slug)는 `20261205-arim` 처럼 결혼 날짜(YYYYMMDD) 뒤에 신부 이름의 로마자를 붙인 것입니다. 관리자 화면이 같은 규칙으로 자동 제안하므로, 그 값과 폴더 이름이 같아야 합니다.

### 2. 관리자 화면 열기

`https://gift.symusic.win/admin` 에서 비밀번호로 로그인하고 [새 선물]을 누릅니다.
로그인은 12시간 유지됩니다. 비밀번호를 5번 틀리면 15분 동안 잠깁니다.

### 3. 청첩장 주소 불러오기

청첩장 주소(https)를 넣고 [불러오기]를 누르면 신랑 이름, 신부 이름, 결혼 날짜 세 칸이 채워집니다. 인사말·예식장 주소·연락처는 가져오지 않습니다.

- 잘못 들어온 값은 그 자리에서 고치면 됩니다. 주소 없이 세 칸을 직접 입력해도 됩니다.
- 화면을 자바스크립트로 그리는 청첩장은 일부 칸이 비어 있을 수 있습니다.

이 세 칸으로 나머지가 자동으로 만들어지며 폼에는 보이지 않습니다.

| 항목 | 자동 값 |
| --- | --- |
| 제목 | `{신랑} & {신부}, 결혼을 축하합니다` |
| 이름 표기 | `{신랑} & {신부}` |
| 날짜 표기 | `YYYY년 M월 D일` |
| 보내는 이 | `서영신 드림` |
| 선물 코드 | `YYYYMMDD-` + 신부 이름의 로마자 |

선물 코드는 자동 제안값이 들어간 채로 고쳐 쓸 수 있습니다.
신부 이름은 국어의 로마자 표기법으로 소문자로 바꾸며, 한글 세 글자 이상이면 첫 글자를 성으로 보고 뺍니다(`이아림` → `arim`, `아림` → `arim`).
로마자로 바꿀 수 없는 이름이면 날짜까지만 채워지니 뒷부분을 영문으로 입력해 주세요.

### 4. 곡 제목과 가사 넣기

직접 입력하는 칸은 곡 제목과 가사 두 개입니다.
가사는 한 줄에 한 소절씩 붙여 넣고, 절 사이는 빈 줄로 띄웁니다.
[음원 확인]에 두 파일이 ✓ 로 나오는지 봅니다. ✗ 여도 저장은 되지만, 파일을 올려야 곡이 재생됩니다.
[미리보기]로 받는 분이 보게 될 화면을 저장 전에 확인할 수 있습니다.

### 5. 저장

[저장]을 누르면 바로 `https://gift.symusic.win/g/{선물 코드}` 가 열립니다. 다른 지역에서는 반영까지 1분쯤 걸릴 수 있습니다.
선물 코드는 저장한 뒤 바꿀 수 없습니다. 바꾸려면 새로 만들고 예전 것을 삭제해 주세요.
제목·이름 표기·날짜 표기·보내는 이를 고치려면 목록에서 [수정]을 누르고 '자세히'를 펼칩니다.

### 6. QR 내려받기

저장 화면이나 목록의 [QR] 로 1024px PNG 를 내려받아 인쇄합니다.
인쇄 전에 휴대폰으로 QR 을 찍어 페이지가 열리고 곡이 재생되는지 확인해 주세요.

## 선물 페이지 화면

위에서부터 다음 순서로 보입니다.

모바일 청첩장과 같은 모습(아이보리 종이, 명조, 꽃가지 그림)이며 모든 선물이 같은 모습입니다.

1. 꽃가지 그림(사진이 있으면 아치형 사진) · "Wedding Song" · 이름 · 날짜 · 축하 문구
2. 곡 제목과 재생 버튼("눌러서 축하곡 듣기"), 진행 바 — 재생하는 동안 꽃잎이 천천히 내립니다
3. 가사 전체 — 처음부터 펼쳐져 있으며 후렴은 장미색으로 보입니다
4. [MP3 저장]
5. [가족·친구에게 공유하기]
6. "with love" 와 보내는 이

## 선물 데이터

| 필드 | 설명 |
| --- | --- |
| `slug` | 주소에 쓰이는 이름 (KV 키와 같음) |
| `title` | 예: `"OO & OO, 결혼을 축하합니다"`. 카카오톡 미리보기 제목으로도 쓰입니다 |
| `names` | 예: `"OO & OO"` |
| `date` | 화면에 보이는 날짜. 예: `"2026년 12월 5일"` |
| `song` | (선택) 곡 제목. 가사 카드 머리글에 "♪ 곡 제목"으로 보입니다 |
| `message` | (선택) 예전 선물에 남아 있는 축하 메시지. 화면에는 표시하지 않습니다 |
| `from` | 보내는 이 |
| `lyrics` | 가사 한 줄씩의 배열. 빈 문자열 `""` 은 절 구분 |
| `audio` | `{ "mp3": "song.mp3", "wav": "song.wav" }` |
| `cover` | (선택) `public/covers/` 안 신랑·신부 사진 파일명. 있으면 머리에 아치형 사진으로, 없으면 꽃가지 그림으로 보입니다 |

카카오톡 미리보기 설명은 "날짜 · 축하곡 '곡 제목'" 으로 만들어집니다.
`cover` 는 관리자 화면에 칸이 없습니다. 예전 선물에 남은 `theme` 값은 읽지 않습니다(페이지 모습은 하나). 필요하면 `gifts/*.json` 을 고쳐 `npm run seed:remote` 로 넣습니다.

## 구성

```
functions/g/[slug].ts       /g/{slug}: KV 에서 읽어 OG 메타와 초기 데이터를 넣은 HTML 응답 (없으면 404)
functions/api/admin/        관리자 API: login, logout, gifts, gifts/{slug}, extract, audio-check
server/                     Functions 가 쓰는 코드 (세션 쿠키, HTML 삽입, 청첩장 추출)
shared/gift.ts              화면과 서버가 함께 쓰는 선물 규칙 (타입, 검증, 주소)
src/                        화면 (React): 선물 페이지, 관리자 화면
gifts/                      KV 에 넣을 때 쓰는 선물 JSON 원본 (sample, 20261205-arim)
scripts/seed-kv.mjs         gifts/*.json 을 KV 에 넣는 스크립트
wrangler.toml               Pages 설정 (빌드 폴더, KV 바인딩)
```

## 처음 설정 (한 번만)

KV 네임스페이스는 `npx wrangler kv namespace create GIFTS` 로 만들었고, id 는 `wrangler.toml` 에 적혀 있습니다.
비밀값 3개는 Pages 프로젝트에 넣습니다. 값은 저장소에 적지 않습니다.

```powershell
npx wrangler pages secret put ADMIN_PASSWORD --project-name symusic-gift
npx wrangler pages secret put SESSION_SECRET --project-name symusic-gift
npx wrangler pages secret put ANTHROPIC_API_KEY --project-name symusic-gift
```

- `ADMIN_PASSWORD`: 관리자 화면 비밀번호
- `SESSION_SECRET`: 로그인 쿠키 서명용 32바이트 랜덤 값. 바꾸면 모든 로그인이 풀립니다
- `ANTHROPIC_API_KEY`: 청첩장 추출용. 없거나 호출에 실패하면 미리보기 정보(og)만으로 채웁니다

비밀값은 다음 배포부터 적용됩니다. 기존 선물 JSON 을 KV 에 넣으려면:

```bash
npm run seed:remote
```

## 배포

화면이나 Functions 코드를 고쳤을 때만 배포합니다. 선물을 만들거나 고칠 때는 배포가 필요 없습니다.

```bash
npm run deploy
# = npm run build && npx wrangler pages deploy dist --project-name symusic-gift --branch main
```

## 로컬 확인

`.dev.vars` 파일에 로컬용 비밀값을 둡니다(저장소에 올리지 않음).

```
ADMIN_PASSWORD=로컬에서 쓸 비밀번호
SESSION_SECRET=아무 긴 문자열
```

```bash
npm install          # 처음 한 번
npm run seed:local   # gifts/*.json 을 로컬 KV 에 넣기
npm run preview      # 빌드 후 http://localhost:8788 (Functions 포함)
```

- `http://localhost:8788/g/sample`, `http://localhost:8788/admin` 으로 확인합니다.
- 로컬 KV 는 `.wrangler/` 폴더에 저장되며 실제 KV 와 별개입니다.
- `ANTHROPIC_API_KEY` 를 `.dev.vars` 에 넣지 않으면 청첩장 추출은 og 메타만으로 동작합니다.
- 화면만 빠르게 고칠 때는 `npm run preview` 를 켜 둔 채 다른 터미널에서 `npm run dev` 를 쓰면, `/api` 와 `/g/` 요청이 8788 포트로 넘어갑니다.

```bash
npm run typecheck    # 타입 검사
npm run lint         # 린트
```

## 참고

- 모바일 브라우저는 자동재생을 막으므로 "축하곡 듣기" 버튼을 눌러야 재생됩니다.
- 저장 버튼은 주소 뒤에 `?dl=1` 을 붙여 새 탭으로 엽니다(Cloudflare 규칙으로 첨부 파일로 내려받힘).
- "가족·친구에게 공유하기"는 공유 창을 열고, 열 수 없는 브라우저에서는 주소를 복사합니다.
- 검색엔진에 노출되지 않도록 모든 페이지에 `noindex` 를 넣었습니다.
- 청첩장 불러오기는 https 공개 주소만 받으며, 내부망 주소·IP 주소·2MB 넘는 페이지·3번 넘는 이동은 막습니다.
