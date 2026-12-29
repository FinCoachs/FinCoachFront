import { type ReactNode, useEffect, useRef } from 'react';
import type { Id } from '../types';
import { computeMonthlyBudgets } from '../utils/budget';
import { AccountProvider } from './AccountContext';
import { CategoriesProvider, useCategories } from './CategoriesContext';
import { ConsentProvider } from './ConsentContext';
import { NotificationProvider, useNotifications } from './NotificationContext';
import { TransactionsProvider, useTransactions } from './TransactionsContext';

const ALERT_THRESHOLDS = [80, 100];

/** Recharge les alertes quand un budget franchit un seuil (le serveur vient d'en créer une). */
const BudgetWatcher = () => {
  const { transactions } = useTransactions();
  const { categories } = useCategories();
  const { loadAlerts } = useNotifications();
  const previous = useRef(new Map<Id, number>());

  useEffect(() => {
    let crossed = false;
    computeMonthlyBudgets(categories, transactions).forEach(({ id, pct }) => {
      const before = previous.current.get(id);
      if (before !== undefined && ALERT_THRESHOLDS.some((t) => before < t && pct >= t)) crossed = true;
      previous.current.set(id, pct);
    });
    if (crossed) loadAlerts();
  }, [transactions, categories, loadAlerts]);

  return null;
};

/**
 * Données de l'utilisateur connecté. À monter après la connexion, avec
 * l'identifiant de l'utilisateur en `key` : changer de compte repart de zéro.
 */
export const SessionProviders = ({ children }: { children: ReactNode }) => (
  <ConsentProvider>
    <AccountProvider>
      <TransactionsProvider>
        <CategoriesProvider>
          <NotificationProvider>
            <BudgetWatcher />
            {children}
          </NotificationProvider>
        </CategoriesProvider>
      </TransactionsProvider>
    </AccountProvider>
  </ConsentProvider>
);
