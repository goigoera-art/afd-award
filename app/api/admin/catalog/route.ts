import { NextRequest } from 'next/server';
import { guardAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { json } from '@/lib/http';
import { photoVersions } from '@/lib/photos';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const denied = guardAdmin(req);
  if (denied) return denied;
  const db = await getDb();
  const photos = await photoVersions();
  const entities = (await db.query<any>('select id, name, kind from entities order by kind, name')).map((e) => ({
    ...e,
    photo: photos.has(e.id) ? `/photos/${e.id}?v=${photos.get(e.id)!.v}` : null,
  }));
  const nominations = await db.query<any>('select id, title from nominations order by position');
  const candidates = await db.query<any>(
    `select c.id, c.nomination_id, c.entity_id, (select count(*)::int from votes v where v.candidate_id = c.id) votes
       from candidates c order by c.position`,
  );
  return json({ entities, nominations, candidates });
}
