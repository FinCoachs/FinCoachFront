export type Period = 'Semaine' | 'Mois' | '3 mois';
type Range = { start: Date; end: Date };

const pad = (n: number) => String(n).padStart(2, '0');

/** Date locale au format attendu par l'API (toISOString décalerait le jour autour de minuit). */
export const toApiDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** L'API renvoie un jour sans fuseau : on le lit comme une date locale. */
export const parseApiDate = (value: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
};

export const isSameDay = (a: Date, b: Date) => toApiDate(a) === toApiDate(b);

export const addDays = (date: Date, n: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);

export const isInMonth = (date: Date, month: number, year: number) =>
  date.getMonth() === month && date.getFullYear() === year;

const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];
const SHORT_MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];
const WEEKDAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

const ordinal = (day: number) => (day === 1 ? '1er' : String(day));

export const startOfMonth = (date: Date, offset = 0) =>
  new Date(date.getFullYear(), date.getMonth() + offset, 1);

export const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

/** « décembre ». */
export const monthName = (date: Date) => MONTHS[date.getMonth()];

/** « décembre 2026 ». */
export const monthLabel = (date: Date) => `${monthName(date)} ${date.getFullYear()}`;

/** « déc. ». */
export const shortMonth = (date: Date) => SHORT_MONTHS[date.getMonth()];

/** « 14 déc. ». */
export const shortDay = (date: Date) => `${ordinal(date.getDate())} ${shortMonth(date)}`;

/** « 12 décembre », avec l'année si ce n'est pas celle en cours. */
export const fullDay = (date: Date, now = new Date()) => {
  const year = date.getFullYear() === now.getFullYear() ? '' : ` ${date.getFullYear()}`;
  return `${ordinal(date.getDate())} ${monthName(date)}${year}`;
};

/** « Aujourd’hui », « Hier », sinon la date en toutes lettres. */
export const recentDay = (date: Date, now = new Date()) => {
  if (isSameDay(date, now)) return 'Aujourd’hui';
  if (isSameDay(date, addDays(now, -1))) return 'Hier';
  return fullDay(date, now);
};

/** « Lundi 14 décembre ». */
export const weekdayLabel = (date: Date, now = new Date()) =>
  `${WEEKDAYS[date.getDay()]} ${fullDay(date, now)}`;

/** « 14 décembre 2026 ». */
export const dayWithYear = (date: Date) => `${ordinal(date.getDate())} ${monthLabel(date)}`;

/** « Lundi 14 décembre 2026 ». */
export const longDate = (date: Date) => `${WEEKDAYS[date.getDay()]} ${dayWithYear(date)}`;

/** « 18:40 ». */
export const timeLabel = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

/** Dernière activité d'un appareil : « Actif hier à 21:40 », « Actif le 2 décembre ». */
export const activityLabel = (value: string | null, now = new Date()) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return 'Dernière activité inconnue';
  if (isSameDay(date, now)) return `Actif aujourd’hui à ${timeLabel(date)}`;
  if (isSameDay(date, addDays(now, -1))) return `Actif hier à ${timeLabel(date)}`;
  return `Actif le ${fullDay(date, now)}`;
};

/** « Il y a 3 h » jusqu'à 24 h, puis la date. */
export const alertTime = (date: Date, now = new Date()) => {
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return 'À l’instant';
  if (minutes < 60) return `Il y a ${minutes} min`;
  if (minutes < 24 * 60) return `Il y a ${Math.floor(minutes / 60)} h`;
  return recentDay(date, now);
};

/** « Aujourd'hui », « Hier », sinon la date formatée. */
export const dayLabel = (
  date: Date,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' },
  now = new Date(),
) => {
  if (isSameDay(date, now)) return "Aujourd'hui";
  if (isSameDay(date, addDays(now, -1))) return 'Hier';
  return date.toLocaleDateString('fr-FR', options);
};

export const relativeTime = (value: string | null | undefined, now = new Date()) => {
  if (!value) return '';
  const date = new Date(value);
  const hours = (now.getTime() - date.getTime()) / 3_600_000;
  if (Number.isNaN(hours)) return '';
  if (hours < 1) return "À l'instant";
  if (hours < 24) return `Il y a ${Math.floor(hours)} h`;
  if (hours < 24 * 7) return `Il y a ${Math.floor(hours / 24)} j`;
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
};

const endOfDay = (y: number, m: number, d: number) => new Date(y, m, d, 23, 59, 59, 999);

/** Plage courante et plage précédente pour « Semaine », « Mois » ou « 3 mois ». */
export const getPeriodRanges = (period: Period, now = new Date()): { current: Range; previous: Range } => {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  if (period === 'Semaine') {
    return {
      current: { start: new Date(y, m, d - 6), end: endOfDay(y, m, d) },
      previous: { start: new Date(y, m, d - 13), end: endOfDay(y, m, d - 7) },
    };
  }
  const months = period === 'Mois' ? 1 : 3;
  const first = m - (months - 1);
  return {
    current: { start: new Date(y, first, 1), end: endOfDay(y, m, d) },
    previous: { start: new Date(y, first - months, 1), end: endOfDay(y, first, 0) },
  };
};

export const filterByRange = <T extends { date: Date }>(txs: T[], { start, end }: Range) =>
  txs.filter((t) => t.date >= start && t.date <= end);

/** Jours d'un mois en semaines commençant le lundi ; null pour les cases vides du début. */
export const monthGrid = (date: Date): (Date | null)[] => {
  const y = date.getFullYear();
  const m = date.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  return [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => new Date(y, m, i + 1))];
};
