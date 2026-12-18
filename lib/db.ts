import fs from 'node:fs';
import path from 'node:path';
import { SEED_CANDIDATES, SEED_ENTITIES, SEED_NOMINATIONS } from '../data/candidates';

export interface Db {
  query<T = Record<string, any>>(sql: string, params?: unknown[]): Promise<T[]>;
  exec(sql: string): Promise<void>;
}

const g = globalThis as typeof globalThis & { __afdDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!g.__afdDb) {
    g.__afdDb = init().catch((err) => {
      g.__afdDb = undefined; // позволяем повторную попытку
      throw err;
    });
  }
  return g.__afdDb;
}

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import('pg');
    const pool = new Pool({
      connectionString: url,
      max: 10,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    });
    return {
      query: async (sql, params) => (await pool.query(sql, params as any[])).rows as any[],
      exec: async (sql) => {
        await pool.query(sql);
      },
    };
  }
  if (process.env.NODE_ENV === 'production') {
    console.warn('[afd] DATABASE_URL не задан — используется встроенный PGlite. Для продакшена настройте PostgreSQL.');
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const dir = process.env.PGLITE_DIR ?? path.join(process.cwd(), '.data', 'pglite');
  fs.mkdirSync(dir, { recursive: true });
  const pg = new PGlite(dir);
  await pg.waitReady;
  return {
    query: async (sql, params) => (await pg.query(sql, params as any[])).rows as any[],
    exec: async (sql) => {
      await pg.exec(sql);
    },
  };
}

export async function runMigrations(db: Db) {
  await db.exec('create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())');
  const dir = path.join(process.cwd(), 'db', 'migrations');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const done = new Set((await db.query<{ name: string }>('select name from schema_migrations')).map((r) => r.name));
  for (const f of files) {
    if (done.has(f)) continue;
    await db.exec(fs.readFileSync(path.join(dir, f), 'utf8'));
    await db.query('insert into schema_migrations (name) values ($1) on conflict do nothing', [f]);
  }
}

/** Добавляет недостающие записи. Существующие (в т.ч. правки из админки) не трогает. */
export async function seedMissing(db: Db) {
  for (const [i, n] of SEED_NOMINATIONS.entries()) {
    await db.query('insert into nominations (id, position, title, tagline) values ($1,$2,$3,$4) on conflict (id) do nothing', [n.id, i, n.title, n.tagline]);
  }
  for (const en of SEED_ENTITIES) {
    await db.query('insert into entities (id, name, kind, photo) values ($1,$2,$3,$4) on conflict (id) do nothing', [en.id, en.name, en.kind, en.photo]);
  }
  for (const c of SEED_CANDIDATES) {
    await db.query('insert into candidates (id, nomination_id, entity_id, position) values ($1,$2,$3,$4) on conflict (id) do nothing', [c.id, c.nominationId, c.entityId, c.position]);
  }
}

async function init(): Promise<Db> {
  const db = await connect();
  await runMigrations(db);
  const seeded = await db.query('select 1 from settings where key = $1', ['seeded']);
  if (seeded.length === 0) {
    await seedMissing(db);
    await db.query("insert into settings (key, value) values ('seeded','1') on conflict do nothing");
  }
  return db;
}

export async function isVotingOpen(db: Db): Promise<boolean> {
  const r = await db.query<{ value: string }>("select value from settings where key = 'voting_open'");
  return r[0]?.value !== 'false';
}
