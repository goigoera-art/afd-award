import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { MIME, PHOTOS_DIR, listPhotos } from '@/lib/photos';

export const dynamic = 'force-dynamic';

const headers = (type: string) => ({ 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id: raw } = await ctx.params;
  const id = raw.replace(/\.(jpg|jpeg|png|webp)$/i, '').toLowerCase();
  if (!/^[a-z0-9-]{1,60}$/.test(id)) return new NextResponse('Not found', { status: 404 });

  // 1) фото из админки (в БД) — главнее; data = null означает «удалено»
  const db = await getDb();
  const rows = await db.query<{ mime: string | null; data: Uint8Array | null }>('select mime, data from photos where entity_id = $1', [id]);
  if (rows.length) {
    const r = rows[0];
    if (!r.data || !r.mime) return new NextResponse('Not found', { status: 404 });
    return new NextResponse(Buffer.from(r.data), { headers: headers(r.mime) });
  }
  // 2) файл из data/photos (лежит в репозитории)
  const ph = listPhotos().get(id);
  if (!ph) return new NextResponse('Not found', { status: 404 });
  const ext = ph.file.split('.').pop()!.toLowerCase();
  return new NextResponse(fs.readFileSync(path.join(PHOTOS_DIR, ph.file)), { headers: headers(MIME[ext]) });
}
