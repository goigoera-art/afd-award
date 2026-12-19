import { NextRequest } from 'next/server';
import { getDb, isVotingOpen } from '@/lib/db';
import { json } from '@/lib/http';
import { getVoter } from '@/lib/session';
import { photoVersions } from '@/lib/photos';

export const dynamic = 'force-dynamic';

function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Публичный бюллетень. НИКАКИХ счётчиков голосов, только список и личный выбор. */
export async function GET(req: NextRequest) {
  const db = await getDb();
  const voter = await getVoter(req);
  const [noms, cands, open] = await Promise.all([
    db.query<{ id: string; title: string; tagline: string }>('select id, title, tagline from nominations order by position'),
    db.query<{ id: string; nomination_id: string; entity_id: string; name: string; kind: string }>(
      'select c.id, c.nomination_id, c.entity_id, e.name, e.kind from candidates c join entities e on e.id = c.entity_id order by c.position',
    ),
    isVotingOpen(db),
  ]);
  const photos = await photoVersions();
  const nominations = noms.map((n, i) => {
    let list = cands
      .filter((c) => c.nomination_id === n.id)
      .map((c) => {
        const ph = photos.get(c.entity_id);
        return { id: c.id, name: c.name, kind: c.kind, photo: ph ? `/photos/${c.entity_id}?v=${ph.v}` : null };
      });
    if (voter) { // у каждого свой стабильный порядок — нет «выигрыша первой позиции»
      const r = rng(`${voter.id}:${n.id}`);
      list = list.map((x) => ({ x, k: r() })).sort((a, b) => a.k - b.k).map((o) => o.x);
    }
    return { id: n.id, index: i + 1, title: n.title, tagline: n.tagline, candidates: list };
  });
  let myVotes: Record<string, string> = {};
  if (voter) {
    const rows = await db.query<{ nomination_id: string; candidate_id: string }>('select nomination_id, candidate_id from votes where voter_id = $1', [voter.id]);
    myVotes = Object.fromEntries(rows.map((r) => [r.nomination_id, r.candidate_id]));
  }
  return json({ user: voter ? { name: voter.name } : null, open, nominations, myVotes });
}
