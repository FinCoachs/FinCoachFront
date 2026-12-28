import { isExpense, isIncome, sumAmounts } from '../constants/transactions';
import type { Category, Transaction } from '../types';
import { type Period, filterByRange, getPeriodRanges } from './date';

type Slice = { id: string; label: string; color: string | null; value: number };
export type ReportSlice = Slice & { pct: number };

const totals = (txs: Transaction[]) => ({
  expense: sumAmounts(txs.filter(isExpense)),
  income:  sumAmounts(txs.filter(isIncome)),
});

/** Variation en %, ou null quand la période précédente est vide : le pourcentage n'aurait pas de sens. */
export const percentChange = (current: number, previous: number) =>
  previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;

/** Totaux de la période et de la précédente, et dépenses par catégorie de la plus élevée à la plus faible. */
export const buildReport = (
  transactions: Transaction[],
  categories: Pick<Category, 'id' | 'libelle' | 'color'>[],
  period: Period,
  now = new Date(),
) => {
  const ranges  = getPeriodRanges(period, now);
  const current = filterByRange(transactions, ranges.current);
  const totalsNow = totals(current);

  const byId = new Map(categories.map((c) => [c.id, c]));
  const slices = new Map<string | null, Slice>();
  current.filter(isExpense).forEach((t) => {
    const category = t.categorie_id === null ? undefined : byId.get(t.categorie_id);
    const slice = slices.get(t.categorie_id) ?? {
      id:    t.categorie_id ?? 'aucune',
      label: category?.libelle ?? (t.categorie || 'Sans catégorie'),
      color: category?.color ?? null,
      value: 0,
    };
    slice.value += t.montant;
    slices.set(t.categorie_id, slice);
  });

  return {
    current:  totalsNow,
    previous: totals(filterByRange(transactions, ranges.previous)),
    slices: [...slices.values()]
      .sort((a, b) => b.value - a.value)
      .map((s): ReportSlice => ({ ...s, pct: Math.round((s.value / totalsNow.expense) * 100) })),
  };
};
