// 빌드 후처리: dist/g/{slug}/index.html 과 qr/{slug}.png 를 만들고, 결과를 스스로 검증한다.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import {
  giftMeta,
  loadGifts,
  renderGiftHtml,
  renderHomeHtml,
  renderNotFoundHtml,
  siteOrigin,
} from './gifts.mjs';

const QR_SIZE = 1024;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const qrDir = path.join(root, 'qr');

function metaContent(html, property) {
  const match = new RegExp(`<meta property="${property}" content="([^"]*)"`).exec(html);
  return match ? match[1] : null;
}

function unescapeHtml(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

/** 생성된 파일을 다시 읽어 확인한다. 문제 목록을 돌려준다. */
async function verify(gift, origin) {
  const problems = [];
  const htmlPath = path.join(dist, 'g', gift.slug, 'index.html');
  const expected = giftMeta(gift, origin);

  let html = '';
  try {
    html = await readFile(htmlPath, 'utf8');
  } catch {
    problems.push(`dist/g/${gift.slug}/index.html 이 만들어지지 않았어요.`);
  }
  if (html) {
    for (const key of ['title', 'description', 'image']) {
      const actual = metaContent(html, `og:${key}`);
      if (!actual) {
        problems.push(`dist/g/${gift.slug}/index.html 에 og:${key} 가 없어요.`);
      } else if (unescapeHtml(actual) !== expected[key]) {
        problems.push(`dist/g/${gift.slug}/index.html 의 og:${key} 값이 예상과 달라요. (${actual})`);
      }
    }
    if (!html.includes('<script id="gift-data" type="application/json">')) {
      problems.push(`dist/g/${gift.slug}/index.html 에 초기 데이터가 없어요.`);
    }
  }

  try {
    const png = await readFile(path.join(qrDir, `${gift.slug}.png`));
    const isPng = png.subarray(1, 4).toString('latin1') === 'PNG';
    const width = isPng ? png.readUInt32BE(16) : 0;
    const height = isPng ? png.readUInt32BE(20) : 0;
    if (width !== QR_SIZE || height !== QR_SIZE) {
      problems.push(`qr/${gift.slug}.png 크기가 ${QR_SIZE}px 이 아니에요. (${width}x${height})`);
    }
  } catch {
    problems.push(`qr/${gift.slug}.png 가 만들어지지 않았어요.`);
  }
  return problems;
}

async function main() {
  const origin = siteOrigin();
  const gifts = await loadGifts(root);

  let template;
  try {
    template = await readFile(path.join(dist, 'index.html'), 'utf8');
  } catch {
    throw new Error('dist/index.html 이 없어요. vite build 를 먼저 실행해 주세요.');
  }

  await mkdir(qrDir, { recursive: true });
  for (const gift of gifts) {
    const outDir = path.join(dist, 'g', gift.slug);
    await mkdir(outDir, { recursive: true });
    await writeFile(path.join(outDir, 'index.html'), renderGiftHtml(template, gift, origin));
    await QRCode.toFile(path.join(qrDir, `${gift.slug}.png`), `${origin}/g/${gift.slug}`, {
      width: QR_SIZE,
      margin: 4,
      errorCorrectionLevel: 'M',
    });
  }
  await writeFile(path.join(dist, '404.html'), renderNotFoundHtml(template, origin));
  await writeFile(path.join(dist, 'index.html'), renderHomeHtml(template, origin));

  const problems = [];
  for (const gift of gifts) problems.push(...(await verify(gift, origin)));
  if (problems.length > 0) {
    throw new Error(`빌드 결과 검증에 실패했어요.\n- ${problems.join('\n- ')}`);
  }

  console.log(`\n선물 ${gifts.length}개 생성·검증 완료 (주소 기준: ${origin})`);
  for (const gift of gifts) {
    console.log(`  /g/${gift.slug}  →  dist/g/${gift.slug}/index.html, qr/${gift.slug}.png`);
  }
  if (gifts.length === 0) console.log('  gifts 폴더에 선물 JSON 이 없어요.');
}

main().catch((error) => {
  console.error(`\n[build-gifts] ${error.message}`);
  process.exit(1);
});
