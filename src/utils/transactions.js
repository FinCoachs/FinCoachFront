import { signedAmount } from '../constants/transactions';
import { dayLabel, filterByRange, getPeriodRanges, isInMonth, toApiDate } from './date';

export const PERIOD = { WEEK: 'Semaine', MONTH: 'Mois' };

/** Filtre sur la période affichée : 7 derniers jours, ou mois choisi. */
export const filterByPeriod = (txs, { mode, month, year }, now = new Date()) => {
  if (mode === PERIOD.MONTH) return txs.filter((t) => isInMonth(t.date, month, year));
  return filterByRange(txs, getPeriodRanges(mode, now).current);
};

const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const filterTransactions = (txs, { type, categoryId, search }) => {
  const query = normalize(search.trim());
  return txs.filter((t) =>
    (!type || t.type === type) &&
    (!categoryId || t.categorie_id === categoryId) &&
    (!query || normalize(t.name).includes(query)));
};

/** Sections par jour pour une SectionList. `txs` est déjà trié du plus récent au plus ancien. */
export const groupByDay = (txs) => {
  const sections = new Map();
  txs.forEach((t) => {
    const key = toApiDate(t.date);
    if (!sections.has(key)) {
      sections.set(key, { key, title: dayLabel(t.date, { day: 'numeric', month: 'long' }), total: 0, data: [] });
    }
    const section = sections.get(key);
    section.data.push(t);
    section.total += signedAmount(t);
  });
  return [...sections.values()];
};
