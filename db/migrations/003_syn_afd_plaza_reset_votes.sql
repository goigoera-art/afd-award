-- Добавляем «сын афд плаза» в «Завоз года» и ОДИН РАЗ сбрасываем голоса в изменённых
-- номинациях («Завоз года», «Проект года»), чтобы все переголосовали. Миграция выполняется один раз.
insert into entities (id, name, kind, photo)
  values ('syn-afd-plaza', 'сын афд плаза', 'event', '/photos/syn-afd-plaza.jpg')
  on conflict (id) do nothing;

insert into candidates (id, nomination_id, entity_id, position)
  values ('zavoz__syn-afd-plaza', 'zavoz', 'syn-afd-plaza', 6)
  on conflict (id) do nothing;

delete from votes where nomination_id in ('zavoz', 'project');
