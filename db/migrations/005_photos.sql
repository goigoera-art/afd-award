-- Фото из админки хранятся в БД, а не на диске: на бесплатных хостингах диск стирается при каждом перезапуске.
-- data = null означает «фото удалено» (скрывает и файл из data/photos).
create table if not exists photos (
  entity_id   text primary key references entities(id) on delete cascade,
  mime        text,
  data        bytea,
  updated_at  timestamptz not null default now()
);
