import { useDeferredValue, useMemo, useState } from 'react';
import type { TxType } from '../constants/transactions';
import { useTransactions } from '../context/TransactionsContext';
import { computeMonthTotals, inMonthOf } from '../utils/budget';
import { startOfMonth } from '../utils/date';
import { filterByType, groupByDay, searchOperations } from '../utils/transactions';

/** Liste des opérations : un mois à la fois, ou une recherche dans tout l'historique. */
export const useOperations = () => {
  const { transactions, ready, error, reload, isHistoryTruncated } = useTransactions();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [type, setType] = useState<TxType | null>(null);
  /** Null quand la recherche est fermée. */
  const [search, setSearch] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // La saisie reste fluide pendant que la liste se met à jour
  const query = useDeferredValue(search);
  const searching = search !== null;

  const inPeriod = useMemo(() => inMonthOf(transactions, month), [transactions, month]);
  const sections = useMemo(() => {
    const found = query === null ? inPeriod : searchOperations(transactions, query);
    return groupByDay(filterByType(found, type));
  }, [transactions, inPeriod, query, type]);

  return {
    month,
    setMonth,
    type,
    setType,
    search,
    setSearch,
    searching,
    /** Un filtre peut expliquer une liste vide. */
    filtered: searching || type !== null,
    clear: () => {
      setSearch(null);
      setType(null);
    },
    totals: useMemo(() => computeMonthTotals(transactions, month), [transactions, month]),
    sections,
    ready,
    pending: !ready && !error,
    error,
    truncated: isHistoryTruncated,
    refreshing,
    refresh: async () => {
      setRefreshing(true);
      await reload({ force: true });
      setRefreshing(false);
    },
  };
};
