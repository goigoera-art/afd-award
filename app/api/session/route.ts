import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { clientIp, fail, ipHash, json, rateLimit, sameOrigin } from '@/lib/http';
import { createVoter, setSessionCookie, getVoter } from '@/lib/session';
import { normalizeName } from '@/lib/validate';

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return fail(403, 'Forbidden');
  const existing = await getVoter(req);
  if (existing) return json({ user: { name: existing.name } }); // сессия уже есть — новую не создаём

  const ip = clientIp(req);
  if (!rateLimit(`sess:${ip}`, 10, 60 * 60 * 1000)) return fail(429, 'Слишком много попыток. Попробуйте позже.');

  let body: any;
  try { body = await req.json(); } catch { return fail(400, 'Некорректный запрос'); }
  const n = normalizeName(body?.name);
  if (!n.ok) return fail(400, n.error);

  // Базовая защита от накрутки: лимит новых сессий с одного IP за сутки.
  const h = ipHash(ip);
  const max = Math.max(1, Number(process.env.MAX_SESSIONS_PER_IP ?? 5));
  const db = await getDb();
  const [{ c }] = await db.query<{ c: number }>("select count(*)::int c from voters where ip_hash = $1 and created_at > now() - interval '24 hours'", [h]);
  if (c >= max) return fail(429, 'С вашего адреса уже создано слишком много входов. Попробуйте завтра.');

  const { voter, token } = await createVoter(n.name, h);
  const res = NextResponse.json({ user: { name: voter.name } }, { headers: { 'Cache-Control': 'no-store' } });
  setSessionCookie(res, token);
  return res;
}
