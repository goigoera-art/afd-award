import { NextRequest } from 'next/server';
import { getDb, isVotingOpen } from '@/lib/db';
import { fail, json, rateLimit, sameOrigin } from '@/lib/http';
import { getVoter } from '@/lib/session';

/** Поставить или изменить голос в одной номинации (пока голосование открыто). */
export async function PUT(req: NextRequest) {
  if (!sameOrigin(req)) return fail(403, 'Forbidden');
  const voter = await getVoter(req);
  if (!voter) return fail(401, 'Сначала введите имя');
  if (!rateLimit(`vote:${voter.id}`, 30, 60_000)) return fail(429, 'Слишком часто. Подождите минуту.');

  let body: any;
  try { body = await req.json(); } catch { return fail(400, 'Некорректный запрос'); }
  const { nominationId, candidateId } = body ?? {};
  if (typeof nominationId !== 'string' || typeof candidateId !== 'string') return fail(400, 'Некорректный запрос');

  const db = await getDb();
  if (!(await isVotingOpen(db))) return fail(403, 'Голосование закрыто');
  const ok = await db.query('select 1 from candidates where id = $1 and nomination_id = $2', [candidateId, nominationId]);
  if (!ok.length) return fail(400, 'Такого кандидата нет в этой номинации');

  // Уникальность (voter_id, nomination_id) — первичный ключ в БД, повтор = обновление выбора.
  await db.query(
    `insert into votes (voter_id, nomination_id, candidate_id) values ($1,$2,$3)
     on conflict (voter_id, nomination_id) do update set candidate_id = excluded.candidate_id, updated_at = now()`,
    [voter.id, nominationId, candidateId],
  );
  const [{ c }] = await db.query<{ c: number }>('select count(*)::int c from votes where voter_id = $1', [voter.id]);
  return json({ ok: true, nominationId, candidateId, voted: c });
}
