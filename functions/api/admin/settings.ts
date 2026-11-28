// GET / PUT /api/admin/settings : 사이트 전체 설정(기본 페이지 색)
import type { Fn } from '../../../server/env';
import { fail, json, readJson } from '../../../server/http';
import { getSiteSettings } from '../../../server/settings';
import { isThemeKey, SITE_SETTINGS_KEY, type SiteSettings } from '../../../shared/gift';

export const onRequestGet: Fn = async ({ env }) => json({ settings: await getSiteSettings(env.GIFTS) });

export const onRequestPut: Fn = async ({ request, env }) => {
  const body = await readJson(request);
  if (!body) return fail(400, '보낸 내용의 형식이 맞지 않아요.');
  if (!isThemeKey(body.defaultTheme)) return fail(400, '기본 스타일 값이 맞지 않아요.');
  const settings: SiteSettings = { defaultTheme: body.defaultTheme };
  await env.GIFTS.put(SITE_SETTINGS_KEY, JSON.stringify(settings));
  return json({ settings });
};
