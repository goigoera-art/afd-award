'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Logo } from './Art';

interface Cand { id: string; entityId: string; name: string; votes: number; percent: number; rank: number }
interface Nom { id: string; title: string; total: number; candidates: Cand[] }
interface Results {
  open: boolean;
  totals: { votes: number; voters: number; votersWithVotes: number; votersComplete: number; suspiciousIpGroups: number; suspiciousSessions: number };
  nominations: Nom[];
}
interface Entity { id: string; name: string; kind: string; photo: string | null }
interface Catalog {
  entities: Entity[];
  nominations: { id: string; title: string }[];
  candidates: { id: string; nomination_id: string; entity_id: string; votes: number }[];
}

class Unauthorized extends Error {}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const isForm = init?.body instanceof FormData;
  const res = await fetch(url, { ...init, headers: isForm ? undefined : { 'Content-Type': 'application/json' } });
  if (res.status === 401) throw new Unauthorized();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data?.error ?? 'Ошибка'), { status: res.status, data });
  return data as T;
}

const KIND: Record<string, string> = { person: 'Человек', pair: 'Пара', event: 'Событие', meme: 'Мем' };

function Login({ onDone }: { onDone: () => void }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setErr('');
    try {
      await call('/api/admin/login', { method: 'POST', body: JSON.stringify({ username: f.get('u'), password: f.get('p') }) });
      onDone();
    } catch (x) { setErr(x instanceof Unauthorized ? 'Неверный логин или пароль' : (x as Error).message); }
    finally { setBusy(false); }
  }
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <form onSubmit={submit} className="grain w-full max-w-sm border border-line bg-graphite p-8">
        <Logo className="mb-6 h-12 w-auto" />
        <h1 className="font-display text-2xl font-semibold uppercase tracking-wide">Панель организатора</h1>
        <label htmlFor="u" className="mt-6 block text-xs uppercase tracking-[.2em] text-silver">Логин</label>
        <input id="u" name="u" autoComplete="username" required className="mt-2 w-full border border-line bg-ink px-4 py-3 outline-none focus:border-violet" />
        <label htmlFor="p" className="mt-4 block text-xs uppercase tracking-[.2em] text-silver">Пароль</label>
        <input id="p" name="p" type="password" autoComplete="current-password" required className="mt-2 w-full border border-line bg-ink px-4 py-3 outline-none focus:border-violet" />
        <p role="alert" className="mt-3 min-h-5 text-sm text-[#ff9aa8]">{err}</p>
        <button disabled={busy} className="btn-violet mt-2 w-full px-6 py-3 font-display text-lg font-semibold uppercase tracking-[.14em] text-white disabled:opacity-60">{busy ? 'Проверяем…' : 'Войти'}</button>
      </form>
    </main>
  );
}

export default function AdminApp() {
  const [auth, setAuth] = useState<'loading' | 'no' | 'yes' | 'hidden'>('loading');
  const [res, setRes] = useState<Results | null>(null);
  const [cat, setCat] = useState<Catalog | null>(null);
  const [tab, setTab] = useState<'results' | 'voters' | 'catalog'>('results');
  const [msg, setMsg] = useState('');
  const [rev, setRev] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const [r, c] = await Promise.all([call<Results>('/api/admin/results'), call<Catalog>('/api/admin/catalog')]);
      setRes(r); setCat(c); setAuth('yes');
    } catch (e) {
      if (e instanceof Unauthorized) setAuth('no');
      else if ((e as any).status === 404) setAuth('hidden');
      else setMsg((e as Error).message);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (auth !== 'yes') return;
    const t = setInterval(refresh, 15000);
    return () => clearInterval(t);
  }, [auth, refresh]);

  async function act(fn: () => Promise<unknown>, ok: string) {
    setMsg('');
    try { await fn(); setMsg(ok); setRev((x) => x + 1); await refresh(); }
    catch (e) { if (e instanceof Unauthorized) setAuth('no'); else setMsg((e as Error).message); }
  }

  if (auth === 'loading') return <div className="p-10 text-mute" role="status">Загрузка…</div>;
  if (auth === 'hidden') return <div className="p-10 text-mute">Страница не найдена.</div>;
  if (auth === 'no') return <Login onDone={refresh} />;
  if (!res || !cat) return <div className="p-10 text-mute">Загрузка…</div>;

  const t = res.totals;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <header className="flex flex-wrap items-center gap-4 border-b border-line pb-6">
        <Logo className="h-10 w-auto" />
        <h1 className="font-display text-2xl font-semibold uppercase tracking-wide">Панель организатора</h1>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <span className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-[.16em] ${res.open ? 'bg-[#1d3b2a] text-[#7ee2a8]' : 'bg-[#40202a] text-[#ff9aa8]'}`}>{res.open ? 'Голосование открыто' : 'Голосование закрыто'}</span>
          <button onClick={() => act(() => call('/api/admin/voting', { method: 'POST', body: JSON.stringify({ open: !res.open }) }), res.open ? 'Голосование закрыто' : 'Голосование открыто')}
            className="btn-chrome px-4 py-2 text-xs font-semibold uppercase tracking-[.14em]">{res.open ? 'Закрыть' : 'Открыть'}</button>
          <a href="/api/admin/export" className="border border-line px-4 py-2 text-xs font-semibold uppercase tracking-[.14em] hover:border-silver">Экспорт CSV</a>
          <button onClick={async () => { await call('/api/admin/logout', { method: 'POST' }).catch(() => {}); setAuth('no'); }} className="px-3 py-2 text-xs uppercase tracking-[.14em] text-mute hover:text-white">Выйти</button>
        </div>
      </header>

      <p role="status" className="mt-4 min-h-6 text-sm text-[#c9b6ff]">{msg}</p>

      <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
        {[['Всего голосов', t.votes], ['Участников', t.voters], ['Проголосовали во всех', t.votersComplete], ['Подозрительные IP-группы', t.suspiciousIpGroups]].map(([k, v]) => (
          <div key={k as string} className="bg-graphite p-5">
            <p className="text-[11px] uppercase tracking-[.18em] text-mute">{k}</p>
            <p className="chrome-text mt-2 font-display text-5xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      {t.suspiciousIpGroups > 0 && <p className="mt-2 text-xs text-mute">Подозрительно: {t.suspiciousSessions} сессий приходят с {t.suspiciousIpGroups} адресов, где ≥3 входов. Это может быть общая сеть (школа, клуб, мобильный оператор).</p>}

      <div role="tablist" className="mt-8 flex gap-1 border-b border-line">
        {([['results', 'Итоги'], ['voters', 'Кто за кого'], ['catalog', 'Кандидаты и фото']] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`px-5 py-3 text-sm font-semibold uppercase tracking-[.14em] ${tab === k ? 'border-b-2 border-violet text-white' : 'text-mute hover:text-white'}`}>{l}</button>
        ))}
      </div>

      {tab === 'results' && (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {res.nominations.map((n) => (
            <section key={n.id} className="border border-line bg-graphite p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl font-semibold uppercase tracking-wide">{n.title}</h2>
                <span className="text-xs text-mute">{n.total} гол.</span>
              </div>
              <ul className="mt-4 space-y-3">
                {[...n.candidates].sort((a, b) => b.votes - a.votes).map((c) => (
                  <li key={c.id}>
                    <div className="flex items-baseline gap-2 text-sm">
                      <span className="w-6 font-display text-lg text-[#8b8e9b]">{c.votes > 0 ? c.rank : "–"}</span>
                      <span className="flex-1 truncate">{c.name}</span>
                      <span className="tabular-nums text-silver">{c.votes}</span>
                      <span className="w-14 text-right tabular-nums text-mute">{c.percent}%</span>
                    </div>
                    <div className="ml-8 mt-1 h-1.5 bg-line"><div className={`h-full ${c.rank === 1 && c.votes > 0 ? 'bg-violet' : 'bg-[#6b6f7c]'}`} style={{ width: `${c.percent}%` }} /></div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {tab === 'voters' && <VotersTab rev={rev} act={act} />}

      {tab === 'catalog' && <CatalogTab cat={cat} act={act} rev={rev} />}
    </div>
  );
}

function CatalogTab({ cat, act, rev }: { cat: Catalog; act: (fn: () => Promise<unknown>, ok: string) => Promise<void>; rev: number }) {
  const [newNom, setNewNom] = useState(cat.nominations[0]?.id ?? '');
  const [newName, setNewName] = useState('');
  const [newKind, setNewKind] = useState('person');
  const [pickEntity, setPickEntity] = useState('');
  const used = (eid: string) => cat.candidates.filter((c) => c.entity_id === eid).map((c) => cat.nominations.find((n) => n.id === c.nomination_id)?.title).join(', ');

  return (
    <div className="mt-6 space-y-10">
      <section>
        <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Сущности и фотографии</h2>
        <p className="mt-1 max-w-2xl text-sm text-mute">Одна сущность — одно фото во всех номинациях. Рекомендуемый формат — вертикальный 4:5, JPG/PNG/WebP до 6 МБ. Файл можно и просто положить в <code className="text-silver">data/photos/&lt;id&gt;.jpg</code>.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cat.entities.map((e) => (
            <li key={`${e.id}-${rev}`} className="flex gap-3 border border-line bg-graphite p-3">
              <div className="grain relative h-24 w-[76px] shrink-0 overflow-hidden bg-ink">
                {e.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.photo} alt={e.name} className="h-full w-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-[10px] uppercase tracking-widest text-mute">нет фото</span>}
              </div>
              <div className="min-w-0 flex-1">
                <input defaultValue={e.name} aria-label={`Название: ${e.name}`} maxLength={80}
                  onBlur={(ev) => { const v = ev.target.value.trim(); if (v && v !== e.name) act(() => call(`/api/admin/entities/${e.id}`, { method: 'PATCH', body: JSON.stringify({ name: v }) }), 'Название сохранено'); }}
                  className="w-full border border-transparent bg-transparent px-1 py-0.5 font-display text-lg uppercase tracking-wide outline-none hover:border-line focus:border-violet" />
                <p className="px-1 text-[11px] text-mute">{KIND[e.kind]} · <span className="text-[#6d6d7b]">{e.id}</span></p>
                <p className="truncate px-1 text-[11px] text-[#6d6d7b]" title={used(e.id)}>{used(e.id) || 'не участвует'}</p>
                <div className="mt-1.5 flex gap-2 px-1">
                  <label className="cursor-pointer text-xs font-semibold uppercase tracking-[.12em] text-[#b79bff] hover:text-white">
                    {e.photo ? 'Заменить' : 'Загрузить'}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
                      onChange={(ev) => { const f = ev.target.files?.[0]; if (!f) return; const fd = new FormData(); fd.append('file', f); act(() => call(`/api/admin/entities/${e.id}/photo`, { method: 'POST', body: fd }), 'Фото загружено'); ev.target.value = ''; }} />
                  </label>
                  {e.photo && <button onClick={() => act(() => call(`/api/admin/entities/${e.id}/photo`, { method: 'DELETE' }), 'Фото удалено')} className="text-xs uppercase tracking-[.12em] text-mute hover:text-white">Удалить</button>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Состав номинаций</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {cat.nominations.map((n) => (
            <div key={n.id} className="border border-line bg-graphite p-4">
              <h3 className="font-display text-lg uppercase tracking-wide">{n.title}</h3>
              <ul className="mt-3 divide-y divide-line">
                {cat.candidates.filter((c) => c.nomination_id === n.id).map((c) => (
                  <li key={c.id} className="flex items-center justify-between py-2 text-sm">
                    <span>{cat.entities.find((e) => e.id === c.entity_id)?.name} <span className="text-xs text-mute">· {c.votes} гол.</span></span>
                    <button
                      onClick={() => {
                        if (c.votes > 0 && !confirm(`За этого кандидата отдано голосов: ${c.votes}. Они будут удалены безвозвратно. Продолжить?`)) return;
                        act(() => call(`/api/admin/candidates/${c.id}?force=1`, { method: 'DELETE' }), 'Кандидат удалён');
                      }}
                      className="text-xs uppercase tracking-[.12em] text-mute hover:text-[#ff9aa8]" aria-label={`Удалить кандидата из номинации ${n.title}`}>Удалить</button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-graphite p-5">
        <h2 className="font-display text-xl font-semibold uppercase tracking-wide">Добавить кандидата</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
          <label className="text-xs uppercase tracking-[.16em] text-silver">Номинация
            <select value={newNom} onChange={(e) => setNewNom(e.target.value)} className="mt-1 w-full border border-line bg-ink px-3 py-2.5 text-sm normal-case tracking-normal">
              {cat.nominations.map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
            </select>
          </label>
          <label className="text-xs uppercase tracking-[.16em] text-silver">Существующая сущность
            <select value={pickEntity} onChange={(e) => setPickEntity(e.target.value)} className="mt-1 w-full border border-line bg-ink px-3 py-2.5 text-sm normal-case tracking-normal">
              <option value="">— новая (ниже) —</option>
              {cat.entities.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </label>
          <div className="hidden md:block" />
          {!pickEntity && (
            <>
              <label className="text-xs uppercase tracking-[.16em] text-silver">Название
                <input value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={80} className="mt-1 w-full border border-line bg-ink px-3 py-2.5 text-sm normal-case tracking-normal" />
              </label>
              <label className="text-xs uppercase tracking-[.16em] text-silver">Тип
                <select value={newKind} onChange={(e) => setNewKind(e.target.value)} className="mt-1 w-full border border-line bg-ink px-3 py-2.5 text-sm normal-case tracking-normal">
                  {Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
            </>
          )}
          <button
            onClick={() => act(() => call('/api/admin/candidates', { method: 'POST', body: JSON.stringify(pickEntity ? { nominationId: newNom, entityId: pickEntity } : { nominationId: newNom, name: newName, kind: newKind }) }).then(() => { setNewName(''); setPickEntity(''); }), 'Кандидат добавлен')}
            className="btn-violet self-end px-6 py-2.5 text-sm font-semibold uppercase tracking-[.14em] text-white">Добавить</button>
        </div>
      </section>
    </div>
  );
}

interface VotersData { nominations: { id: string; title: string }[]; voters: { id: string; name: string; createdAt: string; ip: string; votes: Record<string, string> }[] }

function VotersTab({ rev, act }: { rev: number; act: (fn: () => Promise<unknown>, ok: string) => Promise<void> }) {
  const [data, setData] = useState<VotersData | null>(null);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    const load = () => call<VotersData>('/api/admin/voters').then((d) => live && setData(d)).catch((e) => live && setErr((e as Error).message));
    load();
    const t = setInterval(load, 15000);
    return () => { live = false; clearInterval(t); };
  }, [rev]);
  if (err) return <p className="mt-6 text-[#ff9aa8]">{err}</p>;
  if (!data) return <p className="mt-6 text-mute">Загрузка…</p>;
  const list = data.voters.filter((v) => v.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по имени" aria-label="Поиск по имени" className="w-64 border border-line bg-ink px-3 py-2 text-sm outline-none focus:border-violet" />
        <span className="text-xs text-mute">Участников: {list.length}. Видно только вам — публично голоса анонимны.</span>
        <a href="/api/admin/export?type=voters" className="ml-auto border border-line px-4 py-2 text-xs font-semibold uppercase tracking-[.14em] hover:border-silver">CSV по людям</a>
      </div>
      <div className="mt-4 overflow-x-auto border border-line">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-graphite text-[11px] uppercase tracking-[.12em] text-mute">
            <tr>
              <th className="sticky left-0 bg-graphite px-3 py-3">Имя</th>
              <th className="px-3 py-3">Голосов</th>
              {data.nominations.map((n) => <th key={n.id} className="px-3 py-3">{n.title}</th>)}
              <th className="px-3 py-3"><span className="sr-only">Действия</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((v) => (
              <tr key={v.id} className="hover:bg-graphite/60">
                <td className="sticky left-0 bg-ink px-3 py-2.5 font-medium" title={`Вход: ${new Date(v.createdAt).toLocaleString('ru-RU')} · IP #${v.ip}`}>{v.name}</td>
                <td className="px-3 py-2.5 tabular-nums text-silver">{Object.keys(v.votes).length}/{data.nominations.length}</td>
                {data.nominations.map((n) => <td key={n.id} className="px-3 py-2.5 text-silver">{v.votes[n.id] ?? <span className="text-[#555563]">—</span>}</td>)}
                <td className="px-3 py-2.5 text-right">
                  <button
                    aria-label={`Удалить аккаунт ${v.name}`}
                    onClick={() => {
                      const n = Object.keys(v.votes).length;
                      if (!confirm(`Удалить аккаунт «${v.name}» и его голоса (${n})? Это нельзя отменить.`)) return;
                      act(() => call(`/api/admin/voters/${v.id}`, { method: 'DELETE' }), `Аккаунт «${v.name}» удалён`);
                    }}
                    className="text-xs uppercase tracking-[.12em] text-mute hover:text-[#ff9aa8]">Удалить</button>
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={data.nominations.length + 3} className="px-3 py-6 text-center text-mute">Пока никого нет</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
