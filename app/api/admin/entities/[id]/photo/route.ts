import { NextRequest } from 'next/server';
import { guardAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { fail, json } from '@/lib/http';
import { MIME, sniffImage } from '@/lib/photos';

const MAX = 6 * 1024 * 1024;

async function exists(id: string) {
  const db = await getDb();
  return (await db.query('select 1 from entities where id = $1', [id])).length > 0;
}

/** Фото хранится в БД — переживает перезапуски и деплои. */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = guardAdmin(req, { mutating: true });
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!/^[a-z0-9-]{1,60}$/.test(id) || !(await exists(id))) return fail(404, 'Не найдено');
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return fail(400, 'Нужен файл');
  if (file.size > MAX) return fail(413, 'Файл больше 6 МБ');
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniffImage(buf); // определяем по содержимому, а не по расширению
  if (!ext) return fail(415, 'Поддерживаются JPG, PNG, WebP');
  const db = await getDb();
  await db.query(
    `insert into photos (entity_id, mime, data, updated_at) values ($1,$2,$3, now())
     on conflict (entity_id) do update set mime = excluded.mime, data = excluded.data, updated_at = now()`,
    [id, MIME[ext], buf],
  );
  return json({ ok: true });
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = guardAdmin(req, { mutating: true });
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!/^[a-z0-9-]{1,60}$/.test(id) || !(await exists(id))) return fail(404, 'Не найдено');
  const db = await getDb();
  // запись с data = null скрывает и фото из data/photos
  await db.query(
    `insert into photos (entity_id, mime, data, updated_at) values ($1, null, null, now())
     on conflict (entity_id) do update set mime = null, data = null, updated_at = now()`,
    [id],
  );
  return json({ ok: true });
}
