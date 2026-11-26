// POST /api/admin/login { password }
import type { Fn } from '../../../server/env';
import { fail, json, readJson } from '../../../server/http';
import { createSessionCookie, safeEqual } from '../../../server/session';

const MAX_FAILURES = 5;
const LOCK_SECONDS = 15 * 60;

export const onRequestPost: Fn = async ({ request, env }) => {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    return fail(500, '서버 설정이 아직 끝나지 않았어요. (ADMIN_PASSWORD, SESSION_SECRET)');
  }

  // 선물 키(slug)에는 '_' 와 ':' 를 쓸 수 없으므로 겹치지 않는다.
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const key = `_login:${ip}`;
  const failures = Number((await env.GIFTS.get(key)) ?? '0') || 0;
  if (failures >= MAX_FAILURES) {
    return fail(429, '비밀번호를 여러 번 틀려 잠시 잠겼어요. 15분 뒤 다시 시도해 주세요.');
  }

  const body = await readJson(request);
  const password = typeof body?.password === 'string' ? body.password : '';
  const matched = password.length > 0 && password.length <= 200
    ? await safeEqual(password, env.ADMIN_PASSWORD, env.SESSION_SECRET)
    : false;

  if (!matched) {
    const count = failures + 1;
    await env.GIFTS.put(key, String(count), { expirationTtl: LOCK_SECONDS });
    const left = MAX_FAILURES - count;
    return fail(
      401,
      left > 0
        ? `비밀번호가 맞지 않아요. (${left}번 더 틀리면 15분 동안 잠겨요)`
        : '비밀번호를 여러 번 틀려 잠시 잠겼어요. 15분 뒤 다시 시도해 주세요.',
    );
  }

  if (failures > 0) await env.GIFTS.delete(key);
  return json({ ok: true }, 200, { 'Set-Cookie': await createSessionCookie(env.SESSION_SECRET) });
};
