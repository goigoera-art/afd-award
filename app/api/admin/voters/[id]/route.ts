import { NextRequest } from 'next/server';
import { guardAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { fail, json } from '@/lib/http';

/** Удаляет аккаунт голосующего вместе со всеми его голосами (каскадом). */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = guardAdmin(req, { mutating: true });
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fail(400, 'Некорректный id');
  const db = await getDb();
  const [{ c }] = await db.query<{ c: number }>('select count(*)::int c from votes where voter_id = $1', [id]);
  const r = await db.query('delete from voters where id = $1 returning id', [id]);
  return r.length ? json({ ok: true, removedVotes: c }) : fail(404, 'Не найдено');
}
