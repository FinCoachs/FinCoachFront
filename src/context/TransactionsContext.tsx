import { type ReactNode, useCallback, useEffect, useMemo } from 'react';
import type { EntryType } from '../constants/transactions';
import { type Reload, useRemoteList } from '../hooks/useRemoteList';
import { type ApiTransaction, transactionsApi } from '../services/resources';
import type { Id, Transaction } from '../types';
import { parseApiDate, toApiDate } from '../utils/date';
import { useAccounts } from './AccountContext';
import { createStrictContext } from './createStrictContext';

// L'API n'offre ni pagination ni totaux par période : les statistiques sont
// calculées ici, sur l'historique complet dans la limite ci-dessous.
export const HISTORY_LIMIT = 5000;

// Marque les opérations lues dans un SMS, donc non vérifiées. L'API n'a pas de
// champ dédié : le préfixe est stocké dans la description.
const SMS_PREFIX = 'SMS · ';

const normalizeTransaction = (tx: ApiTransaction): Transaction => {
  const description = tx.description || '';
  const viaSms = description.startsWith(SMS_PREFIX);
  const category = tx.categorie?.libelle ?? '';
  return {
    id: tx.id,
    name: (viaSms ? description.slice(SMS_PREFIX.length) : description) || category || 'Sans description',
    viaSms,
    montant: tx.montant,
    type: tx.type,
    fees: tx.frais ?? 0,
    toAccount: tx.compte_destination
      ? { id: tx.compte_destination.id, name: tx.compte_destination.libelle }
      : null,
    categorie: category,
    categorie_id: tx.categorie?.id ?? null,
    source: tx.compte?.libelle ?? '',
    compte_id: tx.compte?.id ?? null,
    date: parseApiDate(tx.date),
  };
};

const byDateDesc = (a: Transaction, b: Transaction) => b.date.getTime() - a.date.getTime();

const fetchTransactions = async () =>
  (await transactionsApi.list(HISTORY_LIMIT)).map(normalizeTransaction).sort(byDateDesc);

type NewTransaction = Pick<Transaction, 'montant' | 'date'> & {
  type: EntryType;
  description: string;
  categorie_id: Id;
  compte_id: Id;
  viaSms?: boolean;
};

type TransactionsValue = {
  transactions: Transaction[];
  loading: boolean;
  /** Liste reçue au moins une fois. */
  ready: boolean;
  error: string;
  reload: Reload;
  /** Renvoie l'opération créée. */
  addTransaction: (tx: NewTransaction, options?: { refreshBalances?: boolean }) => Promise<Transaction>;
  deleteTransaction: (id: Id) => Promise<void>;
  isHistoryTruncated: boolean;
};

const [TransactionsContextProvider, useTransactionsValue] =
  createStrictContext<TransactionsValue>('useTransactions');

export const TransactionsProvider = ({ children }: { children: ReactNode }) => {
  const { reload: reloadAccounts } = useAccounts();
  const { items, loading, ready, error, reload, mutate } = useRemoteList(
    fetchTransactions,
    'Impossible de charger vos opérations.',
  );

  useEffect(() => {
    reload();
  }, [reload]);

  /** `refreshBalances: false` évite un rechargement des comptes à chaque ligne d'un import. */
  const addTransaction = useCallback<TransactionsValue['addTransaction']>(
    async (
      { montant, date, description, type, categorie_id, compte_id, viaSms = false },
      { refreshBalances = true } = {},
    ) => {
      const response = await transactionsApi.create({
        montant,
        date: toApiDate(date),
        description: viaSms ? `${SMS_PREFIX}${description}` : description || null,
        type,
        categorie_id,
        compte_id,
      });
      const created = normalizeTransaction(response);
      mutate((prev) => [created, ...prev].sort(byDateDesc));
      if (refreshBalances) reloadAccounts({ force: true });
      return created;
    },
    [mutate, reloadAccounts],
  );

  const deleteTransaction = useCallback(
    async (id: Id) => {
      await transactionsApi.remove(id);
      mutate((prev) => prev.filter((t) => t.id !== id));
      reloadAccounts({ force: true });
    },
    [mutate, reloadAccounts],
  );

  const value = useMemo(
    () => ({
      transactions: items,
      loading,
      ready,
      error,
      reload,
      addTransaction,
      deleteTransaction,
      isHistoryTruncated: items.length >= HISTORY_LIMIT,
    }),
    [items, loading, ready, error, reload, addTransaction, deleteTransaction],
  );

  return <TransactionsContextProvider value={value}>{children}</TransactionsContextProvider>;
};

export const useTransactions = useTransactionsValue;
