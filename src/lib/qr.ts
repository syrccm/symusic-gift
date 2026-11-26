import { giftUrl } from './gift';

const QR_SIZE = 1024;

/** 선물 주소의 QR 을 1024px PNG(data URL)로 만든다. qrcode 는 필요할 때만 불러온다. */
export async function giftQrDataUrl(slug: string): Promise<string> {
  const { default: QRCode } = await import('qrcode');
  return QRCode.toDataURL(giftUrl(slug), { width: QR_SIZE, margin: 4, errorCorrectionLevel: 'M' });
}

/** QR PNG 를 {slug}.png 로 내려받는다. */
export async function downloadGiftQr(slug: string): Promise<void> {
  const link = document.createElement('a');
  link.href = await giftQrDataUrl(slug);
  link.download = `${slug}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
