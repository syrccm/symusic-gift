// 화면(src)과 서버(functions)가 함께 쓰는 선물 데이터 규칙.

/** 선물 페이지 색 버전. 값이 없거나 모르는 값이면 DEFAULT_THEME 으로 보여 준다. */
export type ThemeKey = 'ocean' | 'mocha' | 'sage' | 'mist' | 'slate' | 'wine' | 'warm' | 'rose' | 'night';

/** KV 에 저장되는 선물 하나의 모양 (키 = slug) */
export interface Gift {
  slug: string;
  title: string;
  names: string;
  date: string;
  /** 예전 선물에 남아 있는 축하 메시지. 화면에는 표시하지 않는다. */
  message?: string;
  from: string;
  /** 빈 문자열은 절 구분 */
  lyrics: string[];
  /** R2 버킷의 {slug}/ 아래 파일명 */
  audio: { mp3: string; wav: string };
  /** 곡 제목. 있으면 가사 카드 머리글과 미리보기 설명에 쓰인다 */
  song?: string;
  /** public/covers/ 안 이미지 파일명 */
  cover?: string;
  theme?: ThemeKey;
}

/** 목록용 요약. KV 메타데이터로 함께 저장한다. */
export interface GiftSummary {
  slug: string;
  title: string;
  names: string;
  date: string;
  updatedAt?: string;
}

/** QR 과 안내에 쓰는 대표 주소 */
export const SITE_ORIGIN = 'https://gift.symusic.win';
/** 선물 음원 전용 R2 버킷. 파일은 {slug}/{파일명} 에 있다. */
export const FILES_ORIGIN = 'https://gift-files.symusic.win';
export const SITE_NAME = 'SY Music Gift';

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const THEMES: ThemeKey[] = ['ocean', 'mocha', 'sage', 'mist', 'slate', 'wine', 'warm', 'rose', 'night'];
export const DEFAULT_THEME: ThemeKey = 'ocean';
export const THEME_LABELS: Record<ThemeKey, string> = {
  ocean: '오션',
  mocha: '모카',
  sage: '세이지',
  mist: '미스트 블루',
  slate: '슬레이트',
  wine: '와인',
  warm: '웜 그레이',
  rose: '로즈 웨딩',
  night: '나이트',
};

export function isThemeKey(value: unknown): value is ThemeKey {
  return typeof value === 'string' && (THEMES as string[]).includes(value);
}

/** 사이트 전체 설정. 선물과 같은 KV 에 이 키로 저장한다(':' 가 있어 선물 slug 와 겹치지 않음). */
export const SITE_SETTINGS_KEY = 'config:site';

export interface SiteSettings {
  /** 선물에 색을 따로 정하지 않았을 때 쓰는 색 */
  defaultTheme: ThemeKey;
}

/** 저장된 값을 읽어 모르는 값은 기본값으로 채운다. */
export function readSiteSettings(raw: unknown): SiteSettings {
  const theme = raw && typeof raw === 'object' ? (raw as Record<string, unknown>).defaultTheme : undefined;
  return { defaultTheme: isThemeKey(theme) ? theme : DEFAULT_THEME };
}
export const DEFAULT_AUDIO = { mp3: 'song.mp3', wav: 'song.wav' };

/** 입력 길이 상한 (글자 수) */
export const LIMITS = {
  slug: 60,
  title: 80,
  names: 40,
  date: 30,
  song: 80,
  from: 40,
  message: 2000,
  lyricLine: 200,
  lyricLines: 300,
  fileName: 100,
};

export type ValidationResult = { ok: true; gift: Gift } | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** slug 형식 확인. 문제가 있으면 안내 문구, 없으면 null. */
export function slugError(slug: string): string | null {
  if (!slug) return 'slug 를 입력해 주세요.';
  if (slug.length > LIMITS.slug) return `slug 는 ${LIMITS.slug}자까지 쓸 수 있어요.`;
  if (!SLUG_PATTERN.test(slug)) {
    return 'slug 는 영문 소문자·숫자·하이픈(-)만 쓸 수 있고, 하이픈으로 시작하거나 끝날 수 없어요.';
  }
  return null;
}

/** 선물 데이터를 검증하고 정리된 객체를 돌려준다. */
export function validateGift(raw: unknown, slug: string): ValidationResult {
  const fail = (error: string): ValidationResult => ({ ok: false, error });

  const slugProblem = slugError(slug);
  if (slugProblem) return fail(slugProblem);
  if (!isRecord(raw)) return fail('선물 데이터 형식이 맞지 않아요.');
  if (raw.slug !== undefined && raw.slug !== slug) return fail('slug 값이 주소와 달라요.');

  const texts: Record<string, string> = {};
  const required: [key: 'title' | 'names' | 'date' | 'from', label: string, max: number][] = [
    ['title', '제목', LIMITS.title],
    ['names', '이름 표기', LIMITS.names],
    ['date', '날짜 표기', LIMITS.date],
    ['from', '보내는 이', LIMITS.from],
  ];
  for (const [key, label, max] of required) {
    const value = raw[key];
    if (typeof value !== 'string' || !value.trim()) return fail(`${label} 칸을 입력해 주세요.`);
    if (value.trim().length > max) return fail(`${label} 칸은 ${max}자까지 쓸 수 있어요.`);
    texts[key] = value.trim();
  }

  if (!Array.isArray(raw.lyrics) || raw.lyrics.some((line) => typeof line !== 'string')) {
    return fail('가사 형식이 맞지 않아요.');
  }
  const lyrics = (raw.lyrics as string[]).map((line) => line.trim());
  if (lyrics.length > LIMITS.lyricLines) return fail(`가사는 ${LIMITS.lyricLines}줄까지 쓸 수 있어요.`);
  if (lyrics.some((line) => line.length > LIMITS.lyricLine)) {
    return fail(`가사 한 줄은 ${LIMITS.lyricLine}자까지 쓸 수 있어요.`);
  }

  const audioRaw = isRecord(raw.audio) ? raw.audio : {};
  const fileName = (value: unknown): string | null => {
    if (typeof value !== 'string') return null;
    const name = value.trim();
    if (!name || name.length > LIMITS.fileName || /[\\/]/.test(name)) return null;
    return name;
  };
  const mp3 = fileName(audioRaw.mp3);
  const wav = fileName(audioRaw.wav);
  if (!mp3 || !wav) return fail('음원 파일명(mp3·wav)을 폴더 없이 파일명만 적어 주세요.');

  const gift: Gift = {
    slug,
    title: texts.title,
    names: texts.names,
    date: texts.date,
    from: texts.from,
    lyrics,
    audio: { mp3, wav },
  };

  if (raw.message !== undefined && raw.message !== '') {
    if (typeof raw.message !== 'string') return fail('메시지 형식이 맞지 않아요.');
    if (raw.message.trim().length > LIMITS.message) return fail(`메시지는 ${LIMITS.message}자까지 쓸 수 있어요.`);
    if (raw.message.trim()) gift.message = raw.message.trim();
  }
  if (raw.song !== undefined && raw.song !== '') {
    if (typeof raw.song !== 'string') return fail('곡 제목 형식이 맞지 않아요.');
    const song = raw.song.trim();
    if (song.length > LIMITS.song) return fail(`곡 제목은 ${LIMITS.song}자까지 쓸 수 있어요.`);
    if (song) gift.song = song;
  }
  if (raw.cover !== undefined && raw.cover !== '') {
    const cover = fileName(raw.cover);
    if (!cover) return fail('커버 이미지는 폴더 없이 파일명만 적어 주세요.');
    gift.cover = cover;
  }
  // 예전 테마 이름(purple 등)이나 모르는 값은 저장하지 않고 기본 색으로 보여 준다.
  if (isThemeKey(raw.theme)) gift.theme = raw.theme;
  return { ok: true, gift };
}

export function toSummary(gift: Gift, updatedAt?: string): GiftSummary {
  return { slug: gift.slug, title: gift.title, names: gift.names, date: gift.date, updatedAt };
}

/** "2026-12-05" → "2026년 12월 5일". 다른 형식은 적힌 그대로 보여 준다. */
export function formatDate(date: string): string {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(date);
  if (!match) return date;
  return `${Number(match[1])}년 ${Number(match[2])}월 ${Number(match[3])}일`;
}

/** 음원 주소. 한글 파일명도 쓸 수 있도록 파일명을 인코딩한다. */
export function audioUrl(slug: string, fileName: string): string {
  return `${FILES_ORIGIN}/${encodeURIComponent(slug)}/${encodeURIComponent(fileName)}`;
}

/** 내려받기 주소. ?dl=1 이 붙으면 첨부 파일로 내려받힌다. */
export function downloadUrl(slug: string, fileName: string): string {
  return `${audioUrl(slug, fileName)}?dl=1`;
}

/** 받는 분에게 전하는 선물 주소 */
export function giftUrl(slug: string): string {
  return `${SITE_ORIGIN}/g/${slug}`;
}

/** 미리보기(OG) 값. 설명에는 날짜와 곡 제목만 넣고 메시지 본문은 넣지 않는다. */
export function giftMeta(gift: Gift, origin: string) {
  const date = formatDate(gift.date);
  return {
    title: gift.title,
    description: gift.song ? `${date} · 축하곡 '${gift.song}'` : `${date} · 축하곡 선물`,
    image: gift.cover ? `${origin}/covers/${encodeURIComponent(gift.cover)}` : `${origin}/og-default.png`,
    url: `${origin}/g/${gift.slug}`,
  };
}
