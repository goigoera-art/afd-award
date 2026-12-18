import { NextRequest, NextResponse } from 'next/server';
import { adminIpAllowed, makeAdminToken, setAdminCookie } from '@/lib/admin-auth';
import { clientIp, fail, rateLimit, sameOrigin } from '@/lib/http';
import { verifyPassword } from '@/lib/password';

export async function POST(req: NextRequest) {
  if (!adminIpAllowed(req)) return fail(404, 'Not found');
  if (!sameOrigin(req)) return fail(403, 'Forbidden');
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash) return fail(503, 'Админ-доступ не настроен (ADMIN_PASSWORD_HASH)');
  if (!rateLimit(`adm:${clientIp(req)}`, 5, 15 * 60_000)) return fail(429, 'Слишком много попыток. Подождите 15 минут.');

  let body: any;
  try { body = await req.json(); } catch { return fail(400, 'Некорректный запрос'); }
  const user = process.env.ADMIN_USERNAME ?? 'admin';
  // verifyPassword вызывается всегда — время ответа не выдаёт, верен ли логин.
  const passOk = verifyPassword(String(body?.password ?? ''), hash);
  const userOk = String(body?.username ?? '') === user;
  if (!passOk || !userOk) return fail(401, 'Неверный логин или пароль');

  const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  setAdminCookie(res, makeAdminToken(user));
  return res;
}
