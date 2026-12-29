import { useCallback, useMemo } from 'react';
import { useAccounts } from '../context/AccountContext';
import { useCategories } from '../context/CategoriesContext';
import { useTransactions } from '../context/TransactionsContext';
import { budgetToWatch, computeMonthTotals, computeMonthlyBudgets } from '../utils/budget';
import { groupByDay } from '../utils/transactions';
import type { Reload } from './useRemoteList';

const RECENT_COUNT = 5;
const WATCHED_COUNT = 3;

/** Données de l'accueil. Chaque bloc a son propre état : l'un peut échouer sans masquer les autres. */
export const useDashboard = () => {
  const accountsCtx = useAccounts();
  const categoriesCtx = useCategories();
  const operationsCtx = useTransactions();
  const { accounts } = accountsCtx;
  const { categories } = categoriesCtx;
  const { transactions } = operationsCtx;

  const reloadAccounts = accountsCtx.reload;
  const reloadCategories = categoriesCtx.reload;
  const reloadOperations = operationsCtx.reload;
  const reload = useCallback<Reload>(
    async (options) => {
      await Promise.all([reloadAccounts(options), reloadCategories(options), reloadOperations(options)]);
    },
    [reloadAccounts, reloadCategories, reloadOperations],
  );

  const totals = useMemo(() => computeMonthTotals(transactions), [transactions]);
  const budgets = useMemo(
    () => computeMonthlyBudgets(categories, transactions).sort((a, b) => b.pct - a.pct),
    [categories, transactions],
  );
  const recent = useMemo(() => groupByDay(transactions.slice(0, RECENT_COUNT)), [transactions]);

  // Sans les opérations, les dépenses d'un budget seraient fausses
  const budgetsReady = categoriesCtx.ready && operationsCtx.ready;
  const hasBudget = budgetsReady && budgets.length > 0;
  // L'échec des seules opérations s'affiche dans leur bloc, pas en haut de l'écran
  const operationsPending = !operationsCtx.ready && !operationsCtx.error;
  const operationsError = !operationsCtx.ready && accountsCtx.ready ? operationsCtx.error : '';

  return {
    reload,
    ready: accountsCtx.ready && budgetsReady,
    error: accountsCtx.error || (operationsError ? '' : operationsCtx.error) || categoriesCtx.error,

    accounts,
    accountsReady: accountsCtx.ready,
    accountsPending: !accountsCtx.ready && !accountsCtx.error,
    summaryPending: (!accountsCtx.ready && !accountsCtx.error) || operationsPending,
    hasAccount: accounts.length > 0,
    balance: accountsCtx.totalBalance,
    movements: operationsCtx.ready ? totals : null,

    budgets,
    hasBudget,
    budgetsPending: !budgetsReady && !categoriesCtx.error && !operationsCtx.error,
    watched: budgets.slice(0, WATCHED_COUNT),
    advice: hasBudget ? budgetToWatch(budgets) : null,

    recent,
    hasOperation: transactions.length > 0,
    operationsReady: operationsCtx.ready,
    operationsPending,
    operationsError,
  };
};
