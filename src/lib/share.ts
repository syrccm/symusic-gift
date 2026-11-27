import { giftUrl } from './gift';
import type { Gift } from './types';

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

/**
 * 공유 시트를 열고, 열 수 없으면 주소를 복사한다.
 * 돌려주는 문자열은 화면에 잠깐 띄울 안내(없으면 빈 문자열).
 */
export async function shareGift(gift: Gift): Promise<string> {
  const url = giftUrl(gift.slug);
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: gift.title, text: gift.title, url });
      return '';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return '';
    }
  }
  return (await copyText(url))
    ? '주소를 복사했어요. 원하는 곳에 붙여 넣어 주세요.'
    : '주소를 복사하지 못했어요. 주소창의 주소를 복사해 주세요.';
}
