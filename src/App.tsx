import { readInitialGift, slugFromPath } from './lib/gift';
import GiftPage from './pages/GiftPage';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

export default function App() {
  const { pathname } = window.location;
  if (pathname === '/' || pathname === '/index.html') return <Home />;

  const slug = slugFromPath(pathname);
  const gift = slug ? readInitialGift() : null;
  if (gift && gift.slug === slug) return <GiftPage gift={gift} />;

  return <NotFound />;
}
