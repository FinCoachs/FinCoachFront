import { type ReactNode, useCallback, useEffect, useMemo } from 'react';
import { KIND_OF_TYPE, detectAccountKind } from '../constants/accounts';
import { accountTint } from '../constants/operators';
import { TINTS } from '../constants/theme';
import { type Reload, useRemoteList } from '../hooks/useRemoteList';
import { isRouteMissing } from '../services/api';
import { type ApiAccount, type NewAccount, accountsApi } from '../services/resources';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';
import type { Account, Id } from '../types';
import { type AccountExtras, type SavedAccounts, sortByOrder, sumBalances } from '../utils/accounts';
import { isTint } from '../utils/categoryStyle';
import { isAutoAccountNumber } from '../utils/smsImport';
import { createStrictContext } from './createStrictContext';

const NOTHING_SAVED: SavedAccounts = { order: [], extras: {} };
const readSaved = () => readJson<SavedAccounts>(STORAGE_KEYS.ACCOUNT_EXTRAS, NOTHING_SAVED);

const saveExtras = async (id: Id, extras: AccountExtras) => {
  const { order, extras: all } = await readSaved();
  await writeJson(STORAGE_KEYS.ACCOUNT_EXTRAS, {
    order,
    extras: { ...all, [id]: { ...all[id], ...extras } },
  });
};

// Le backend ne stocke pas encore le type, la couleur, l'ordre et l'archivage : ils
// sont gardés sur l'appareil. Ses champs passent en premier dès qu'il les renvoie.
const normalizeAccount = (acc: ApiAccount, saved: AccountExtras = {}): Account => {
  const tint = isTint(acc.couleur) ? acc.couleur : (saved.tint ?? accountTint(acc.libelle));
  return {
    id: acc.id,
    name: acc.libelle,
    balance: acc.solde ?? 0,
    numero: acc.numero,
    displayNumber: isAutoAccountNumber(acc.numero) ? null : acc.numero,
    kind: acc.type ? KIND_OF_TYPE[acc.type] : (saved.kind ?? detectAccountKind(acc.libelle)),
    tint,
    archived: acc.archive ?? saved.archived ?? false,
    bg: TINTS[tint].dark,
  };
};

const fetchAccounts = async () => {
  const [list, saved] = await Promise.all([accountsApi.list(), readSaved()]);
  const accounts = list.map((acc) => normalizeAccount(acc, saved.extras[acc.id]));
  const ranked = list.filter((acc) => typeof acc.ordre === 'number');
  const remoteOrder = ranked.sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0)).map((acc) => acc.id);
  return sortByOrder(accounts, remoteOrder.length > 0 ? remoteOrder : saved.order);
};

type AccountFields = Required<Omit<NewAccount, 'solde_initial'>>;

type AccountValue = {
  /** Comptes en service, dans l'ordre choisi. */
  accounts: Account[];
  archived: Account[];
  /** Comptes en service et archivés : pour retrouver celui d'une opération. */
  allAccounts: Account[];
  loading: boolean;
  /** Liste reçue au moins une fois. */
  ready: boolean;
  error: string;
  reload: Reload;
  /** Renvoie l'identifiant du compte créé. */
  addAccount: (fields: NewAccount) => Promise<Id>;
  updateAccount: (id: Id, fields: AccountFields) => Promise<void>;
  deleteAccount: (id: Id) => Promise<void>;
  reorderAccounts: (order: Id[]) => Promise<void>;
  /** Sort un compte du total sans perdre son historique, ou l'y remet. */
  archiveAccount: (id: Id, archived: boolean) => Promise<void>;
  /** Sans les comptes archivés. */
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
      const { type, couleur } = fields;
      const extras = { kind: type && KIND_OF_TYPE[type], tint: couleur };
      const response = await accountsApi.create(fields);
      if (type || couleur) await saveExtras(response.id, extras);
      const account = normalizeAccount(response, extras);
      // La réponse de création n'inclut pas toujours le solde de départ
      const created = { ...account, balance: account.balance || fields.solde_initial };
      mutate((prev) => [...prev, created]);
      return created.id;
    },
    [mutate],
  );

  const updateAccount = useCallback(
    async (id: Id, fields: AccountFields) => {
      const before = items.find((a) => a.id === id);
      const renamed = before?.name !== fields.libelle || before.numero !== fields.numero;
      try {
        await accountsApi.update(id, fields);
      } catch (e) {
        // Le type et la couleur peuvent rester sur l'appareil, pas le nom ni le numéro
        if (renamed || !isRouteMissing(e)) throw e;
      }
      const extras = { kind: KIND_OF_TYPE[fields.type], tint: fields.couleur };
      await saveExtras(id, extras);
      mutate((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...normalizeAccount({ ...fields, id, solde: a.balance }, extras), archived: a.archived }
            : a,
        ),
      );
    },
    [items, mutate],
  );

  const deleteAccount = useCallback(
    async (id: Id) => {
      await accountsApi.remove(id);
      mutate((prev) => prev.filter((a) => a.id !== id));
    },
    [mutate],
  );

  const reorderAccounts = useCallback(
    async (order: Id[]) => {
      try {
        await accountsApi.reorder(order);
      } catch (e) {
        if (!isRouteMissing(e)) throw e;
        await writeJson(STORAGE_KEYS.ACCOUNT_EXTRAS, { ...(await readSaved()), order });
      }
      mutate((prev) => sortByOrder(prev, order));
    },
    [mutate],
  );

  const archiveAccount = useCallback(
    async (id: Id, archived: boolean) => {
      try {
        await accountsApi.update(id, { archive: archived });
      } catch (e) {
        if (!isRouteMissing(e)) throw e;
        await saveExtras(id, { archived });
      }
      mutate((prev) => prev.map((a) => (a.id === id ? { ...a, archived } : a)));
    },
    [mutate],
  );

  const value = useMemo(() => {
    const accounts = items.filter((a) => !a.archived);
    return {
      accounts,
      archived: items.filter((a) => a.archived),
      allAccounts: items,
      loading,
      ready,
      error,
      reload,
      addAccount,
      updateAccount,
      deleteAccount,
      reorderAccounts,
      archiveAccount,
      totalBalance: sumBalances(accounts),
    };
  }, [
    items,
    loading,
    ready,
    error,
    reload,
    addAccount,
    updateAccount,
    deleteAccount,
    reorderAccounts,
    archiveAccount,
  ]);

  return <AccountContextProvider value={value}>{children}</AccountContextProvider>;
};

export const useAccounts = useAccountValue;
