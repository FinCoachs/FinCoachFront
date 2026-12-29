import { useMemo, useState } from 'react';
import { type EntryType, TX_TYPE } from '../constants/transactions';
import { useAccounts } from '../context/AccountContext';
import { useCategories } from '../context/CategoriesContext';
import { useTransactions } from '../context/TransactionsContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import type { Transaction } from '../types';
import { applyNumPadKey } from '../utils/amount';
import {
  type OperationDraft,
  budgetAfter,
  byUsage,
  categoriesFor,
  defaultAccountId,
  isDraftChanged,
  suggested,
} from '../utils/operationForm';

const emptyDraft = (start: Partial<OperationDraft>): OperationDraft => ({
  type: TX_TYPE.EXPENSE,
  digits: '',
  categoryId: null,
  accountId: null,
  date: new Date(),
  description: '',
  ...start,
});

/** Saisie d'une dépense ou d'un revenu : valeurs, aides en direct et enregistrement. */
export const useOperationForm = (start: Partial<OperationDraft>) => {
  const { accounts, ...accountsCtx } = useAccounts();
  const { categories, ...categoriesCtx } = useCategories();
  const { transactions, addTransaction, ...operationsCtx } = useTransactions();

  const [initial, setInitial] = useState(() => emptyDraft(start));
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [missingCategory, setMissingCategory] = useState(false);
  const [error, setError] = useState('');

  const montant = Number(draft.digits) || 0;
  const expense = draft.type === TX_TYPE.EXPENSE;

  const account =
    accounts.find((a) => a.id === draft.accountId) ??
    accounts.find((a) => a.id === defaultAccountId(accounts, transactions));
  const category = categories.find((c) => c.id === draft.categoryId);
  const choices = useMemo(
    () => byUsage(categoriesFor(categories, draft.type), transactions, draft.type),
    [categories, transactions, draft.type],
  );
  const preview = useMemo(
    () => budgetAfter({ ...draft, montant }, categories, transactions),
    [draft, montant, categories, transactions],
  );

  const patch = (next: Partial<OperationDraft>) => {
    setDraft((prev) => ({ ...prev, ...next }));
    if (next.categoryId) setMissingCategory(false);
  };

  const save = async (): Promise<Transaction | null> => {
    if (!montant || !account || saving) return null;
    if (!category) {
      setMissingCategory(true);
      return null;
    }
    setSaving(true);
    setError('');
    try {
      return await addTransaction({
        montant,
        date: draft.date,
        type: draft.type,
        description: draft.description.trim(),
        categorie_id: category.id,
        compte_id: account.id,
      });
    } catch (e) {
      logError('transactions', e);
      setError(getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'));
      return null;
    } finally {
      setSaving(false);
    }
  };

  /** Prêt pour une autre saisie, avec le même type et le même compte. */
  const restart = () => {
    const next = emptyDraft({ type: draft.type, accountId: account?.id });
    setInitial(next);
    setDraft(next);
  };

  return {
    draft,
    patch,
    montant,
    expense,
    pressKey: (key: string) => setDraft((prev) => ({ ...prev, digits: applyNumPadKey(prev.digits, key) })),
    setType: (type: EntryType) => {
      // Une catégorie de dépense n'a pas de sens pour un revenu
      const keep = category && (category.type === null || category.type === type);
      setMissingCategory(false);
      setDraft((prev) => ({ ...prev, type, categoryId: keep ? prev.categoryId : null }));
    },

    accounts,
    account,
    /** Solde du compte une fois l'opération enregistrée. */
    balance: account ? account.balance + (expense ? -montant : montant) : 0,
    choices,
    suggestions: suggested(choices, draft.categoryId),
    preview,

    pending: (!accountsCtx.ready && !accountsCtx.error) || (!categoriesCtx.ready && !categoriesCtx.error),
    loadError: accountsCtx.error || categoriesCtx.error,
    reload: () => {
      accountsCtx.reload({ force: true });
      categoriesCtx.reload({ force: true });
    },
    undo: (id: Transaction['id']) => operationsCtx.deleteTransaction(id),

    changed: isDraftChanged(initial, draft),
    saving,
    missingCategory,
    error,
    save,
    restart,
  };
};
