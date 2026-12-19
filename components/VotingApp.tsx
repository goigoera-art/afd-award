'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Logo, NominationArt, Placeholder, Trophy } from './Art';
import { NAME_MAX, normalizeName } from '@/lib/validate';

interface Candidate { id: string; name: string; kind: string; photo: string | null }
interface Nomination { id: string; index: number; title: string; tagline: string; candidates: Candidate[] }
interface Ballot { user: { name: string } | null; open: boolean; nominations: Nomination[]; myVotes: Record<string, string> }
interface Pending { nom: Nomination; cand: Candidate }

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? 'Что-то пошло не так. Попробуйте ещё раз.');
  return data as T;
}

const pad = (n: number) => String(n).padStart(2, '0');

/* ------------------------------ вспомогательное ------------------------------ */

function Reveal({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} id={id} className={`reveal ${className}`}>{children}</div>;
}

function Modal({ open, onClose, dismissible = true, label, children }: { open: boolean; onClose?: () => void; dismissible?: boolean; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className="m-auto w-[min(92vw,30rem)] border border-line bg-graphite p-0 shadow-2xl"
      onCancel={(e) => { e.preventDefault(); if (dismissible) onClose?.(); }}
      onClick={(e) => { if (dismissible && e.target === ref.current) onClose?.(); }}
    >
      {open && children}
    </dialog>
  );
}

/* ------------------------------ вход по имени ------------------------------ */

function NameGate({ open, onDone }: { open: boolean; onDone: (name: string) => void }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 50); }, [open]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const n = normalizeName(value);
    if (!n.ok) return setError(n.error);
    setBusy(true); setError('');
    try {
      const r = await api<{ user: { name: string } }>('/api/session', { method: 'POST', body: JSON.stringify({ name: n.name }) });
      onDone(r.user.name);
    } catch (err) {
      setError((err as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <Modal open={open} dismissible={false} label="Вход в голосование">
      <form onSubmit={submit} noValidate className="grain p-7 sm:p-9">
        <Logo className="mb-6 h-14 w-auto" />
        <h2 className="font-display text-3xl font-semibold uppercase leading-none tracking-wide">Как тебя зовут?</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-mute">Введи имя или никнейм, чтобы начать голосование. Голоса анонимны — другие участники их не увидят.</p>
        <label htmlFor="name" className="mt-6 block text-xs font-medium uppercase tracking-[.2em] text-silver">Имя или никнейм</label>
        <input
          id="name" ref={input} value={value} onChange={(e) => { setValue(e.target.value); setError(''); }}
          maxLength={NAME_MAX + 8} autoComplete="nickname" autoCapitalize="words" spellCheck={false}
          aria-invalid={!!error} aria-describedby="name-err"
          className="mt-2 w-full border border-line bg-ink px-4 py-3.5 text-lg text-white outline-none transition focus:border-violet"
          placeholder="Например, Асад"
        />
        <p id="name-err" role="alert" className="mt-2 min-h-5 text-sm text-[#ff9aa8]">{error}</p>
        <button type="submit" disabled={busy} className="btn-violet mt-3 w-full px-6 py-3.5 font-display text-lg font-semibold uppercase tracking-[.14em] text-white disabled:opacity-60">
          {busy ? 'Входим…' : 'Войти и голосовать'}
        </button>
        <p className="mt-4 text-xs leading-relaxed text-mute">Один вход — один голос в каждой номинации. Выбор можно менять, пока голосование открыто.</p>
      </form>
    </Modal>
  );
}

/* ------------------------------ карточка кандидата ------------------------------ */

function CandidateCard({ nom, cand, chosen, hasVote, open, onPick }: { nom: Nomination; cand: Candidate; chosen: boolean; hasVote: boolean; open: boolean; onPick: () => void }) {
  const [broken, setBroken] = useState(false);
  const showImg = cand.photo && !broken;
  return (
    <article className={`group relative flex flex-col border bg-plate transition duration-300 ${chosen ? 'border-violet shadow-[0_0_0_1px_#8b5cf6,0_18px_40px_-20px_#8b5cf6]' : 'border-line hover:-translate-y-1 hover:border-[#4b4b58]'}`}>
      <div className="relative aspect-[4/5] overflow-hidden bg-ink">
        {showImg ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cand.photo!} alt={cand.name} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover object-[50%_22%] transition duration-500 group-hover:scale-[1.04]" />
        ) : (
          <Placeholder name={cand.name} kind={cand.kind} />
        )}
        {chosen && (
          <span className="animate-pop absolute left-3 top-3 bg-violet px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[.18em] text-white">
            ✓ Твой выбор
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h4 className="font-display text-xl font-semibold uppercase leading-tight tracking-wide">{cand.name}</h4>
        <button
          type="button" onClick={onPick} disabled={!open || chosen}
          aria-label={`${chosen ? 'Выбрано' : hasVote ? 'Выбрать вместо текущего' : 'Голосовать за'} ${cand.name} — ${nom.title}`}
          className={`mt-auto px-4 py-2.5 text-sm font-semibold uppercase tracking-[.14em] disabled:cursor-not-allowed ${
            chosen ? 'border border-violet text-[#c9b6ff]' : !open ? 'border border-line text-mute' : hasVote ? 'btn-chrome' : 'btn-violet text-white'
          }`}
        >
          {chosen ? 'Выбрано' : !open ? 'Закрыто' : hasVote ? 'Выбрать' : 'Голосовать'}
        </button>
      </div>
    </article>
  );
}

/* ------------------------------ основное приложение ------------------------------ */

export default function VotingApp() {
  const [ballot, setBallot] = useState<Ballot | null>(null);
  const [loadError, setLoadError] = useState('');
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [modalError, setModalError] = useState('');
  const [toast, setToast] = useState('');
  const [active, setActive] = useState('');

  const load = useCallback(async () => {
    try { setBallot(await api<Ballot>('/api/ballot')); setLoadError(''); }
    catch (e) { setLoadError((e as Error).message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3800); return () => clearTimeout(t); }, [toast]);

  // подсветка текущей номинации в навигации
  useEffect(() => {
    if (!ballot?.user) return;
    const els = ballot.nominations.map((n) => document.getElementById(`nom-${n.id}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setActive(e.target.id.slice(4)); }, { rootMargin: '-35% 0px -55% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [ballot?.user, ballot?.nominations]);

  if (!ballot) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6 text-center" role="status">
        {loadError ? (
          <div>
            <p className="text-lg text-silver">Не удалось загрузить голосование</p>
            <p className="mt-1 text-sm text-mute">{loadError}</p>
            <button onClick={load} className="btn-violet mt-5 px-6 py-3 text-sm font-semibold uppercase tracking-widest text-white">Повторить</button>
          </div>
        ) : (
          <Logo className="animate-pulse h-16 w-auto opacity-70" />
        )}
      </div>
    );
  }

  const { nominations, myVotes, open, user } = ballot;
  const total = nominations.length;
  const voted = nominations.filter((n) => myVotes[n.id]).length;
  const firstOpen = nominations.find((n) => !myVotes[n.id]) ?? nominations[0];

  async function confirm() {
    if (!pending) return;
    setBusy(true); setModalError('');
    try {
      const wasChange = !!myVotes[pending.nom.id];
      await api('/api/votes', { method: 'PUT', body: JSON.stringify({ nominationId: pending.nom.id, candidateId: pending.cand.id }) });
      setBallot((b) => b && { ...b, myVotes: { ...b.myVotes, [pending.nom.id]: pending.cand.id } });
      setToast(wasChange ? `Выбор изменён: ${pending.cand.name}` : `Голос принят: ${pending.cand.name}`);
      setPending(null);
    } catch (e) {
      const msg = (e as Error).message;
      setModalError(msg);
      if (msg.includes('закрыто')) load();
    } finally { setBusy(false); }
  }

  const prev = pending ? pending.nom.candidates.find((c) => c.id === myVotes[pending.nom.id]) : undefined;

  return (
    <>
      <NameGate open={!user} onDone={(name) => { setBallot((b) => b && { ...b, user: { name } }); load(); }} />

      {/* Панель */}
      <header className="sticky top-0 z-30 border-b border-line bg-ink/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2.5 sm:px-8">
          <a href="#top" aria-label="AFD Премия — наверх" className="shrink-0"><Logo className="h-8 w-auto" /></a>
          <nav aria-label="Номинации" className="no-scrollbar hidden min-w-0 flex-1 gap-1 overflow-x-auto xl:flex">
            {nominations.map((n) => (
              <a key={n.id} href={`#nom-${n.id}`} aria-current={active === n.id ? 'true' : undefined}
                className={`flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[.12em] transition ${active === n.id ? 'bg-plate text-white' : 'text-mute hover:text-white'}`}>
                {myVotes[n.id] ? <span className="text-violet" aria-label="проголосовано">✓</span> : <span className="text-[#555563]">{pad(n.index)}</span>}
                {n.title}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-3 text-right">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[.18em] text-silver" aria-live="polite">Проголосовано {voted} из {total}</p>
              <div className="mt-1.5 h-[3px] w-40 max-w-[44vw] bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={voted} aria-label="Личный прогресс">
                <div className="h-full bg-violet transition-all duration-500" style={{ width: `${(voted / total) * 100}%` }} />
              </div>
            </div>
            {user && <span className="hidden max-w-[9rem] truncate text-xs text-mute sm:block" title={user.name}>{user.name}</span>}
          </div>
        </div>
        {/* Мобильная навигация по номинациям */}
        <nav aria-label="Номинации" className="no-scrollbar flex gap-1 overflow-x-auto border-t border-line px-3 py-1.5 xl:hidden">
          {nominations.map((n) => (
            <a key={n.id} href={`#nom-${n.id}`} className={`flex shrink-0 items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[.1em] ${active === n.id ? 'bg-plate text-white' : 'text-mute'}`}>
              {myVotes[n.id] ? <span className="text-violet">✓</span> : <span className="text-[#555563]">{pad(n.index)}</span>}{n.title}
            </a>
          ))}
        </nav>
      </header>

      <main id="top">
        {!open && (
          <div role="status" className="border-b border-violet/40 bg-violet-deep/30 px-4 py-3 text-center text-sm text-[#d9ccff]">
            Голосование закрыто. Ваши голоса сохранены, итоги будут объявлены на церемонии.
          </div>
        )}

        {/* Первый экран */}
        <section className="relative overflow-hidden border-b border-line">
          <div className="grain absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 pb-14 pt-10 sm:px-8 lg:grid-cols-[1.15fr_.85fr] lg:pb-20 lg:pt-16">
            <div>
              <p className="animate-rise text-xs font-medium uppercase tracking-[.35em] text-violet">Ежегодная церемония · {nominations.length} номинаций</p>
              <h1 className="animate-rise mt-5 font-display text-[clamp(3.6rem,13vw,10.5rem)] font-bold uppercase leading-[.86] tracking-tight" style={{ animationDelay: '.08s' }}>
                <span className="chrome-text block">AFD</span>
                <span className="block text-white">Премия</span>
              </h1>
              <div className="animate-rise mt-7 h-1 w-24 bg-violet" style={{ animationDelay: '.16s' }} />
              <p className="animate-rise mt-6 max-w-md font-display text-2xl uppercase leading-snug tracking-wide text-silver sm:text-3xl" style={{ animationDelay: '.2s' }}>
                Выбери легенд своего сообщества
              </p>
              <div className="animate-rise mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: '.28s' }}>
                <a href={`#nom-${firstOpen.id}`} className="btn-violet relative overflow-hidden px-9 py-4 font-display text-xl font-semibold uppercase tracking-[.14em] text-white">
                  Начать голосование
                </a>
                <span className="text-sm text-mute">{voted > 0 ? `Уже выбрано: ${voted} из ${total}` : 'Один голос в каждой номинации'}</span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[26rem]">
              <Trophy className="animate-floaty relative z-10 mx-auto h-auto w-[78%] drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]" />
            </div>
          </div>

          {/* Навигация по номинациям */}
          <div className="relative mx-auto max-w-7xl px-4 pb-10 sm:px-8">
            <h2 className="mb-4 text-xs font-medium uppercase tracking-[.3em] text-mute">Номинации</h2>
            <ol className="grid grid-cols-3 gap-px border border-line bg-line sm:grid-cols-5">
              {nominations.map((n) => (
                <li key={n.id} className="bg-graphite">
                  <a href={`#nom-${n.id}`} className="group relative flex h-full flex-col items-center gap-2 px-2 pb-3 pt-3 text-center transition hover:bg-plate">
                    <span className="absolute left-2 top-1.5 text-[10px] tracking-widest text-[#555563]">{pad(n.index)}</span>
                    {myVotes[n.id] && <span className="absolute right-2 top-1 text-xs text-violet" aria-label="проголосовано">✓</span>}
                    <NominationArt id={n.id} className="h-16 w-16 transition duration-300 group-hover:scale-110 sm:h-20 sm:w-20" />
                    <span className="font-display text-[13px] font-medium uppercase leading-tight tracking-wide text-silver">{n.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Номинации */}
        {nominations.map((n) => (
          <section key={n.id} id={`nom-${n.id}`} aria-labelledby={`h-${n.id}`} className="border-b border-line">
            <Reveal className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
              <div className="flex items-end justify-between gap-6">
                <div className="min-w-0">
                  <span className="outline-num font-display text-7xl font-bold leading-none sm:text-9xl" aria-hidden="true">{pad(n.index)}</span>
                  <h3 id={`h-${n.id}`} className="-mt-3 font-display text-4xl font-bold uppercase leading-none tracking-tight sm:-mt-5 sm:text-6xl">{n.title}</h3>
                  <p className="mt-3 text-base text-mute">{n.tagline}</p>
                  <p className="mt-2 text-xs uppercase tracking-[.22em] text-[#6d6d7b]">
                    {myVotes[n.id] ? <span className="text-[#b79bff]">✓ Голос отдан</span> : 'Выбери одного'}
                  </p>
                </div>
                <NominationArt id={n.id} className="hidden h-44 w-44 shrink-0 sm:block lg:h-56 lg:w-56" />
              </div>
              <div className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
                {n.candidates.map((c) => (
                  <CandidateCard key={c.id} nom={n} cand={c} chosen={myVotes[n.id] === c.id} hasVote={!!myVotes[n.id]} open={open} onPick={() => { setModalError(''); setPending({ nom: n, cand: c }); }} />
                ))}
              </div>
            </Reveal>
          </section>
        ))}

        {/* Финал */}
        <section className="grain relative px-4 py-20 text-center sm:py-28" aria-live="polite">
          <Logo className="mx-auto h-16 w-auto" />
          {voted === total ? (
            <>
              <h2 className="chrome-text mt-8 font-display text-5xl font-bold uppercase sm:text-7xl">Спасибо{user ? `, ${user.name}` : ''}!</h2>
              <p className="mx-auto mt-4 max-w-md text-silver">Все {total} голосов приняты. Пока голосование открыто, любой выбор можно изменить. Итоги узнаем на церемонии.</p>
            </>
          ) : (
            <>
              <h2 className="mt-8 font-display text-4xl font-bold uppercase sm:text-6xl">Осталось {total - voted}</h2>
              <p className="mx-auto mt-4 max-w-md text-mute">Проголосовано {voted} из {total}. Вернись к номинациям и закончи выбор.</p>
              {open && <a href={`#nom-${firstOpen.id}`} className="btn-chrome mt-8 inline-block px-8 py-3.5 font-display text-lg font-semibold uppercase tracking-[.14em]">К следующей номинации</a>}
            </>
          )}
        </section>
      </main>

      <footer className="border-t border-line px-4 py-8 text-center text-xs text-mute">
        © AFD Премия · Голоса анонимны · Результаты видит только организатор
      </footer>

      {/* Подтверждение */}
      <Modal open={!!pending} onClose={() => !busy && setPending(null)} label="Подтверждение голоса">
        {pending && (
          <div className="grain p-7 sm:p-8">
            <p className="text-xs font-medium uppercase tracking-[.25em] text-violet">{pad(pending.nom.index)} · {pending.nom.title}</p>
            <h2 className="mt-3 font-display text-lg uppercase tracking-wide text-mute">{prev ? 'Изменить выбор на' : 'Ты голосуешь за'}</h2>
            <p className="chrome-text mt-1 font-display text-4xl font-bold uppercase leading-tight sm:text-5xl">{pending.cand.name}</p>
            {prev && <p className="mt-3 text-sm text-mute">Сейчас выбрано: {prev.name}</p>}
            <p role="alert" className="mt-4 min-h-5 text-sm text-[#ff9aa8]">{modalError}</p>
            <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row">
              <button type="button" onClick={() => setPending(null)} disabled={busy} className="border border-line px-6 py-3 text-sm font-semibold uppercase tracking-[.14em] text-silver transition hover:border-silver sm:flex-1">Отмена</button>
              <button type="button" onClick={confirm} disabled={busy} autoFocus className="btn-violet px-6 py-3 text-sm font-semibold uppercase tracking-[.14em] text-white disabled:opacity-60 sm:flex-[1.4]">
                {busy ? 'Сохраняем…' : 'Подтвердить'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Уведомление */}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
        {toast && (
          <div className="animate-rise pointer-events-auto flex items-center gap-3 border border-violet/60 bg-graphite px-5 py-3 text-sm shadow-2xl">
            <span className="flex h-6 w-6 items-center justify-center bg-violet text-xs font-bold text-white">✓</span>
            {toast} <span className="text-mute">· {voted}/{total}</span>
          </div>
        )}
      </div>
    </>
  );
}
