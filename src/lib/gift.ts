import type { Gift } from './types';

export { audioUrl, downloadUrl, formatDate, giftUrl } from '../../shared/gift';

/** /g/{slug} 경로에서 slug 를 꺼낸다. 선물 경로가 아니면 null. */
export function slugFromPath(pathname: string): string | null {
  const match = /^\/g\/([^/]+)\/?$/.exec(pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

/** 서버가 HTML 에 넣어 준 초기 데이터를 읽는다. */
export function readInitialGift(): Gift | null {
  const text = document.getElementById('gift-data')?.textContent;
  if (!text) return null;
  try {
    return JSON.parse(text) as Gift;
  } catch {
    return null;
  }
}

export function coverUrl(fileName: string): string {
  return `/covers/${encodeURIComponent(fileName)}`;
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

/** 붙여 넣은 가사 글 → 배열. 빈 줄은 절 구분("")으로 하나만 남긴다. */
export function lyricsFromText(text: string): string[] {
  const lines: string[] = [];
  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    if (line === '' && (lines.length === 0 || lines[lines.length - 1] === '')) continue;
    lines.push(line);
  }
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

export function lyricsToText(lyrics: string[]): string {
  return lyrics.join('\n');
}
