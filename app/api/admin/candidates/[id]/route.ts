import { NextRequest } from 'next/server';
import { guardAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { fail, json } from '@/lib/http';

/** Удалить кандидата. Если за него есть голоса — нужен ?force=1 (голоса будут удалены). */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = guardAdmin(req, { mutating: true });
  if (denied) return denied;
  const { id } = await ctx.params;
  const db = await getDb();
  const [{ c }] = await db.query<{ c: number }>('select count(*)::int c from votes where candidate_id = $1', [id]);
  if (c > 0 && req.nextUrl.searchParams.get('force') !== '1') return fail(409, `За кандидата отдано голосов: ${c}`, { votes: c });
  const r = await db.query('delete from candidates where id = $1 returning id', [id]);
  return r.length ? json({ ok: true, removedVotes: c }) : fail(404, 'Не найдено');
}
