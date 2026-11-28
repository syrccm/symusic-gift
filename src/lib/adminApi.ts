import type { SiteSettings } from '../../shared/gift';
import type { Gift, GiftSummary } from './types';

/** 관리자 API 오류. status 401 이면 로그인 화면으로 돌아간다. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/admin${path}`, {
      ...init,
      credentials: 'same-origin',
      headers: init.body ? { 'Content-Type': 'application/json' } : undefined,
    });
  } catch {
    throw new ApiError(0, '서버에 연결하지 못했어요. 네트워크를 확인해 주세요.');
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // JSON 이 아닌 응답
  }
  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `요청을 처리하지 못했어요. (응답 ${response.status})`;
    throw new ApiError(response.status, message);
  }
  return data as T;
}

export interface FileCheck {
  ok: boolean;
  status: number;
  size: number | null;
}

export interface AudioCheck {
  slug: string;
  mp3: FileCheck;
  wav: FileCheck;
}

export interface ExtractResult {
  source: 'ai' | 'og';
  groom: string;
  bride: string;
  date: string;
  note?: string;
}

export const adminApi = {
  login: (password: string) =>
    call<{ ok: true }>('/login', { method: 'POST', body: JSON.stringify({ password }) }),
  logout: () => call<{ ok: true }>('/logout', { method: 'POST' }),
  list: () => call<{ gifts: GiftSummary[] }>('/gifts').then((data) => data.gifts),
  get: (slug: string) => call<{ gift: Gift }>(`/gifts/${encodeURIComponent(slug)}`).then((data) => data.gift),
  save: (gift: Gift, isNew: boolean) =>
    call<{ gift: Gift }>(`/gifts/${encodeURIComponent(gift.slug)}${isNew ? '?create=1' : ''}`, {
      method: 'PUT',
      body: JSON.stringify(gift),
    }).then((data) => data.gift),
  remove: (slug: string) => call<{ ok: true }>(`/gifts/${encodeURIComponent(slug)}`, { method: 'DELETE' }),
  extract: (url: string) => call<ExtractResult>('/extract', { method: 'POST', body: JSON.stringify({ url }) }),
  getSettings: () => call<{ settings: SiteSettings }>('/settings').then((data) => data.settings),
  saveSettings: (settings: SiteSettings) =>
    call<{ settings: SiteSettings }>('/settings', { method: 'PUT', body: JSON.stringify(settings) }).then(
      (data) => data.settings,
    ),
  audioCheck: (slug: string, audio: Gift['audio']) =>
    call<AudioCheck>(
      `/audio-check?slug=${encodeURIComponent(slug)}&mp3=${encodeURIComponent(audio.mp3)}&wav=${encodeURIComponent(audio.wav)}`,
    ),
};
