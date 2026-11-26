// /api/admin/* 공통 처리: 출처 확인, 세션 확인, 오류 응답.
import type { Fn } from '../../../server/env';
import { fail } from '../../../server/http';
import { hasValidSession } from '../../../server/session';

const OPEN_PATHS = new Set(['/api/admin/login', '/api/admin/logout']);

export const onRequest: Fn = async ({ request, env, next }) => {
  try {
    const url = new URL(request.url);

    // 내용을 바꾸는 요청은 같은 사이트에서 온 것만 받는다.
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const origin = request.headers.get('Origin');
      if (origin && origin !== url.origin) return fail(403, '허용되지 않은 요청이에요.');
    }

    if (!OPEN_PATHS.has(url.pathname.replace(/\/$/, ''))) {
      if (!env.SESSION_SECRET) return fail(500, '서버 설정이 아직 끝나지 않았어요. (SESSION_SECRET)');
      if (!(await hasValidSession(request, env.SESSION_SECRET))) return fail(401, '로그인이 필요해요.');
    }

    const response = await next();
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'no-store');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  } catch (error) {
    console.error('admin api error:', error instanceof Error ? error.message : error);
    return fail(500, '처리 중 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.');
  }
};
