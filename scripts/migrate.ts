import { getDb, seedMissing } from '../lib/db';

(async () => {
  const db = await getDb(); // применяет миграции и первичное заполнение
  await seedMissing(db); // + добавляет новые позиции из data/candidates.ts, ничего не перезаписывая
  const [n] = await db.query<{ c: number }>('select count(*)::int c from candidates');
  console.log(`Готово. Кандидатов в базе: ${n.c}`);
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
