/**
 * ЦЕНТРАЛЬНЫЙ СПИСОК НОМИНАЦИЙ И КАНДИДАТОВ
 * ------------------------------------------------------------
 * Источник правды для начального заполнения базы (npm run db:migrate).
 *
 * Сущность (entity) — это человек, пара, событие или мем. У каждой сущности
 * ОДНА фотография, поэтому один и тот же человек во всех номинациях показывает
 * одно и то же фото.
 *
 * Как заменить фото:
 *   1) положите файл в папку data/photos/ под именем <id>.jpg (или .png / .webp),
 *      например data/photos/asad.jpg — сайт подхватит его сразу; ИЛИ
 *   2) загрузите фото в админ-панели (/admin → «Кандидаты»).
 *
 * После первого запуска список живёт в базе данных и редактируется в админке.
 * Повторный запуск db:migrate только ДОБАВЛЯЕТ недостающие записи и ничего
 * не перезаписывает.
 */

export type EntityKind = 'person' | 'pair' | 'event' | 'meme';

export interface SeedEntity {
  id: string; // уникальный, латиница/цифры/дефис — он же имя файла фото
  name: string; // отображаемое имя (написание строго по ТЗ)
  kind: EntityKind;
  photo: string; // путь для справки; сервер ищет файл /photos/<id>.(jpg|png|webp)
}

export interface SeedNomination {
  id: string;
  title: string;
  tagline: string;
  candidates: string[]; // id сущностей, порядок сохраняется
}

const e = (id: string, name: string, kind: EntityKind = 'person'): SeedEntity => ({
  id,
  name,
  kind,
  photo: `/photos/${id}.jpg`,
});

export const SEED_ENTITIES: SeedEntity[] = [
  // люди
  e('erasyl', 'Ерасыл'),
  e('asad', 'Асад'),
  e('amir', 'Амир'),
  e('arsen', 'Арсен'),
  e('issay', 'Иссай'),
  e('ernur', 'Ернур'),
  e('altair', 'Альтаир'),
  e('nurmu', 'Нурму'),
  e('kirill', 'Кирилл'),
  e('sanzhar', 'Санжар'),
  e('david', 'Давид'),
  e('alikhan', 'Алихан'),
  e('askar', 'Аскар'),
  e('anuar', 'Ануар'),
  e('sanzhik', 'Санжик(ориг)'),
  e('io', 'Ио'),
  e('aslan', 'Аслан'),
  e('vitya', 'Витя'),
  // события
  e('boy', 'Бой', 'event'),
  e('mak', 'МАК', 'event'),
  e('pominki-altaira', 'поминки альтаира', 'event'),
  e('obshenie-amiry-eliny-io', 'Общение Амиры Элины и Ио', 'event'),
  e('amir-naushniki', 'Амир сломал наушники', 'event'),
  e('mashina-adilya', 'Машина Адиля', 'event'),
  e('syn-afd-plaza', 'сын афд плаза', 'event'),
  e('football', 'Футбол (рефери Ерасыл)', 'event'),
  e('dota-5x5', 'Дота 5 на 5', 'event'),
  // пары
  e('issay-alua', 'Иссай и Алуа', 'pair'),
  e('amir-kunai', 'Амир и Кунай', 'pair'),
  e('adil-kalima', 'Адиль и Калима', 'pair'),
  e('ermu-amira', 'Ерму и Амира', 'pair'),
  // мемы
  e('meme-pominki', 'Поминки', 'meme'),
  e('meme-shluza', 'Шлюха', 'meme'),
  e('meme-glavnoe', 'Главное что бы тебе нравилось', 'meme'),
  e('meme-shutka-issaya', 'шутка иссая', 'meme'),
];

export const SEED_NOMINATIONS: SeedNomination[] = [
  {
    id: 'king',
    title: 'АФД Кинг',
    tagline: 'Тот, кто носит корону сообщества',
    candidates: ['erasyl', 'asad', 'amir', 'arsen', 'issay', 'ernur'],
  },
  {
    id: 'zavoz',
    title: 'Завоз года',
    tagline: 'Момент, который взорвал чат',
    candidates: ['boy', 'mak', 'pominki-altaira', 'obshenie-amiry-eliny-io', 'amir-naushniki', 'mashina-adilya', 'syn-afd-plaza'],
  },
  {
    id: 'pair',
    title: 'Пара года',
    tagline: 'Двое, о которых говорят все',
    candidates: ['issay-alua', 'amir-kunai', 'adil-kalima', 'ermu-amira'],
  },
  {
    id: 'mememan',
    title: 'Человек мем года',
    tagline: 'Лицо, которое стало шаблоном',
    candidates: ['ernur', 'altair', 'arsen', 'nurmu', 'kirill'],
  },
  {
    id: 'activist',
    title: 'Активист года',
    tagline: 'Голос, без которого тихо',
    candidates: ['asad', 'sanzhar', 'david'],
  },
  {
    id: 'meme',
    title: 'Мем года',
    tagline: 'Фраза, которую цитируют все',
    candidates: ['meme-pominki', 'meme-shluza', 'meme-glavnoe', 'meme-shutka-issaya'],
  },
  {
    id: 'afk',
    title: 'Афкшник года',
    tagline: 'Присутствует. Но не здесь',
    candidates: ['alikhan', 'askar', 'anuar', 'sanzhik'],
  },
  {
    id: 'discord',
    title: 'Дискорд юзер года',
    tagline: 'Всегда в голосовом',
    candidates: ['io', 'aslan', 'erasyl', 'asad', 'vitya'],
  },
  {
    id: 'dota',
    title: 'Дота 2 плеер года',
    tagline: 'Лучший на линии и в драфте',
    candidates: ['asad', 'erasyl', 'ernur', 'anuar'],
  },
  {
    id: 'project',
    title: 'Проект года',
    tagline: 'Затея, о которой будут помнить',
    candidates: ['boy', 'mak', 'football', 'dota-5x5'],
  },
];

/** Плоский список кандидатов с уникальными ID: <номинация>__<сущность> */
export const SEED_CANDIDATES = SEED_NOMINATIONS.flatMap((n) =>
  n.candidates.map((entityId, i) => ({
    id: `${n.id}__${entityId}`,
    nominationId: n.id,
    entityId,
    position: i,
  })),
);
