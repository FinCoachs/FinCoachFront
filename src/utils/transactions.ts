import { signedAmount } from '../constants/transactions';
import type { TxType } from '../constants/transactions';
import type { Transaction } from '../types';
import { recentDay, toApiDate } from './date';
import { normalize } from './text';

export type DaySection = { key: string; title: string; total: number; data: Transaction[] };

export const filterByType = (txs: Transaction[], type: TxType | null) =>
  type ? txs.filter((t) => t.type === type) : txs;

/** Recherche sans accents ni majuscules, dans le nom, la catégorie et les comptes. */
export const searchOperations = (txs: Transaction[], search: string) => {
  const query = normalize(search.trim());
  if (!query) return txs;
  return txs.filter((t) =>
    normalize([t.name, t.categorie, t.source, t.toAccount?.name ?? ''].join(' ')).includes(query),
  );
};

/** Opérations par jour, avec le total du jour hors transferts et corrections. `txs` est déjà trié du plus récent au plus ancien. */
export const groupByDay = (txs: Transaction[]) => {
  const sections = new Map<string, DaySection>();
  txs.forEach((t) => {
    const key = toApiDate(t.date);
    let section = sections.get(key);
    if (!section) {
      section = { key, title: recentDay(t.date), total: 0, data: [] };
      sections.set(key, section);
    }
    section.data.push(t);
    section.total += signedAmount(t);
  });
  return [...sections.values()];
};
