import { createHash, randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

export function json(data: unknown, status = 200, headers?: Record<string, string>) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}
export const fail = (status: number, error: string, extra?: Record<string, unknown>) => json({ error, ...extra }, status);

export function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === 'production') throw new Error('SESSION_SECRET (32+ символов) не задан');
  return 'dev-only-secret-do-not-use-in-production-0123456789';
}

/**
 * IP клиента. Route Handler не видит сокет, поэтому берём X-Forwarded-For:
 *  - TRUST_PROXY=true: первый адрес (его ставит ваш доверенный прокси);
 *  - иначе: последний адрес (его дописывает сам сервер, а подделанные клиентом идут левее).
 */
export function clientIp(req: NextRequest): string {
  const xf = req.headers.get('x-forwarded-for');
  if (xf) {
    const list = xf.split(',').map((x) => x.trim()).filter(Boolean);
    if (list.length) return process.env.TRUST_PROXY === 'true' ? list[0] : list[list.length - 1];
  }
  return req.headers.get('x-real-ip') ?? 'unknown';
}
export const ipHash = (ip: string) => sha256(`${secret()}|ip|${ip}`).slice(0, 32);

/** Защита от CSRF: запросы, меняющие состояние, должны идти с нашего же origin. */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true; // не браузер; cookie SameSite=Lax/Strict всё равно не уйдёт кросс-сайт
  try {
    const host = (process.env.TRUST_PROXY === 'true' && req.headers.get('x-forwarded-host')) || req.headers.get('host');
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// --- Rate limit (в памяти процесса; для нескольких инстансов вынесите в Redis) ---
const buckets = new Map<string, number[]>();
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) {
    buckets.set(key, arr);
    return false;
  }
  arr.push(now);
  buckets.set(key, arr);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  return true;
}

export const newToken = () => randomBytes(32).toString('base64url');
export const cookieSecure = () => (process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : process.env.NODE_ENV === 'production');
