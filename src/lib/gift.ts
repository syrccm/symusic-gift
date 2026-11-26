import type { Gift } from './types';

/** 선물 음원 전용 R2 버킷. 파일은 {slug}/{파일명} 에 있다. */
const FILES_ORIGIN = 'https://gift-files.symusic.win';

/** /g/{slug} 경로에서 slug 를 꺼낸다. 선물 경로가 아니면 null. */
export function slugFromPath(pathname: string): string | null {
  const match = /^\/g\/([^/]+)\/?(?:index\.html)?$/.exec(pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

/** HTML 에 삽입된 초기 데이터를 읽는다. */
export function readInitialGift(): Gift | null {
  const text = document.getElementById('gift-data')?.textContent;
  if (!text) return null;
  try {
    return JSON.parse(text) as Gift;
  } catch {
    return null;
  }
}

/** 음원 주소. 한글 파일명도 쓸 수 있도록 파일명을 인코딩한다. */
export function audioUrl(slug: string, fileName: string): string {
  return `${FILES_ORIGIN}/${encodeURIComponent(slug)}/${encodeURIComponent(fileName)}`;
}

/** 내려받기 주소. ?dl=1 이 붙으면 첨부 파일로 내려받힌다. */
export function downloadUrl(slug: string, fileName: string): string {
  return `${audioUrl(slug, fileName)}?dl=1`;
}

export function coverUrl(fileName: string): string {
  return `/covers/${encodeURIComponent(fileName)}`;
}

/** "2026-12-05" → "2026년 12월 5일". 다른 형식은 적힌 그대로 보여 준다. */
export function formatDate(date: string): string {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(date);
  if (!match) return date;
  return `${Number(match[1])}년 ${Number(match[2])}월 ${Number(match[3])}일`;
}

/** 초 → "1:05" */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** 가사 배열을 빈 문자열 기준으로 절 단위로 묶는다. */
export function toStanzas(lyrics: string[]): string[][] {
  const stanzas: string[][] = [];
  let current: string[] = [];
  for (const line of lyrics) {
    if (line.trim() === '') {
      if (current.length > 0) stanzas.push(current);
      current = [];
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) stanzas.push(current);
  return stanzas;
}
