import { NextRequest } from 'next/server';
import { guardAdmin } from '@/lib/admin-auth';
import { getDb } from '@/lib/db';
import { fail, json } from '@/lib/http';

export async function POST(req: NextRequest) {
  const denied = guardAdmin(req, { mutating: true });
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  if (typeof body?.open !== 'boolean') return fail(400, 'open: boolean');
  const db = await getDb();
  await db.query("insert into settings (key, value) values ('voting_open', $1) on conflict (key) do update set value = excluded.value", [String(body.open)]);
  return json({ open: body.open });
}
