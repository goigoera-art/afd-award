import { randomBytes } from 'node:crypto';
import { NextRequest } from 'next/server';
import { guardAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { fail, json } from '@/lib/http';

/** Добавить кандидата в номинацию: существующую сущность (entityId) или новую (name + kind). */
export async function POST(req: NextRequest) {
  const denied = guardAdmin(req, { mutating: true });
  if (denied) return denied;
  const b = await req.json().catch(() => null);
  const db = await getDb();
  if (typeof b?.nominationId !== 'string') return fail(400, 'nominationId');
  if (!(await db.query('select 1 from nominations where id = $1', [b.nominationId])).length) return fail(404, 'Нет такой номинации');

  let entityId: string = b.entityId;
  if (!entityId) {
    const name = String(b.name ?? '').trim();
    const kind = String(b.kind ?? 'person');
    if (!name || name.length > 80 || !['person', 'pair', 'event', 'meme'].includes(kind)) return fail(400, 'Нужны name и kind');
    entityId = `x-${randomBytes(4).toString('hex')}`;
    await db.query('insert into entities (id, name, kind, photo) values ($1,$2,$3,$4)', [entityId, name, kind, `/photos/${entityId}.jpg`]);
  } else if (!(await db.query('select 1 from entities where id = $1', [entityId])).length) return fail(404, 'Нет такой сущности');

  const id = `${b.nominationId}__${entityId}`;
  const [{ p }] = await db.query<{ p: number }>('select coalesce(max(position)+1,0)::int p from candidates where nomination_id = $1', [b.nominationId]);
  const r = await db.query('insert into candidates (id, nomination_id, entity_id, position) values ($1,$2,$3,$4) on conflict do nothing returning id', [id, b.nominationId, entityId, p]);
  return r.length ? json({ ok: true, id, entityId }) : fail(409, 'Этот кандидат уже в номинации');
}
