import { useState } from 'react';
import { TX_TYPE } from '../constants/transactions';
import { useAccounts } from '../context/AccountContext';
import { useTransactions } from '../context/TransactionsContext';
import { getErrorMessage, hasFieldError, isRouteMissing } from '../services/api';
import { logError } from '../services/logger';
import type { Id, Transaction } from '../types';
import { applyNumPadKey } from '../utils/amount';
import {
  type TransferDraft,
  defaultSides,
  isTransferChanged,
  transferBalances,
  transferDraftOf,
} from '../utils/transferForm';

type Start = { fromId?: Id | null; toId?: Id | null; montant?: number };
/** Champ qui reçoit les touches du pavé. */
export type TransferAmount = 'digits' | 'feesDigits';

/** Saisie d'un transfert. Avec `edited`, modifie ce transfert au lieu d'en créer un. */
export const useTransferForm = (start: Start, edited?: Transaction) => {
  const { accounts, allAccounts, ready, error: loadError, reload } = useAccounts();
  const { transactions, addTransaction, updateTransaction } = useTransactions();

  const [initial] = useState<TransferDraft>(() =>
    edited
      ? transferDraftOf(edited)
      : {
          fromId: start.fromId ?? null,
          toId: start.toId ?? null,
          digits: start.montant ? String(start.montant) : '',
          feesDigits: '',
          date: new Date(),
          note: '',
        },
  );
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const montant = Number(draft.digits) || 0;
  const fees = Number(draft.feesDigits) || 0;

  // Tant que rien n'est choisi, on propose les comptes habituels, sauf pour un compte supprimé
  const proposed = edited ? null : defaultSides(accounts, transactions, draft.fromId);
  const find = (id?: Id | null) => allAccounts.find((a) => a.id === id);
  const from = find(draft.fromId) ?? find(proposed?.fromId);
  const to = find(draft.toId) ?? find(proposed?.toId);
  const { same, short, ...balances } = transferBalances({ from, to, montant, fees }, edited);

  const changed = isTransferChanged(initial, draft);

  const save = async (): Promise<Transaction | null> => {
    if (!montant || !from || !to || same || saving) return null;
    setSaving(true);
    setError('');
    try {
      const fields = {
        type: TX_TYPE.TRANSFER,
        montant,
        frais: fees,
        date: draft.date,
        description: draft.note.trim(),
        compte_id: from.id,
        compte_destination_id: to.id,
      };
      return edited ? await updateTransaction(edited.id, fields) : await addTransaction(fields);
    } catch (e) {
      logError('transactions', e);
      // Le serveur actuel n'accepte que les dépenses et les revenus
      setError(
        hasFieldError(e, 'type') || isRouteMissing(e)
          ? 'Les transferts ne sont pas encore disponibles sur le serveur. Rien n’a été enregistré.'
          : getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'),
      );
      return null;
    } finally {
      setSaving(false);
    }
  };

  return {
    draft,
    patch: (next: Partial<TransferDraft>) => setDraft((prev) => ({ ...prev, ...next })),
    pressKey: (field: TransferAmount, key: string) =>
      setDraft((prev) => ({ ...prev, [field]: applyNumPadKey(prev[field], key) })),
    swap: () => setDraft((prev) => ({ ...prev, fromId: to?.id ?? null, toId: from?.id ?? null })),
    montant,
    fees,
    accounts,
    from,
    to,
    balances,
    same,
    short,
    pending: !ready && !loadError,
    loadError,
    reload: () => reload({ force: true }),
    changed,
    blocked: !montant || !from || !to || same || (!!edited && !changed),
    saving,
    error,
    save,
  };
};
