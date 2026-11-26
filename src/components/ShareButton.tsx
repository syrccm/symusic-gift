import { useEffect, useState } from 'react';
import { giftUrl } from '../lib/gift';
import type { Theme } from '../lib/theme';
import type { Gift } from '../lib/types';

interface Props {
  gift: Gift;
  theme: Theme;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 인앱 브라우저 등 clipboard API 가 막힌 곳을 위한 예전 방식
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, text.length);
      const copied = document.execCommand('copy');
      area.remove();
      return copied;
    } catch {
      return false;
    }
  }
}

/** 공유 시트를 열고, 열 수 없으면 주소를 복사해 토스트로 알려 준다. */
export default function ShareButton({ gift, theme }: Props) {
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const share = async () => {
    const url = giftUrl(gift.slug);
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: gift.title, text: gift.title, url });
        return;
      } catch (error) {
        // 사용자가 공유 창을 닫은 경우는 그대로 둔다.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    setToast(
      (await copyText(url))
        ? '주소를 복사했어요. 원하는 곳에 붙여 넣어 주세요.'
        : '주소를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.',
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={share}
        className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border bg-white/5 px-3 text-base font-medium text-white transition-colors hover:bg-white/10 active:bg-white/15 focus-visible:outline-none focus-visible:ring-2 ${theme.border} ${theme.ring}`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 flex-shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="18" cy="5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="19" r="2.5" />
          <path d="M8.2 10.8l7.6-4.5M8.2 13.2l7.6 4.5" />
        </svg>
        <span className="break-keep">가족·친구에게 공유하기</span>
      </button>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-5">
        {toast && (
          <p className="max-w-sm break-keep rounded-full bg-slate-950/90 px-5 py-3 text-center text-sm text-white shadow-lg shadow-black/40">
            {toast}
          </p>
        )}
      </div>
    </>
  );
}
