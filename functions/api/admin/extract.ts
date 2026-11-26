// POST /api/admin/extract { url } : 청첩장 주소에서 신랑·신부 이름과 결혼 날짜 추출
import type { Fn } from '../../../server/env';
import { ExtractError, extractInvitation } from '../../../server/extract';
import { fail, json, readJson } from '../../../server/http';

export const onRequestPost: Fn = async ({ request, env }) => {
  const body = await readJson(request);
  const url = typeof body?.url === 'string' ? body.url.trim() : '';
  if (!url) return fail(400, '청첩장 주소를 넣어 주세요.');
  if (url.length > 2000) return fail(400, '주소가 너무 길어요.');

  try {
    return json(await extractInvitation(url, env.ANTHROPIC_API_KEY));
  } catch (error) {
    if (error instanceof ExtractError) return fail(422, error.message);
    throw error;
  }
};
