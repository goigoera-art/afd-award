import { NextRequest, NextResponse } from 'next/server';
import { getDb } from './db';
import { cookieSecure, newToken, sha256 } from './http';

export const SESSION_COOKIE = 'afd_sid';
const MAX_AGE = 60 * 60 * 24 * 120;

export interface Voter { id: string; name: string }

export async function getVoter(req: NextRequest): Promise<Voter | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token || token.length !== 43) return null;
  const db = await getDb();
  const r = await db.query<Voter>('select id, name from voters where token_hash = $1', [sha256(token)]);
  return r[0] ?? null;
}

export async function createVoter(name: string, ipHash: string): Promise<{ voter: Voter; token: string }> {
  const db = await getDb();
  const token = newToken();
  const r = await db.query<Voter>('insert into voters (name, token_hash, ip_hash) values ($1,$2,$3) returning id, name', [name, sha256(token), ipHash]);
  return { voter: r[0], token };
}

export function setSessionCookie(res: NextResponse, token: string) {
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: cookieSecure(), path: '/', maxAge: MAX_AGE });
}
