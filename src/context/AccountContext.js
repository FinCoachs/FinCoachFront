import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { useRemoteList } from '../hooks/useRemoteList';
import { accountsApi } from '../services/resources';
import { isAutoAccountNumber } from '../utils/smsImport';

const CARD_COLORS = [
  { bg: '#1A3A6E', textColor: '#FFFFFF' },
  { bg: '#FFC300', textColor: '#000000' },
  { bg: '#2E7D32', textColor: '#FFFFFF' },
  { bg: '#7B1FA2', textColor: '#FFFFFF' },
  { bg: '#C62828', textColor: '#FFFFFF' },
  { bg: '#00838F', textColor: '#FFFFFF' },
];

export const ACCOUNT_KIND = { MOMO: 'Mobile Money', CASH: 'Espèces', BANK: 'Banque' };

export const detectAccountKind = (name) => {
  if (/momo|mtn|moov|wave|flooz|celtiis/i.test(name)) return ACCOUNT_KIND.MOMO;
  if (/esp[èe]ce|cash|liquid/i.test(name))            return ACCOUNT_KIND.CASH;
  return ACCOUNT_KIND.BANK;
};

const normalizeAccount = (acc) => ({
  id:            acc.id,
  name:          acc.libelle,
  balance:       acc.solde ?? 0,
  numero:        acc.numero,
  displayNumber: isAutoAccountNumber(acc.numero) ? null : acc.numero,
  kind:          detectAccountKind(acc.libelle),
  abbr:          acc.libelle.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 3).toUpperCase(),
});

const fetchAccounts = async () => (await accountsApi.list()).map(normalizeAccount);

const AccountContext = createContext(null);

export const AccountProvider = ({ children }) => {
  const { items, loading, error, reload, mutate } =
    useRemoteList(fetchAccounts, 'Impossible de charger vos comptes.');

  useEffect(() => { reload(); }, [reload]);

  const addAccount = useCallback(async (fields) => {
    const account = normalizeAccount(await accountsApi.create(fields));
    // La réponse de création n'inclut pas toujours le solde de départ
    const created = { ...account, balance: account.balance || fields.solde_initial || 0 };
    mutate((prev) => [...prev, created]);
    return created;
  }, [mutate]);

  const deleteAccount = useCallback(async (id) => {
    await accountsApi.remove(id);
    mutate((prev) => prev.filter((a) => a.id !== id));
  }, [mutate]);

  const value = useMemo(() => {
    const accounts = items.map((a, i) => ({ ...a, ...CARD_COLORS[i % CARD_COLORS.length] }));
    return {
      accounts, loading, error, reload, addAccount, deleteAccount,
      totalBalance: accounts.reduce((sum, a) => sum + a.balance, 0),
    };
  }, [items, loading, error, reload, addAccount, deleteAccount]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
};

export const useAccounts = () => useContext(AccountContext);
