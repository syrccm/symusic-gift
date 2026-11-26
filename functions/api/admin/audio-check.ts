// GET /api/admin/audio-check?slug= : 음원 두 파일이 R2 에 올라와 있는지 HEAD 로 확인
import type { Fn } from '../../../server/env';
import { fail, json } from '../../../server/http';
import { audioUrl, DEFAULT_AUDIO, slugError } from '../../../shared/gift';

async function head(url: string) {
  try {
    const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
    const size = Number(response.headers.get('Content-Length') ?? '0');
    return { ok: response.ok, status: response.status, size: response.ok && size > 0 ? size : null };
  } catch {
    return { ok: false, status: 0, size: null };
  }
}

export const onRequestGet: Fn = async ({ request }) => {
  const query = new URL(request.url).searchParams;
  const slug = query.get('slug') ?? '';
  if (slugError(slug)) return fail(400, 'slug 형식이 맞지 않아요.');

  // 파일명은 기본 song.mp3·song.wav. 예전 선물처럼 다른 이름이면 mp3·wav 로 넘긴다.
  const mp3Name = query.get('mp3') || DEFAULT_AUDIO.mp3;
  const wavName = query.get('wav') || DEFAULT_AUDIO.wav;
  if ([mp3Name, wavName].some((name) => name.length > 100 || /[\\/]/.test(name))) {
    return fail(400, '파일명 형식이 맞지 않아요.');
  }

  const [mp3, wav] = await Promise.all([head(audioUrl(slug, mp3Name)), head(audioUrl(slug, wavName))]);
  return json({ slug, mp3, wav });
};
