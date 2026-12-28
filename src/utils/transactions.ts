import { signedAmount } from '../constants/transactions';
import type { TxType } from '../constants/transactions';
import type { Id, Transaction } from '../types';
import { dayLabel, filterByRange, getPeriodRanges, isInMonth, toApiDate } from './date';

export const PERIOD = { WEEK: 'Semaine', MONTH: 'Mois' } as const;

export type PeriodFilter = { mode: (typeof PERIOD)[keyof typeof PERIOD]; month: number; year: number };
export type ContentFilter = { search: string; type?: TxType | null; categoryId?: Id | null };
export type Filters = PeriodFilter & ContentFilter;
export type DaySection = { key: string; title: string; total: number; data: Transaction[] };

/** Filtre sur la période affichée : 7 derniers jours, ou mois choisi. */
export const filterByPeriod = (txs: Transaction[], { mode, month, year }: PeriodFilter, now = new Date()) => {
  if (mode === PERIOD.MONTH) return txs.filter((t) => isInMonth(t.date, month, year));
  return filterByRange(txs, getPeriodRanges(mode, now).current);
};

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const filterTransactions = (txs: Transaction[], { type, categoryId, search }: ContentFilter) => {
  const query = normalize(search.trim());
  return txs.filter(
    (t) =>
      (!type || t.type === type) &&
      (!categoryId || t.categorie_id === categoryId) &&
      (!query || normalize(t.name).includes(query)),
  );
};

/** Sections par jour pour une SectionList. `txs` est déjà trié du plus récent au plus ancien. */
export const groupByDay = (txs: Transaction[]) => {
  const sections = new Map<string, DaySection>();
  txs.forEach((t) => {
    const key = toApiDate(t.date);
    let section = sections.get(key);
    if (!section) {
      section = { key, title: dayLabel(t.date, { day: 'numeric', month: 'long' }), total: 0, data: [] };
      sections.set(key, section);
    }
    section.data.push(t);
    section.total += signedAmount(t);
  });
  return [...sections.values()];
};
