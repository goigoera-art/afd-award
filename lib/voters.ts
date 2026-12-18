import { getDb } from './db';

export interface VoterRow { id: string; name: string; createdAt: string; ip: string; votes: Record<string, string> }

/** Только для админки: кто за кого проголосовал. */
export async function listVoters(): Promise<{ nominations: { id: string; title: string }[]; voters: VoterRow[] }> {
  const db = await getDb();
  const nominations = await db.query<{ id: string; title: string }>('select id, title from nominations order by position');
  const voters = await db.query<{ id: string; name: string; created_at: string; ip_hash: string }>('select id, name, created_at, ip_hash from voters order by created_at desc');
  const votes = await db.query<{ voter_id: string; nomination_id: string; name: string }>(
    'select v.voter_id, v.nomination_id, e.name from votes v join candidates c on c.id = v.candidate_id join entities e on e.id = c.entity_id',
  );
  const byVoter = new Map<string, Record<string, string>>();
  for (const v of votes) {
    if (!byVoter.has(v.voter_id)) byVoter.set(v.voter_id, {});
    byVoter.get(v.voter_id)![v.nomination_id] = v.name;
  }
  return {
    nominations,
    voters: voters.map((r) => ({ id: r.id, name: r.name, createdAt: new Date(r.created_at).toISOString(), ip: r.ip_hash.slice(0, 6), votes: byVoter.get(r.id) ?? {} })),
  };
}
