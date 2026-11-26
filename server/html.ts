// 빌드된 index.html 템플릿에 OG 메타와 초기 데이터를 넣는다.
import { giftMeta, SITE_NAME, type Gift } from '../shared/gift';

const HEAD_BLOCK = /<!--gift:head-->[\s\S]*?<!--\/gift:head-->/;
const DATA_MARK = '<!--gift:data-->';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface Meta {
  title: string;
  description: string;
  image: string;
  url: string;
}

function headHtml(meta: Meta): string {
  const e = escapeHtml;
  return [
    '<!--gift:head-->',
    `<title>${e(meta.title)}</title>`,
    `<meta name="description" content="${e(meta.description)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${e(SITE_NAME)}" />`,
    `<meta property="og:title" content="${e(meta.title)}" />`,
    `<meta property="og:description" content="${e(meta.description)}" />`,
    `<meta property="og:image" content="${e(meta.image)}" />`,
    `<meta property="og:url" content="${e(meta.url)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    '<!--/gift:head-->',
  ].join('\n    ');
}

function replaceHead(template: string, meta: Meta): string {
  if (!HEAD_BLOCK.test(template)) throw new Error('템플릿에서 <!--gift:head--> 자리 표시를 찾지 못했어요.');
  return template.replace(HEAD_BLOCK, () => headHtml(meta));
}

export function renderGiftHtml(template: string, gift: Gift, origin: string): string {
  if (!template.includes(DATA_MARK)) throw new Error('템플릿에서 <!--gift:data--> 자리 표시를 찾지 못했어요.');
  const data = JSON.stringify(gift).replace(/</g, '\\u003c');
  return replaceHead(template, giftMeta(gift, origin)).replace(
    DATA_MARK,
    () => `<script id="gift-data" type="application/json">${data}</script>`,
  );
}

export function renderNotFoundHtml(template: string, origin: string): string {
  return replaceHead(template, {
    title: `선물을 찾을 수 없어요 — ${SITE_NAME}`,
    description: '주소를 다시 확인해 주세요.',
    image: `${origin}/og-default.png`,
    url: `${origin}/`,
  });
}
