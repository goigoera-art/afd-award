-- Номинация «Проект года» + новые кандидаты в «Завоз года». Идемпотентно.
insert into nominations (id, position, title, tagline)
  values ('project', 9, 'Проект года', 'Затея, о которой будут помнить')
  on conflict (id) do nothing;

insert into entities (id, name, kind, photo) values
  ('boy', 'Бой', 'event', '/photos/boy.jpg'),
  ('mak', 'МАК', 'event', '/photos/mak.jpg'),
  ('football', 'Футбол (рефери Ерасыл)', 'event', '/photos/football.jpg'),
  ('dota-5x5', 'Дота 5 на 5', 'event', '/photos/dota-5x5.jpg'),
  ('amir-naushniki', 'Амир сломал наушники', 'event', '/photos/amir-naushniki.jpg'),
  ('mashina-adilya', 'Машина Адиля', 'event', '/photos/mashina-adilya.jpg')
  on conflict (id) do nothing;

insert into candidates (id, nomination_id, entity_id, position) values
  ('project__boy', 'project', 'boy', 0),
  ('project__mak', 'project', 'mak', 1),
  ('project__football', 'project', 'football', 2),
  ('project__dota-5x5', 'project', 'dota-5x5', 3),
  ('zavoz__amir-naushniki', 'zavoz', 'amir-naushniki', 4),
  ('zavoz__mashina-adilya', 'zavoz', 'mashina-adilya', 5)
  on conflict (id) do nothing;
