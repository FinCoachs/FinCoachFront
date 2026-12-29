import { useMemo, useState } from 'react';
import { useCategories } from '../context/CategoriesContext';
import { useTransactions } from '../context/TransactionsContext';
import { budgetOverview } from '../utils/budget';
import { isInMonth, startOfMonth } from '../utils/date';

/** Catégories du mois affiché. Un mois passé se consulte sans se modifier. */
export const useBudgets = () => {
  const { categories, ...categoriesCtx } = useCategories();
  const { transactions, ...operationsCtx } = useTransactions();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [refreshing, setRefreshing] = useState(false);

  const now = new Date();
  const overview = useMemo(
    () => budgetOverview(categories, transactions, month),
    [categories, transactions, month],
  );
  // Sans les opérations, les dépenses d'un budget seraient fausses
  const ready = categoriesCtx.ready && operationsCtx.ready;
  const error = categoriesCtx.error || operationsCtx.error;

  return {
    month,
    setMonth,
    current: isInMonth(month, now.getMonth(), now.getFullYear()),
    ...overview,
    ready,
    pending: !ready && !error,
    error,
    refreshing,
    refresh: async () => {
      setRefreshing(true);
      await Promise.all([categoriesCtx.reload({ force: true }), operationsCtx.reload({ force: true })]);
      setRefreshing(false);
    },
  };
};
