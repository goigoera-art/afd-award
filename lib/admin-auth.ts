import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { clientIp, cookieSecure, fail, sameOrigin, secret } from './http';

export const ADMIN_COOKIE = 'afd_admin';
const TTL_MS = 8 * 60 * 60 * 1000;

const sign = (p: string) => createHmac('sha256', secret()).update(`admin|${p}`).digest('base64url');

export function makeAdminToken(user: string): string {
  const payload = Buffer.from(JSON.stringify({ u: user, exp: Date.now() + TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function validToken(token: string | undefined): boolean {
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(payload));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const { u, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return typeof exp === 'number' && exp > Date.now() && u === (process.env.ADMIN_USERNAME ?? 'admin');
  } catch {
    return false;
  }
}

export function adminIpAllowed(req: NextRequest): boolean {
  const list = (process.env.ADMIN_ALLOWED_IPS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return list.length === 0 || list.includes(clientIp(req));
}

/** Вызывать первой строкой КАЖДОГО админского обработчика. Возвращает Response при отказе. */
export function guardAdmin(req: NextRequest, opts: { mutating?: boolean } = {}): NextResponse | null {
  if (!adminIpAllowed(req)) return fail(404, 'Not found');
  if (opts.mutating && !sameOrigin(req)) return fail(403, 'Forbidden');
  if (!validToken(req.cookies.get(ADMIN_COOKIE)?.value)) return fail(401, 'Требуется вход');
  return null;
}

export function setAdminCookie(res: NextResponse, token: string) {
  res.cookies.set(ADMIN_COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: cookieSecure(), path: '/', maxAge: TTL_MS / 1000 });
}
