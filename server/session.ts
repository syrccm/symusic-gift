// 관리자 세션: HMAC 서명 쿠키. 값은 "{만료시각}.{서명}".

const COOKIE_NAME = 'gift_admin';
const SESSION_SECONDS = 12 * 60 * 60;
const COOKIE_ATTRS = 'Path=/api/admin; HttpOnly; Secure; SameSite=Lax';
const encoder = new TextEncoder();

function base64url(bytes: ArrayBuffer): string {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(secret: string, message: string): Promise<ArrayBuffer> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return crypto.subtle.sign('HMAC', key, encoder.encode(message));
}

/** 길이와 내용이 드러나지 않도록 두 값을 HMAC 한 뒤 끝까지 비교한다. */
export async function safeEqual(a: string, b: string, secret: string): Promise<boolean> {
  const [left, right] = await Promise.all([hmac(secret, `cmp:${a}`), hmac(secret, `cmp:${b}`)]);
  const x = new Uint8Array(left);
  const y = new Uint8Array(right);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function createSessionCookie(secret: string, now = Date.now()): Promise<string> {
  const expires = Math.floor(now / 1000) + SESSION_SECONDS;
  const signature = base64url(await hmac(secret, `admin.${expires}`));
  return `${COOKIE_NAME}=${expires}.${signature}; ${COOKIE_ATTRS}; Max-Age=${SESSION_SECONDS}`;
}

export function clearSessionCookie(): string {
  return `${COOKIE_NAME}=; ${COOKIE_ATTRS}; Max-Age=0`;
}

export async function hasValidSession(request: Request, secret: string, now = Date.now()): Promise<boolean> {
  const header = request.headers.get('Cookie') ?? '';
  const pair = header
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!pair) return false;

  const [expiresText, signature] = pair.slice(COOKIE_NAME.length + 1).split('.');
  const expires = Number(expiresText);
  if (!signature || !Number.isInteger(expires) || expires * 1000 <= now) return false;

  const expected = base64url(await hmac(secret, `admin.${expires}`));
  return safeEqual(signature, expected, secret);
}
