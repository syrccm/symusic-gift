import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { loadGift, renderGiftHtml, siteOrigin } from './scripts/gifts.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const giftsDir = path.join(root, 'gifts');

/**
 * 개발 서버에서 /g/{slug} 요청이 오면 gifts/{slug}.json 을 바로 읽어
 * 빌드 결과와 같은 방식으로 OG 메타와 초기 데이터를 넣어 준다.
 */
function giftServePlugin(): Plugin {
  return {
    name: 'gift-serve',
    apply: 'serve',
    configureServer(server) {
      server.watcher.add(giftsDir);
      const reload = (file: string) => {
        if (path.resolve(file).startsWith(giftsDir)) server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', reload);
      server.watcher.on('change', reload);
      server.watcher.on('unlink', reload);
    },
    // 미리보기 서버(npm run preview)는 Cloudflare Pages 처럼 /g/{slug} 에 선물별 HTML 을 내보낸다.
    configurePreviewServer(server) {
      const outDir = path.resolve(root, server.config.build.outDir);
      server.middlewares.use((req, _res, next) => {
        const match = /^\/g\/([^/?#]+)\/?(\?.*)?$/.exec(req.url ?? '');
        if (match && existsSync(path.join(outDir, 'g', match[1], 'index.html'))) {
          req.url = `/g/${match[1]}/index.html${match[2] ?? ''}`;
        }
        next();
      });
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        const match = /^\/g\/([^/?#]+)\/?(?:[?#].*)?$/.exec(ctx.originalUrl ?? '');
        if (!match) return html;
        const gift = await loadGift(root, decodeURIComponent(match[1]));
        return gift ? renderGiftHtml(html, gift, siteOrigin()) : html;
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), giftServePlugin()],
  build: {
    target: 'es2020',
  },
});
