import { type ReactNode, useCallback, useEffect, useMemo } from 'react';
import { type Reload, useRemoteList } from '../hooks/useRemoteList';
import { type ApiAccount, type NewAccount, accountsApi } from '../services/resources';
import type { Account, Id } from '../types';
import { isAutoAccountNumber } from '../utils/smsImport';
import { createStrictContext } from './createStrictContext';

const CARD_COLORS = [
  { bg: '#1A3A6E', textColor: '#FFFFFF' },
  { bg: '#FFC300', textColor: '#000000' },
  { bg: '#2E7D32', textColor: '#FFFFFF' },
  { bg: '#7B1FA2', textColor: '#FFFFFF' },
  { bg: '#C62828', textColor: '#FFFFFF' },
  { bg: '#00838F', textColor: '#FFFFFF' },
];

export const ACCOUNT_KIND = { MOMO: 'Mobile Money', CASH: 'Espèces', BANK: 'Banque' };

export const detectAccountKind = (name: string) => {
  if (/momo|mtn|moov|wave|flooz|celtiis/i.test(name)) return ACCOUNT_KIND.MOMO;
  if (/esp[èe]ce|cash|liquid/i.test(name)) return ACCOUNT_KIND.CASH;
  return ACCOUNT_KIND.BANK;
};

/** Compte sans ses couleurs, qui dépendent de sa place dans la liste. */
type PlainAccount = Omit<Account, 'bg' | 'textColor'>;

const normalizeAccount = (acc: ApiAccount): PlainAccount => ({
  id: acc.id,
  name: acc.libelle,
  balance: acc.solde ?? 0,
  numero: acc.numero,
  displayNumber: isAutoAccountNumber(acc.numero) ? null : acc.numero,
  kind: detectAccountKind(acc.libelle),
  abbr: acc.libelle
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase(),
});

const fetchAccounts = async () => (await accountsApi.list()).map(normalizeAccount);

type AccountValue = {
  accounts: Account[];
  loading: boolean;
  error: string;
  reload: Reload;
  /** Renvoie l'identifiant du compte créé. */
  addAccount: (fields: NewAccount) => Promise<Id>;
  deleteAccount: (id: Id) => Promise<void>;
  totalBalance: number;
};

const [AccountContextProvider, useAccountValue] = createStrictContext<AccountValue>('useAccounts');

export const AccountProvider = ({ children }: { children: ReactNode }) => {
  const { items, loading, error, reload, mutate } = useRemoteList(
    fetchAccounts,
    'Impossible de charger vos comptes.',
  );

  useEffect(() => {
    reload();
  }, [reload]);

  const addAccount = useCallback(
    async (fields: NewAccount) => {
      const account = normalizeAccount(await accountsApi.create(fields));
      // La réponse de création n'inclut pas toujours le solde de départ
      const created = { ...account, balance: account.balance || fields.solde_initial };
      mutate((prev) => [...prev, created]);
      return created.id;
    },
    [mutate],
  );

  const deleteAccount = useCallback(
    async (id: Id) => {
      await accountsApi.remove(id);
      mutate((prev) => prev.filter((a) => a.id !== id));
    },
    [mutate],
  );

  const value = useMemo(() => {
    const accounts = items.map((a, i) => ({ ...a, ...CARD_COLORS[i % CARD_COLORS.length] }));
    return {
      accounts,
      loading,
      error,
      reload,
      addAccount,
      deleteAccount,
      totalBalance: accounts.reduce((sum, a) => sum + a.balance, 0),
    };
  }, [items, loading, error, reload, addAccount, deleteAccount]);

  return <AccountContextProvider value={value}>{children}</AccountContextProvider>;
};

export const useAccounts = useAccountValue;
