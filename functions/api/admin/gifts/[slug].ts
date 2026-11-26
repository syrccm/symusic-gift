// GET / PUT / DELETE /api/admin/gifts/{slug}
import type { Fn } from '../../../../server/env';
import { fail, json, readJson } from '../../../../server/http';
import { slugError, toSummary, validateGift } from '../../../../shared/gift';

function readSlug(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value : '';
}

export const onRequestGet: Fn = async ({ env, params }) => {
  const slug = readSlug(params.slug);
  if (slugError(slug)) return fail(400, 'slug 형식이 맞지 않아요.');
  const gift = await env.GIFTS.get(slug, 'json');
  return gift ? json({ gift }) : fail(404, '선물을 찾을 수 없어요.');
};

export const onRequestPut: Fn = async ({ request, env, params }) => {
  const slug = readSlug(params.slug);
  const body = await readJson(request);
  if (!body) return fail(400, '보낸 내용의 형식이 맞지 않아요.');

  const checked = validateGift(body, slug);
  if (!checked.ok) return fail(400, checked.error);

  // 새 선물은 같은 slug 가 이미 있으면 덮어쓰지 않는다.
  if (new URL(request.url).searchParams.get('create') === '1' && (await env.GIFTS.get(slug)) !== null) {
    return fail(409, '같은 slug 의 선물이 이미 있어요. 다른 slug 를 쓰거나 목록에서 수정해 주세요.');
  }

  const updatedAt = new Date().toISOString();
  await env.GIFTS.put(slug, JSON.stringify(checked.gift), { metadata: toSummary(checked.gift, updatedAt) });
  return json({ gift: checked.gift, updatedAt });
};

export const onRequestDelete: Fn = async ({ env, params }) => {
  const slug = readSlug(params.slug);
  if (slugError(slug)) return fail(400, 'slug 형식이 맞지 않아요.');
  await env.GIFTS.delete(slug);
  return json({ ok: true });
};
