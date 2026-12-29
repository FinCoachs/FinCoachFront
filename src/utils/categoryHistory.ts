import { FEES_CATEGORY } from '../constants/categories';
import { TX_TYPE, expenseOf, incomeOf, isTransfer } from '../constants/transactions';
import type { Category, Transaction } from '../types';
import { inMonthOf } from './budget';
import { startOfMonth } from './date';
import { sameName } from './text';

export const isIncomeCategory = (category: Pick<Category, 'type'>) => category.type === TX_TYPE.INCOME;

/** Opérations d'une catégorie. Celle des frais compte aussi les transferts qui en ont. */
export const operationsIn = (category: Pick<Category, 'id' | 'libelle'>, transactions: Transaction[]) => {
  const fees = sameName(category.libelle, FEES_CATEGORY);
  return transactions.filter(
    (t) => t.categorie_id === category.id || (fees && isTransfer(t) && expenseOf(t) > 0),
  );
};

const sumFor = (category: Pick<Category, 'type'>, operations: Transaction[]) =>
  operations.reduce((sum, t) => sum + (isIncomeCategory(category) ? incomeOf(t) : expenseOf(t)), 0);

/** Total des `count` derniers mois, du plus ancien au mois de `now`. */
export const monthlyTotals = (
  category: Pick<Category, 'type'>,
  operations: Transaction[],
  count: number,
  now = new Date(),
) =>
  Array.from({ length: count }, (_, i) => {
    const month = startOfMonth(now, i + 1 - count);
    return { month, total: sumFor(category, inMonthOf(operations, month)) };
  });
