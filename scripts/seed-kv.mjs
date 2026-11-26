// gifts/*.json 을 KV(GIFTS)에 넣는 마이그레이션 스크립트.
//   node scripts/seed-kv.mjs --local    로컬 실행(wrangler pages dev)용 저장소에 넣기
//   node scripts/seed-kv.mjs --remote   실제 KV 에 넣기
// 이미 있는 키는 파일 내용으로 덮어쓴다.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const giftsDir = path.join(root, 'gifts');

const target = process.argv.includes('--remote') ? '--remote' : process.argv.includes('--local') ? '--local' : null;
if (!target) {
  console.error('사용법: node scripts/seed-kv.mjs --local | --remote');
  process.exit(1);
}

// 셸을 거치지 않고 wrangler 를 직접 실행한다(인자에 따옴표·한글이 있어도 안전).
const wrangler = path.join(root, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
if (!existsSync(wrangler)) {
  console.error('wrangler 를 찾지 못했어요. 먼저 npm install 을 실행해 주세요.');
  process.exit(1);
}

const files = readdirSync(giftsDir).filter((name) => name.endsWith('.json')).sort();
for (const file of files) {
  const slug = file.slice(0, -'.json'.length);
  const filePath = path.join(giftsDir, file);
  const gift = JSON.parse(readFileSync(filePath, 'utf8'));
  if (!SLUG_PATTERN.test(slug) || gift.slug !== slug) {
    console.error(`gifts/${file}: 파일명과 slug 값이 맞지 않아 건너뛰어요.`);
    process.exitCode = 1;
    continue;
  }

  const metadata = JSON.stringify({
    slug,
    title: gift.title ?? '',
    names: gift.names ?? '',
    date: gift.date ?? '',
    updatedAt: new Date().toISOString(),
  });
  execFileSync(
    process.execPath,
    [wrangler, 'kv', 'key', 'put', slug, '--binding', 'GIFTS', '--path', filePath, '--metadata', metadata, target],
    { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] },
  );
  console.log(`넣었어요: ${slug} (${target.slice(2)})`);
}
console.log(`선물 ${files.length}개 처리 끝`);
