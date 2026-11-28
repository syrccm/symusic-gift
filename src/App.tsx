import { lazy, Suspense } from 'react';
import { readInitialGift, slugFromPath } from './lib/gift';
import GiftPage from './pages/GiftPage';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import { ui } from './pages/adminUi';

// 관리자 화면은 따로 불러와서 선물 페이지 용량에 영향을 주지 않는다.
const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  if (pathname === '/' || pathname === '/index.html') return <Home />;

  if (pathname === '/admin') {
    return (
      <Suspense fallback={<div className={ui.page} />}>
        <Admin />
      </Suspense>
    );
  }

  const slug = slugFromPath(pathname);
  const gift = slug ? readInitialGift() : null;
  if (gift && gift.slug === slug) return <GiftPage gift={gift} />;

  return <NotFound />;
}
