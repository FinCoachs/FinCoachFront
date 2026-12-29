import { type ReactNode, useCallback, useEffect, useMemo } from 'react';
import type { EntryType, TX_TYPE } from '../constants/transactions';
import { type Reload, useRemoteList } from '../hooks/useRemoteList';
import { isRouteMissing } from '../services/api';
import { type ApiTransaction, transactionsApi } from '../services/resources';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';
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

const readVerified = () => readJson<Id[]>(STORAGE_KEYS.VERIFIED_OPERATIONS, []);

const normalizeTransaction = (tx: ApiTransaction, verifiedIds: Id[] = []): Transaction => {
  const stored = tx.description || '';
  const prefixed = stored.startsWith(SMS_PREFIX);
  const description = prefixed ? stored.slice(SMS_PREFIX.length) : stored;
  const category = tx.categorie?.libelle ?? '';
  return {
    id: tx.id,
    name: description || category || 'Sans description',
    description,
    viaSms: prefixed || tx.origine === 'sms',
    verified: tx.verifiee ?? verifiedIds.includes(tx.id),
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

const fetchTransactions = async () => {
  const [list, verifiedIds] = await Promise.all([transactionsApi.list(HISTORY_LIMIT), readVerified()]);
  return list.map((tx) => normalizeTransaction(tx, verifiedIds)).sort(byDateDesc);
};

type EntryFields = Pick<Transaction, 'montant' | 'date'> & {
  type: EntryType;
  description: string;
  categorie_id: Id;
  compte_id: Id;
  viaSms?: boolean;
};

type TransferFields = Pick<Transaction, 'montant' | 'date'> & {
  type: typeof TX_TYPE.TRANSFER;
  description: string;
  compte_id: Id;
  compte_destination_id: Id;
  frais: number;
};
/** Écart entre le solde affiché et le solde réel : `montant` est signé. */
type CorrectionFields = Pick<Transaction, 'montant' | 'date'> & {
  type: typeof TX_TYPE.CORRECTION;
  description: string;
  compte_id: Id;
};
type OperationFields = EntryFields | TransferFields | CorrectionFields;

const toPayload = ({ viaSms, ...fields }: OperationFields & { viaSms?: boolean }) => ({
  ...fields,
  date: toApiDate(fields.date),
  description: viaSms ? `${SMS_PREFIX}${fields.description}` : fields.description || null,
});

type TransactionsValue = {
  transactions: Transaction[];
  loading: boolean;
  /** Liste reçue au moins une fois. */
  ready: boolean;
  error: string;
  reload: Reload;
  /** Renvoie l'opération créée. */
  addTransaction: (tx: OperationFields, options?: { refreshBalances?: boolean }) => Promise<Transaction>;
  /** Remplace les valeurs d'une opération ; une origine SMS est conservée. */
  updateTransaction: (id: Id, fields: OperationFields) => Promise<Transaction>;
  deleteTransaction: (id: Id) => Promise<void>;
  /** Confirme une opération lue dans un SMS. */
  verifyTransaction: (id: Id) => Promise<void>;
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
    async (fields, { refreshBalances = true } = {}) => {
      const created = normalizeTransaction(await transactionsApi.create(toPayload(fields)));
      mutate((prev) => [created, ...prev].sort(byDateDesc));
      if (refreshBalances) reloadAccounts({ force: true });
      return created;
    },
    [mutate, reloadAccounts],
  );

  const updateTransaction = useCallback<TransactionsValue['updateTransaction']>(
    async (id, fields) => {
      const response = await transactionsApi.update(id, toPayload(fields));
      const updated = normalizeTransaction(response, await readVerified());
      mutate((prev) => prev.map((t) => (t.id === id ? updated : t)).sort(byDateDesc));
      reloadAccounts({ force: true });
      return updated;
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

  const verifyTransaction = useCallback(
    async (id: Id) => {
      try {
        await transactionsApi.verify(id);
      } catch (e) {
        // Le serveur ne garde pas encore cette marque : elle reste sur l'appareil
        if (!isRouteMissing(e)) throw e;
        await writeJson(STORAGE_KEYS.VERIFIED_OPERATIONS, [...(await readVerified()), id]);
      }
      mutate((prev) => prev.map((t) => (t.id === id ? { ...t, verified: true } : t)));
    },
    [mutate],
  );

  const value = useMemo(
    () => ({
      transactions: items,
      loading,
      ready,
      error,
      reload,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      verifyTransaction,
      isHistoryTruncated: items.length >= HISTORY_LIMIT,
    }),
    [
      items,
      loading,
      ready,
      error,
      reload,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      verifyTransaction,
    ],
  );

  return <TransactionsContextProvider value={value}>{children}</TransactionsContextProvider>;
};

export const useTransactions = useTransactionsValue;
