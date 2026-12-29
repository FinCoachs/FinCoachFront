import { type ReactNode, useCallback, useEffect, useMemo } from 'react';
import { accountTint } from '../constants/operators';
import { TINTS } from '../constants/theme';
import { type Reload, useRemoteList } from '../hooks/useRemoteList';
import { type ApiAccount, type NewAccount, accountsApi } from '../services/resources';
import type { Account, Id } from '../types';
import { isAutoAccountNumber } from '../utils/smsImport';
import { createStrictContext } from './createStrictContext';

export const ACCOUNT_KIND = { MOMO: 'Mobile Money', CASH: 'Espèces', BANK: 'Banque' };

export const detectAccountKind = (name: string) => {
  if (/momo|mtn|moov|wave|flooz|celtiis/i.test(name)) return ACCOUNT_KIND.MOMO;
  if (/esp[èe]ce|cash|liquid/i.test(name)) return ACCOUNT_KIND.CASH;
  return ACCOUNT_KIND.BANK;
};

const normalizeAccount = (acc: ApiAccount): Account => {
  const tint = accountTint(acc.libelle);
  return {
    id: acc.id,
    name: acc.libelle,
    balance: acc.solde ?? 0,
    numero: acc.numero,
    displayNumber: isAutoAccountNumber(acc.numero) ? null : acc.numero,
    kind: detectAccountKind(acc.libelle),
    tint,
    bg: TINTS[tint].dark,
  };
};

const fetchAccounts = async () => (await accountsApi.list()).map(normalizeAccount);

type AccountValue = {
  accounts: Account[];
  loading: boolean;
  /** Liste reçue au moins une fois. */
  ready: boolean;
  error: string;
  reload: Reload;
  /** Renvoie l'identifiant du compte créé. */
  addAccount: (fields: NewAccount) => Promise<Id>;
  deleteAccount: (id: Id) => Promise<void>;
  totalBalance: number;
};

const [AccountContextProvider, useAccountValue] = createStrictContext<AccountValue>('useAccounts');

export const AccountProvider = ({ children }: { children: ReactNode }) => {
  const { items, loading, ready, error, reload, mutate } = useRemoteList(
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

  const value = useMemo(
    () => ({
      accounts: items,
      loading,
      ready,
      error,
      reload,
      addAccount,
      deleteAccount,
      totalBalance: items.reduce((sum, a) => sum + a.balance, 0),
    }),
    [items, loading, ready, error, reload, addAccount, deleteAccount],
  );

  return <AccountContextProvider value={value}>{children}</AccountContextProvider>;
};

export const useAccounts = useAccountValue;
