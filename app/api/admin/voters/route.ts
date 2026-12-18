import { NextRequest } from 'next/server';
import { guardAdmin } from '@/lib/admin-auth';
import { json } from '@/lib/http';
import { listVoters } from '@/lib/voters';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const denied = guardAdmin(req);
  if (denied) return denied;
  return json(await listVoters());
}
