import { useEffect, useState } from 'react';
import type { ThemeKey } from '../../shared/gift';
import { adminApi, ApiError } from '../lib/adminApi';
import { giftUrl } from '../lib/gift';
import { getGiftTheme } from '../lib/giftThemes';
import { downloadGiftQr } from '../lib/qr';
import type { GiftSummary } from '../lib/types';
import { ui } from './adminUi';
import ThemePicker from './ThemePicker';

interface Props {
  gifts: GiftSummary[];
  error: string;
  defaultTheme: ThemeKey;
  onDefaultThemeSaved: (theme: ThemeKey) => void;
  onNew: () => void;
  onEdit: (slug: string) => void;
  onChanged: () => void;
  onUnauthorized: () => void;
}

/** 사이트 기본 스타일 설정 카드 */
function DefaultThemeCard({
  value,
  onSaved,
  onUnauthorized,
}: {
  value: ThemeKey;
  onSaved: (theme: ThemeKey) => void;
  onUnauthorized: () => void;
}) {
  const [draft, setDraft] = useState<ThemeKey>(value);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => setDraft(value), [value]);

  const save = async () => {
    setSaving(true);
    setMessage('');
    setFailed(false);
    try {
      const settings = await adminApi.saveSettings({ defaultTheme: draft });
      onSaved(settings.defaultTheme);
      setMessage(`기본 스타일을 '${getGiftTheme(settings.defaultTheme).label}'(으)로 저장했어요. 선물 페이지에는 1분 안에 반영돼요.`);
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) onUnauthorized();
      else {
        setFailed(true);
        setMessage(caught instanceof Error ? caught.message : '저장하지 못했어요.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <details className={`group ${ui.card}`}>
      <summary className="-m-2 cursor-pointer list-none rounded-lg p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-200 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-3">
          <span className="font-medium text-purple-100">기본 스타일</span>
          <span className="flex items-center gap-2 text-sm text-white/70">
            <span
              aria-hidden="true"
              className="h-4 w-4 rounded-full ring-1 ring-white/40"
              style={{ background: getGiftTheme(value).bg }}
            />
            {getGiftTheme(value).label}
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </span>
        </span>
      </summary>
      <div className="mt-4 space-y-3">
        <ThemePicker
          label="색을 따로 정하지 않은 선물에 쓰는 색"
          value={draft}
          onChange={(theme) => theme && setDraft(theme)}
          disabled={saving}
        />
        <p className={ui.hint}>선물 수정 화면에서 '기본 스타일 따르기'로 둔 선물이 모두 이 색으로 보여요.</p>
        {message && (
          <p role={failed ? 'alert' : 'status'} className={failed ? ui.error : ui.success}>
            {message}
          </p>
        )}
        <button type="button" className={`${ui.primary} w-full`} disabled={saving || draft === value} onClick={save}>
          {saving ? '저장하는 중…' : '기본 스타일 저장'}
        </button>
      </div>
    </details>
  );
}

export default function AdminList({
  gifts,
  error,
  defaultTheme,
  onDefaultThemeSaved,
  onNew,
  onEdit,
  onChanged,
  onUnauthorized,
}: Props) {
  const [busySlug, setBusySlug] = useState('');
  const [actionError, setActionError] = useState('');

  const remove = async (gift: GiftSummary) => {
    const label = gift.names ? `${gift.names} (${gift.slug})` : gift.slug;
    if (!window.confirm(`"${label}" 선물을 삭제할까요?\n삭제하면 주소와 QR 이 더 이상 열리지 않아요.`)) return;
    setBusySlug(gift.slug);
    setActionError('');
    try {
      await adminApi.remove(gift.slug);
      onChanged();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) onUnauthorized();
      else setActionError(caught instanceof Error ? caught.message : '삭제하지 못했어요.');
    } finally {
      setBusySlug('');
    }
  };

  const qr = async (slug: string) => {
    setActionError('');
    try {
      await downloadGiftQr(slug);
    } catch {
      setActionError('QR 을 만들지 못했어요.');
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium text-purple-100">선물 목록 ({gifts.length})</h2>
        <button type="button" className={ui.primary} onClick={onNew}>
          새 선물
        </button>
      </div>

      <DefaultThemeCard value={defaultTheme} onSaved={onDefaultThemeSaved} onUnauthorized={onUnauthorized} />

      {(error || actionError) && (
        <p role="alert" className={ui.error}>
          {error || actionError}
        </p>
      )}

      {gifts.length === 0 && !error && (
        <p className={`${ui.card} text-white/60`}>아직 선물이 없어요. [새 선물]로 만들어 보세요.</p>
      )}

      <ul className="space-y-3">
        {gifts.map((gift) => (
          <li key={gift.slug} className={ui.card}>
            <div className="min-w-0">
              <p className="break-keep text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{gift.names || '(이름 없음)'}</p>
              <p className="mt-0.5 text-sm text-white/65">{gift.date}</p>
              <p className="mt-1.5 break-all font-mono text-sm text-purple-200">{gift.slug}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a className={ui.small} href={giftUrl(gift.slug)} target="_blank" rel="noopener">
                열기
              </a>
              <button type="button" className={ui.small} onClick={() => qr(gift.slug)}>
                QR
              </button>
              <button type="button" className={ui.small} onClick={() => onEdit(gift.slug)}>
                수정
              </button>
              <button
                type="button"
                className={`${ui.danger} ml-auto`}
                disabled={busySlug === gift.slug}
                onClick={() => remove(gift)}
              >
                {busySlug === gift.slug ? '삭제하는 중…' : '삭제'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
