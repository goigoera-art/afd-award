import { NextRequest } from 'next/server';
import { guardAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { fail, json } from '@/lib/http';

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = guardAdmin(req, { mutating: true });
  if (denied) return denied;
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (name.length < 1 || name.length > 80) return fail(400, 'Имя: от 1 до 80 символов');
  const db = await getDb();
  const r = await db.query('update entities set name = $1 where id = $2 returning id', [name, id]);
  return r.length ? json({ ok: true }) : fail(404, 'Не найдено');
}
