// /g/{slug}: KV 에서 선물을 읽어, 빌드된 index.html 에 OG 메타와 초기 데이터를 넣어 응답한다.
import type { Fn } from '../../server/env';
import { renderGiftHtml, renderNotFoundHtml } from '../../server/html';
import { getSiteSettings } from '../../server/settings';
import { SLUG_PATTERN, validateGift, type Gift } from '../../shared/gift';

function html(body: string, status: number): Response {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

export const onRequest: Fn = async ({ request, env, params }) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  const url = new URL(request.url);
  const template = await (await env.ASSETS.fetch(new URL('/', url))).text();

  const slug = typeof params.slug === 'string' ? params.slug : '';
  let gift: Gift | null = null;
  if (SLUG_PATTERN.test(slug)) {
    const stored = await env.GIFTS.get(slug, 'json');
    const checked = stored ? validateGift(stored, slug) : null;
    if (checked?.ok) gift = checked.gift;
  }

  if (!gift) return html(renderNotFoundHtml(template, url.origin), 404);
  // 색을 따로 정하지 않은 선물은 관리자가 정한 기본 스타일로 보여 준다(저장은 하지 않음).
  if (!gift.theme) gift = { ...gift, theme: (await getSiteSettings(env.GIFTS)).defaultTheme };
  return html(renderGiftHtml(template, gift, url.origin), 200);
};
