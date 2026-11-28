import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_THEME, type ThemeKey } from '../../shared/gift';
import { adminApi, ApiError } from '../lib/adminApi';
import type { GiftSummary } from '../lib/types';
import AdminForm from './AdminForm';
import AdminList from './AdminList';
import AdminLogin from './AdminLogin';
import { usePageColor } from '../lib/usePageColor';
import { ui } from './adminUi';

type View =
  | { kind: 'loading' }
  | { kind: 'login' }
  | { kind: 'list' }
  | { kind: 'form'; slug: string | null };

/** /admin : 로그인 → 선물 목록 → 새 선물·수정 */
export default function Admin() {
  const [view, setView] = useState<View>({ kind: 'loading' });
  const [gifts, setGifts] = useState<GiftSummary[]>([]);
  const [error, setError] = useState('');
  const [defaultTheme, setDefaultTheme] = useState<ThemeKey>(DEFAULT_THEME);

  // 관리자 화면의 가장자리 색(slate-900)
  usePageColor('#0f172a');

  const showList = useCallback(async () => {
    setError('');
    try {
      const [list, settings] = await Promise.all([
        adminApi.list(),
        // 설정을 못 읽어도 목록은 보여 준다.
        adminApi.getSettings().catch((caught: unknown) => {
          if (caught instanceof ApiError && caught.status === 401) throw caught;
          return null;
        }),
      ]);
      setGifts(list);
      if (settings) setDefaultTheme(settings.defaultTheme);
      setView({ kind: 'list' });
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        setView({ kind: 'login' });
      } else {
        setError(caught instanceof Error ? caught.message : '목록을 불러오지 못했어요.');
        setView({ kind: 'list' });
      }
    }
  }, []);

  useEffect(() => {
    document.title = '관리자 — SY Music Gift';
    void showList();
  }, [showList]);

  const toLogin = useCallback(() => setView({ kind: 'login' }), []);

  const logout = async () => {
    try {
      await adminApi.logout();
    } finally {
      setView({ kind: 'login' });
    }
  };

  return (
    <div className={ui.page}>
      <main className={ui.wrap}>
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-semibold">SY Music Gift 관리자</h1>
          {(view.kind === 'list' || view.kind === 'form') && (
            <button type="button" className={ui.small} onClick={logout}>
              로그아웃
            </button>
          )}
        </header>

        {view.kind === 'loading' && <p className="text-white/60">불러오는 중…</p>}
        {view.kind === 'login' && <AdminLogin onDone={showList} />}
        {view.kind === 'list' && (
          <AdminList
            gifts={gifts}
            error={error}
            defaultTheme={defaultTheme}
            onDefaultThemeSaved={setDefaultTheme}
            onNew={() => setView({ kind: 'form', slug: null })}
            onEdit={(slug) => setView({ kind: 'form', slug })}
            onChanged={showList}
            onUnauthorized={toLogin}
          />
        )}
        {view.kind === 'form' && (
          <AdminForm
            key={view.slug ?? 'new'}
            slug={view.slug}
            defaultTheme={defaultTheme}
            onBack={showList}
            onUnauthorized={toLogin}
          />
        )}
      </main>
    </div>
  );
}
