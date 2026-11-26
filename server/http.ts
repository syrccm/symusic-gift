/** JSON 응답. 관리자 API 는 캐시하지 않는다. */
export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

export function fail(status: number, error: string, headers: Record<string, string> = {}): Response {
  return json({ error }, status, headers);
}

const MAX_BODY_BYTES = 200_000;

/** 요청 본문을 JSON 객체로 읽는다. 형식이 맞지 않거나 너무 크면 null. */
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const type = request.headers.get('Content-Type') ?? '';
  if (!type.toLowerCase().includes('application/json')) return null;
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return null;
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
    return value as Record<string, unknown>;
  } catch {
    return null;
  }
}
