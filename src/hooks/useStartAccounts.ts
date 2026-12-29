import { useState } from 'react';
import * as Crypto from 'expo-crypto';
import { useAccounts } from '../context/AccountContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { STORAGE_KEYS, writeJson } from '../services/storage';
import { MAX_DIGITS } from '../utils/amount';
import { makeAutoAccountNumber } from '../utils/smsImport';
import {
  type Balances,
  OTHER_ACCOUNT,
  START_ACCOUNTS,
  type StartAccount,
  balanceError,
  nameError,
  partialMessage,
} from '../utils/startAccounts';
import { sameName } from '../utils/text';

/** Comptes de départ. Ceux qui existent déjà ne sont jamais créés une seconde fois. */
export const useStartAccounts = (onDone: () => void) => {
  const { allAccounts, ready, addAccount } = useAccounts();
  const [balances, setBalances] = useState<Balances>({});
  const [otherName, setOtherName] = useState('');
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const [error, setError] = useState('');

  const nameOf = ({ id, name }: StartAccount) => (id === OTHER_ACCOUNT.id ? otherName.trim() : name);
  const isCreated = (account: StartAccount) =>
    allAccounts.some((a) => !!nameOf(account) && sameName(a.name, nameOf(account)));
  const picked = START_ACCOUNTS.filter(({ id }) => id in balances);
  const waiting = picked.filter((account) => !isCreated(account));
  const hasOther = OTHER_ACCOUNT.id in balances;
  const noName = hasOther ? nameError(otherName) : undefined;

  /** Crée les comptes cochés. `zero` : la personne ne connaît pas ses soldes. */
  const create = async (zero: boolean) => {
    setChecked(true);
    const incomplete = !zero && waiting.some(({ id }) => balanceError(balances[id]));
    if (busy || noName || incomplete) return;
    setBusy(true);
    setError('');
    const missed: StartAccount[] = [];
    let reason: unknown;
    for (const account of waiting) {
      try {
        await addAccount({
          libelle: nameOf(account),
          numero: makeAutoAccountNumber(account.id, Crypto.randomUUID()),
          solde_initial: zero ? 0 : Number(balances[account.id]),
          type: account.type,
          couleur: account.tint,
        });
      } catch (e) {
        logError('onboarding', e);
        reason = e;
        missed.push(account);
      }
    }
    if (zero && missed.length < waiting.length) await writeJson(STORAGE_KEYS.BALANCES_UNKNOWN, true);
    setBusy(false);
    setFailed(missed.map(({ id }) => id));
    if (missed.length === 0) onDone();
    else if (missed.length < picked.length) setError(partialMessage(missed.map(nameOf)));
    else setError(getErrorMessage(reason, 'Le service ne répond pas. Votre saisie est conservée.'));
  };

  return {
    ready,
    tiles: START_ACCOUNTS.map((account) => ({
      ...account,
      created: isCreated(account),
      selected: account.id in balances,
      failed: failed.includes(account.id),
    })),
    toggle: (id: string) => {
      setChecked(false);
      setFailed([]);
      setBalances(({ [id]: known, ...rest }) => (known === undefined ? { ...rest, [id]: '' } : rest));
    },
    fields: waiting.map((account) => ({
      ...account,
      label: `Solde actuel, ${nameOf(account) || 'autre compte'}`,
      balance: balances[account.id],
      error: checked ? balanceError(balances[account.id]) : undefined,
    })),
    write: (id: string, text: string) =>
      setBalances((prev) => ({ ...prev, [id]: text.replace(/\D/g, '').slice(0, MAX_DIGITS) })),
    otherName,
    setOtherName,
    nameError: checked ? noName : undefined,
    /** Aucun compte, coché ou déjà créé. */
    empty: picked.length === 0 && allAccounts.length === 0,
    retry: failed.length > 0,
    busy,
    error,
    create,
  };
};
