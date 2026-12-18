-- Схема AFD Премия. Идемпотентна.
create table if not exists nominations (
  id        text primary key,
  position  integer not null,
  title     text not null,
  tagline   text not null default ''
);

-- Человек / пара / событие / мем. Одна сущность = одно фото во всех номинациях.
create table if not exists entities (
  id     text primary key check (id ~ '^[a-z0-9-]{1,60}$'),
  name   text not null check (char_length(name) between 1 and 80),
  kind   text not null check (kind in ('person','pair','event','meme')),
  photo  text not null
);

create table if not exists candidates (
  id             text primary key,
  nomination_id  text not null references nominations(id) on delete cascade,
  entity_id      text not null references entities(id) on delete restrict,
  position       integer not null default 0,
  unique (id, nomination_id),
  unique (nomination_id, entity_id)
);

-- Голосующий = серверная сессия. В cookie лежит случайный токен, в БД — только его sha256.
create table if not exists voters (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  token_hash  text not null unique,
  ip_hash     text not null,
  created_at  timestamptz not null default now()
);
create index if not exists voters_ip_idx on voters (ip_hash, created_at);

-- Уникальность голоса гарантирует БД: один голос на номинацию от одной сессии.
-- Составной FK не даёт записать кандидата из чужой номинации.
create table if not exists votes (
  voter_id       uuid not null references voters(id) on delete cascade,
  nomination_id  text not null,
  candidate_id   text not null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  primary key (voter_id, nomination_id),
  foreign key (candidate_id, nomination_id)
    references candidates (id, nomination_id) on delete cascade
);
create index if not exists votes_candidate_idx on votes (candidate_id);

create table if not exists settings (
  key    text primary key,
  value  text not null
);
insert into settings (key, value) values ('voting_open', 'true') on conflict do nothing;
