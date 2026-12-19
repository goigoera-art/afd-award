-- Бой и МАК остаются только в «Проекте года»; из «Завоза года» убираем (голоса за них удаляются каскадом).
delete from candidates where id in ('zavoz__boy', 'zavoz__mak');
