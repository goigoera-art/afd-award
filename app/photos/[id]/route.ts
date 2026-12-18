import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { MIME, PHOTOS_DIR, listPhotos } from '@/lib/photos';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id: raw } = await ctx.params;
  const id = raw.replace(/\.(jpg|jpeg|png|webp)$/i, '').toLowerCase();
  if (!/^[a-z0-9-]{1,60}$/.test(id)) return new NextResponse('Not found', { status: 404 });
  const ph = listPhotos().get(id);
  if (!ph) return new NextResponse('Not found', { status: 404 });
  const buf = fs.readFileSync(path.join(PHOTOS_DIR, ph.file));
  const ext = ph.file.split('.').pop()!.toLowerCase();
  return new NextResponse(buf, {
    headers: { 'Content-Type': MIME[ext], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  });
}
