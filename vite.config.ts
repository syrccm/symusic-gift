import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// /g/{slug} 와 /api/admin/* 은 Cloudflare Pages Functions 가 처리한다.
// 로컬에서 Functions 까지 보려면 `npm run preview`(wrangler pages dev)를 쓴다.
// `npm run dev` 는 화면 작업용이며, 두 경로의 요청을 8788 포트의 wrangler 로 넘긴다.
const PAGES_DEV = 'http://localhost:8788';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
  },
  server: {
    proxy: {
      '/api': { target: PAGES_DEV, headers: { origin: PAGES_DEV } },
      '/g/': { target: PAGES_DEV },
    },
  },
});
