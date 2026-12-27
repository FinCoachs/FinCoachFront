import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { useRemoteList } from '../hooks/useRemoteList';
import { transactionsApi } from '../services/resources';
import { parseApiDate, toApiDate } from '../utils/date';
import { useAccounts } from './AccountContext';

// L'API n'offre ni pagination ni totaux par période : les statistiques sont
// calculées ici, sur l'historique complet dans la limite ci-dessous.
export const HISTORY_LIMIT = 5000;

// Marque les opérations lues dans un SMS, donc non vérifiées. L'API n'a pas de
// champ dédié : le préfixe est stocké dans la description.
const SMS_PREFIX = 'SMS · ';

const normalizeTransaction = (tx) => {
  const description = tx.description || '';
  const viaSms      = description.startsWith(SMS_PREFIX);
  const category    = tx.categorie?.libelle ?? '';
  return {
    id:           tx.id,
    name:         (viaSms ? description.slice(SMS_PREFIX.length) : description) || category || 'Sans description',
    viaSms,
    montant:      tx.montant,
    type:         tx.type,
    categorie:    category,
    categorie_id: tx.categorie?.id   ?? null,
    source:       tx.compte?.libelle ?? '',
    compte_id:    tx.compte?.id      ?? null,
    date:         parseApiDate(tx.date),
  };
};

const byDateDesc = (a, b) => b.date - a.date;

const fetchTransactions = async () =>
  (await transactionsApi.list(HISTORY_LIMIT)).map(normalizeTransaction).sort(byDateDesc);

const TransactionsContext = createContext(null);

export const TransactionsProvider = ({ children }) => {
  const { reload: reloadAccounts } = useAccounts();
  const { items, loading, error, reload, mutate } =
    useRemoteList(fetchTransactions, 'Impossible de charger vos transactions.');

  useEffect(() => { reload(); }, [reload]);

  /** `refreshBalances: false` évite un rechargement des comptes à chaque ligne d'un import. */
  const addTransaction = useCallback(async (
    { montant, date, description, type, categorie_id, compte_id, viaSms = false },
    { refreshBalances = true } = {},
  ) => {
    const created = await transactionsApi.create({
      montant,
      date: toApiDate(date),
      description: viaSms ? `${SMS_PREFIX}${description}` : description || null,
      type,
      categorie_id,
      compte_id,
    });
    mutate((prev) => [normalizeTransaction(created), ...prev].sort(byDateDesc));
    if (refreshBalances) reloadAccounts({ force: true });
  }, [mutate, reloadAccounts]);

  const deleteTransaction = useCallback(async (id) => {
    await transactionsApi.remove(id);
    mutate((prev) => prev.filter((t) => t.id !== id));
    reloadAccounts({ force: true });
  }, [mutate, reloadAccounts]);

  const value = useMemo(
    () => ({
      transactions: items, loading, error, reload, addTransaction, deleteTransaction,
      isHistoryTruncated: items.length >= HISTORY_LIMIT,
    }),
    [items, loading, error, reload, addTransaction, deleteTransaction],
  );

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>;
};

export const useTransactions = () => useContext(TransactionsContext);
