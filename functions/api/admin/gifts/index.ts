// GET /api/admin/gifts : 선물 목록
import type { Fn } from '../../../../server/env';
import { json } from '../../../../server/http';
import { SLUG_PATTERN, type GiftSummary } from '../../../../shared/gift';

export const onRequestGet: Fn = async ({ env }) => {
  const gifts: GiftSummary[] = [];
  let cursor: string | undefined;
  do {
    const page = await env.GIFTS.list<Partial<GiftSummary>>({ cursor });
    for (const key of page.keys) {
      if (!SLUG_PATTERN.test(key.name)) continue; // 로그인 잠금 키 등은 건너뛴다
      gifts.push({
        slug: key.name,
        title: key.metadata?.title ?? '',
        names: key.metadata?.names ?? '',
        date: key.metadata?.date ?? '',
        updatedAt: key.metadata?.updatedAt,
      });
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);

  gifts.sort((a, b) => b.slug.localeCompare(a.slug));
  return json({ gifts });
};
