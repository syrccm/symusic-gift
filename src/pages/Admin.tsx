import { useCallback, useEffect, useState } from 'react';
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

  // 관리자 화면의 가장자리 색(desk)
  usePageColor('#efe8df');

  const showList = useCallback(async () => {
    setError('');
    try {
      setGifts(await adminApi.list());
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
          <h1 className="text-xl font-bold tracking-tight">SY Music Gift 관리자</h1>
          {(view.kind === 'list' || view.kind === 'form') && (
            <button type="button" className={ui.small} onClick={logout}>
              로그아웃
            </button>
          )}
        </header>

        {view.kind === 'loading' && <p className="text-soft">불러오는 중…</p>}
        {view.kind === 'login' && <AdminLogin onDone={showList} />}
        {view.kind === 'list' && (
          <AdminList
            gifts={gifts}
            error={error}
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
            onBack={showList}
            onUnauthorized={toLogin}
          />
        )}
      </main>
    </div>
  );
}
