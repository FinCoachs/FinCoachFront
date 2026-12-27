import { isExpense, isIncome, sumAmounts } from '../constants/transactions';
import { filterByRange, getPeriodRanges } from './date';

const totals = (txs) => ({
  expense: sumAmounts(txs.filter(isExpense)),
  income:  sumAmounts(txs.filter(isIncome)),
});

/** Variation en %, ou null quand la période précédente est vide : le pourcentage n'aurait pas de sens. */
export const percentChange = (current, previous) =>
  previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;

/** Totaux de la période et de la précédente, et dépenses par catégorie de la plus élevée à la plus faible. */
export const buildReport = (transactions, categories, period, now = new Date()) => {
  const ranges  = getPeriodRanges(period, now);
  const current = filterByRange(transactions, ranges.current);
  const totalsNow = totals(current);

  const byId = new Map(categories.map((c) => [c.id, c]));
  const slices = new Map();
  current.filter(isExpense).forEach((t) => {
    const slice = slices.get(t.categorie_id) ?? {
      id:    t.categorie_id ?? 'aucune',
      label: byId.get(t.categorie_id)?.libelle ?? (t.categorie || 'Sans catégorie'),
      color: byId.get(t.categorie_id)?.color ?? null,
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
      .map((s) => ({ ...s, pct: Math.round((s.value / totalsNow.expense) * 100) })),
  };
};
