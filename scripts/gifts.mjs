// gifts/*.json 읽기·검증과 HTML 삽입. 개발 서버(vite.config.ts)와 빌드 후처리(build-gifts.mjs)가 함께 쓴다.
import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

export const SITE_NAME = 'SY Music Gift';
export const DEFAULT_SITE_ORIGIN = 'https://gift.symusic.win';
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const THEMES = ['purple', 'rose', 'gold', 'blue', 'green'];

const HEAD_BLOCK = /<!--gift:head-->[\s\S]*?<!--\/gift:head-->/;
const DATA_MARK = '<!--gift:data-->';
const DATA_BLOCK = /<!--gift:data-->(?:<script id="gift-data"[\s\S]*?<\/script>)?/;

/** 배포 주소. 환경변수 SITE_ORIGIN 이 없으면 기본 주소를 쓴다. */
export function siteOrigin() {
  return (process.env.SITE_ORIGIN || DEFAULT_SITE_ORIGIN).replace(/\/+$/, '');
}

/** 선물 JSON 을 검증하고 정리된 객체를 돌려준다. 문제가 있으면 한국어 메시지로 오류를 던진다. */
export function validateGift(raw, fileSlug) {
  const where = `gifts/${fileSlug}.json`;
  const fail = (message) => {
    throw new Error(`${where}: ${message}`);
  };
  const text = (value, label) => {
    if (typeof value !== 'string' || !value.trim()) fail(`"${label}" 값이 비어 있어요.`);
    return value.trim();
  };
  const fileName = (value, label) => {
    const name = text(value, label);
    if (/[\\/]/.test(name)) fail(`"${label}" 에는 폴더 없이 파일명만 적어 주세요.`);
    return name;
  };

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) fail('JSON 객체 형식이 아니에요.');
  if (!SLUG_PATTERN.test(fileSlug)) {
    fail('파일명(slug)은 영문 소문자·숫자·하이픈(-)만 쓸 수 있어요.');
  }
  if (raw.slug !== fileSlug) fail(`"slug" 값이 파일명과 달라요. ("${fileSlug}" 로 맞춰 주세요)`);

  const message = Array.isArray(raw.message) ? raw.message.join('\n') : raw.message;
  if (!Array.isArray(raw.lyrics) || raw.lyrics.some((line) => typeof line !== 'string')) {
    fail('"lyrics" 는 문자열 배열로 적어 주세요. (빈 문자열은 절 구분)');
  }
  if (!raw.audio || typeof raw.audio !== 'object') fail('"audio" 에 mp3·wav 파일명을 적어 주세요.');

  const gift = {
    slug: fileSlug,
    title: text(raw.title, 'title'),
    names: text(raw.names, 'names'),
    date: text(raw.date, 'date'),
    message: text(message, 'message'),
    from: text(raw.from, 'from'),
    lyrics: raw.lyrics.map((line) => line.trim()),
    audio: {
      mp3: fileName(raw.audio.mp3, 'audio.mp3'),
      wav: fileName(raw.audio.wav, 'audio.wav'),
    },
  };
  if (raw.song !== undefined && raw.song !== '') gift.song = text(raw.song, 'song');
  if (raw.cover !== undefined && raw.cover !== '') gift.cover = fileName(raw.cover, 'cover');
  if (raw.theme !== undefined && raw.theme !== '') {
    if (!THEMES.includes(raw.theme)) fail(`"theme" 은 ${THEMES.join(', ')} 중 하나로 적어 주세요.`);
    gift.theme = raw.theme;
  }
  return gift;
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

/** slug 하나를 읽는다. 파일이 없으면 null. */
export async function loadGift(root, slug) {
  if (!SLUG_PATTERN.test(slug)) return null;
  const file = path.join(root, 'gifts', `${slug}.json`);
  if (!(await exists(file))) return null;

  let raw;
  try {
    raw = JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    throw new Error(`gifts/${slug}.json: JSON 문법 오류 — ${error.message}`, { cause: error });
  }
  const gift = validateGift(raw, slug);
  if (gift.cover && !(await exists(path.join(root, 'public', 'covers', gift.cover)))) {
    throw new Error(`gifts/${slug}.json: public/covers/${gift.cover} 파일이 없어요.`);
  }
  return gift;
}

/** gifts 폴더의 모든 선물을 읽는다. */
export async function loadGifts(root) {
  const dir = path.join(root, 'gifts');
  const files = (await exists(dir)) ? await readdir(dir) : [];
  const gifts = [];
  for (const file of files.filter((name) => name.endsWith('.json')).sort()) {
    const slug = file.slice(0, -'.json'.length);
    if (!SLUG_PATTERN.test(slug)) {
      throw new Error(`gifts/${file}: 파일명(slug)은 영문 소문자·숫자·하이픈(-)만 쓸 수 있어요.`);
    }
    gifts.push(await loadGift(root, slug));
  }
  return gifts;
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function headHtml({ title, description, image, url }) {
  const e = escapeHtml;
  return [
    '<!--gift:head-->',
    `<title>${e(title)}</title>`,
    `<meta name="description" content="${e(description)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${e(SITE_NAME)}" />`,
    `<meta property="og:title" content="${e(title)}" />`,
    `<meta property="og:description" content="${e(description)}" />`,
    `<meta property="og:image" content="${e(image)}" />`,
    `<meta property="og:url" content="${e(url)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    '<!--/gift:head-->',
  ].join('\n    ');
}

function replaceHead(template, meta) {
  if (!HEAD_BLOCK.test(template)) {
    throw new Error('index.html 에서 <!--gift:head--> 자리 표시를 찾지 못했어요.');
  }
  return template.replace(HEAD_BLOCK, () => headHtml(meta));
}

function replaceData(template, gift) {
  if (!template.includes(DATA_MARK)) {
    throw new Error('index.html 에서 <!--gift:data--> 자리 표시를 찾지 못했어요.');
  }
  const json = JSON.stringify(gift).replace(/</g, '\\u003c');
  return template.replace(
    DATA_BLOCK,
    () => `${DATA_MARK}<script id="gift-data" type="application/json">${json}</script>`,
  );
}

/** "2026-12-05" → "2026년 12월 5일". 다른 형식은 적힌 그대로. (src/lib/gift.ts 의 formatDate 와 같은 규칙) */
function formatDate(date) {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(date);
  if (!match) return date;
  return `${Number(match[1])}년 ${Number(match[2])}월 ${Number(match[3])}일`;
}

/** 미리보기 설명: 날짜와 곡 제목. 메시지 본문은 넣지 않는다. */
function giftDescription(gift) {
  const date = formatDate(gift.date);
  return gift.song ? `${date} · 축하곡 '${gift.song}'` : `${date} · 축하곡 선물`;
}

/** 선물 하나의 OG 메타 값. 빌드 검증에서도 같은 값을 기대값으로 쓴다. */
export function giftMeta(gift, origin) {
  return {
    // 제목에 이미 이름이 들어 있으면 이름을 한 번 더 붙이지 않는다.
    title: gift.title.includes(gift.names) ? gift.title : `${gift.title} — ${gift.names}`,
    description: giftDescription(gift),
    image: gift.cover
      ? `${origin}/covers/${encodeURIComponent(gift.cover)}`
      : `${origin}/og-default.png`,
    url: `${origin}/g/${gift.slug}`,
  };
}

/** 템플릿 HTML 에 선물의 OG 메타와 초기 데이터를 넣는다. */
export function renderGiftHtml(template, gift, origin) {
  return replaceData(replaceHead(template, giftMeta(gift, origin)), gift);
}

export function renderHomeHtml(template, origin) {
  return replaceHead(template, {
    title: SITE_NAME,
    description: '마음을 담은 축하곡 선물',
    image: `${origin}/og-default.png`,
    url: `${origin}/`,
  });
}

export function renderNotFoundHtml(template, origin) {
  return replaceHead(template, {
    title: `선물을 찾을 수 없어요 — ${SITE_NAME}`,
    description: '주소를 다시 확인해 주세요.',
    image: `${origin}/og-default.png`,
    url: `${origin}/`,
  });
}
