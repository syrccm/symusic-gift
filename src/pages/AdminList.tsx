import { useState } from 'react';
import { adminApi, ApiError } from '../lib/adminApi';
import { giftUrl } from '../lib/gift';
import { downloadGiftQr } from '../lib/qr';
import type { GiftSummary } from '../lib/types';
import { ui } from './adminUi';

interface Props {
  gifts: GiftSummary[];
  error: string;
  onNew: () => void;
  onEdit: (slug: string) => void;
  onChanged: () => void;
  onUnauthorized: () => void;
}

export default function AdminList({
  gifts,
  error,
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
        <h2 className="text-lg font-medium text-ink">선물 목록 ({gifts.length})</h2>
        <button type="button" className={ui.primary} onClick={onNew}>
          새 선물
        </button>
      </div>

      {(error || actionError) && (
        <p role="alert" className={ui.error}>
          {error || actionError}
        </p>
      )}

      {gifts.length === 0 && !error && (
        <p className={`${ui.card} text-soft`}>아직 선물이 없어요. [새 선물]로 만들어 보세요.</p>
      )}

      <ul className="space-y-3">
        {gifts.map((gift) => (
          <li key={gift.slug} className={ui.card}>
            <div className="min-w-0">
              <p className="break-keep text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{gift.names || '(이름 없음)'}</p>
              <p className="mt-0.5 text-sm text-soft">{gift.date}</p>
              <p className="mt-1.5 break-all font-mono text-sm text-accent">{gift.slug}</p>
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
