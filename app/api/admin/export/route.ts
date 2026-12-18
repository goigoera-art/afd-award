import { NextRequest, NextResponse } from 'next/server';
import { guardAdmin } from '@/lib/admin-auth';
import { computeResults } from '@/lib/results';
import { listVoters } from '@/lib/voters';

export const dynamic = 'force-dynamic';

// Защита от CSV-инъекций (=, +, -, @ в начале ячейки откроются в Excel как формула)
const cell = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: NextRequest) {
  const denied = guardAdmin(req);
  if (denied) return denied;
  if (req.nextUrl.searchParams.get('type') === 'voters') {
    const { nominations, voters } = await listVoters();
    const head = ['Имя', 'Вход', 'Голосов', ...nominations.map((n) => n.title)].map(cell).join(';');
    const rows = voters.map((v) => [v.name, v.createdAt, Object.keys(v.votes).length, ...nominations.map((n) => v.votes[n.id] ?? '')].map(cell).join(';'));
    return new NextResponse('\uFEFF' + [head, ...rows].join('\r\n') + '\r\n', {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="afd-voters.csv"', 'Cache-Control': 'no-store' },
    });
  }
  const r = await computeResults();
  const lines = [['Номинация', 'Кандидат', 'Голосов', 'Процент', 'Место', 'Всего в номинации'].map(cell).join(';')];
  for (const n of r.nominations) for (const c of n.candidates) lines.push([n.title, c.name, c.votes, `${c.percent}%`, c.rank, n.total].map(cell).join(';'));
  const body = '﻿' + lines.join('\r\n') + '\r\n';
  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="afd-results-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
