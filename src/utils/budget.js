import { isExpense, sumAmounts } from '../constants/transactions';
import { isInMonth } from './date';

export const BUDGET_WARNING_PCT = 70;
export const BUDGET_DANGER_PCT  = 90;

export const hasLimit = (category) => Number(category.plafond) > 0;

/**
 * Dépenses du mois en cours pour chaque catégorie plafonnée.
 * Le rapprochement se fait par identifiant : un libellé peut être renommé ou dupliqué.
 */
export const computeMonthlyBudgets = (categories, transactions, now = new Date()) => {
  const spentById = new Map();
  transactions
    .filter((t) => isExpense(t) && isInMonth(t.date, now.getMonth(), now.getFullYear()))
    .forEach((t) => {
      spentById.set(t.categorie_id, (spentById.get(t.categorie_id) ?? 0) + t.montant);
    });

  return categories.filter(hasLimit).map((cat) => {
    const spent = spentById.get(cat.id) ?? 0;
    return { ...cat, spent, pct: Math.round((spent / cat.plafond) * 100) };
  });
};

export const computeMonthTotals = (transactions, now = new Date()) => {
  const month = transactions.filter((t) => isInMonth(t.date, now.getMonth(), now.getFullYear()));
  return {
    income:  sumAmounts(month.filter((t) => !isExpense(t))),
    expense: sumAmounts(month.filter(isExpense)),
  };
};

export const getBudgetColor = (pct, colors) => {
  if (pct >= BUDGET_DANGER_PCT)  return colors.danger;
  if (pct >= BUDGET_WARNING_PCT) return colors.warning;
  return colors.success;
};
