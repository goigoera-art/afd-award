import { getDb, isVotingOpen } from './db';

export async function computeResults() {
  const db = await getDb();
  const rows = await db.query<{ nid: string; ntitle: string; cid: string; eid: string; name: string; votes: number }>(
    `select n.id nid, n.title ntitle, c.id cid, e.id eid, e.name, count(v.voter_id)::int votes
       from nominations n
       join candidates c on c.nomination_id = n.id
       join entities e on e.id = c.entity_id
       left join votes v on v.candidate_id = c.id and v.nomination_id = n.id
      group by n.id, n.title, n.position, c.id, c.position, e.id, e.name
      order by n.position, c.position`,
  );
  const map = new Map<string, { id: string; title: string; total: number; candidates: any[] }>();
  for (const r of rows) {
    if (!map.has(r.nid)) map.set(r.nid, { id: r.nid, title: r.ntitle, total: 0, candidates: [] });
    const n = map.get(r.nid)!;
    n.total += r.votes;
    n.candidates.push({ id: r.cid, entityId: r.eid, name: r.name, votes: r.votes });
  }
  const nominations = [...map.values()].map((n) => {
    const sorted = [...n.candidates].sort((a, b) => b.votes - a.votes);
    const rankOf = new Map<string, number>();
    sorted.forEach((c, i) => rankOf.set(c.id, i > 0 && sorted[i - 1].votes === c.votes ? rankOf.get(sorted[i - 1].id)! : i + 1));
    return {
      ...n,
      candidates: n.candidates.map((c) => ({ ...c, percent: n.total ? Math.round((c.votes / n.total) * 1000) / 10 : 0, rank: rankOf.get(c.id)! })),
    };
  });
  const [t] = await db.query<any>(
    `select (select count(*)::int from votes) votes,
            (select count(*)::int from voters) voters,
            (select count(distinct voter_id)::int from votes) active,
            (select count(*)::int from (select voter_id from votes group by voter_id having count(*) = (select count(*) from nominations)) x) complete`,
  );
  const [sus] = await db.query<any>(
    `select count(*)::int groups, coalesce(sum(c),0)::int sessions
       from (select count(*) c from voters group by ip_hash having count(*) >= 3) x`,
  );
  return {
    open: await isVotingOpen(db),
    totals: { votes: t.votes, voters: t.voters, votersWithVotes: t.active, votersComplete: t.complete, suspiciousIpGroups: sus.groups, suspiciousSessions: sus.sessions },
    nominations,
  };
}
