// POST /api/admin/logout
import type { Fn } from '../../../server/env';
import { json } from '../../../server/http';
import { clearSessionCookie } from '../../../server/session';

export const onRequestPost: Fn = async () => json({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie() });
