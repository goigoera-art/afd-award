export const NAME_MIN = 2;
export const NAME_MAX = 24;

export type NameResult = { ok: true; name: string } | { ok: false; error: string };

export function normalizeName(raw: unknown): NameResult {
  if (typeof raw !== 'string') return { ok: false, error: 'Введите имя или никнейм' };
  const s = raw.normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (s.length < NAME_MIN) return { ok: false, error: `Минимум ${NAME_MIN} символа` };
  if (s.length > NAME_MAX) return { ok: false, error: `Не длиннее ${NAME_MAX} символов` };
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._'\-]*$/u.test(s)) {
    return { ok: false, error: 'Только буквы, цифры, пробел и символы . _ - \'' };
  }
  if (!/\p{L}/u.test(s)) return { ok: false, error: 'Имя должно содержать хотя бы одну букву' };
  if (/https?|www\.|\.(com|ru|kz|net|org|me|gg)\b/i.test(s)) return { ok: false, error: 'Без ссылок, пожалуйста' };
  return { ok: true, name: s };
}
