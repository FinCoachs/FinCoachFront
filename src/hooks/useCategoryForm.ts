import { useMemo, useState } from 'react';
import { type EntryType, TX_TYPE } from '../constants/transactions';
import { useAccounts } from '../context/AccountContext';
import { useCategories } from '../context/CategoriesContext';
import { useTransactions } from '../context/TransactionsContext';
import { getErrorMessage, isRouteMissing } from '../services/api';
import { logError } from '../services/logger';
import type { Category, CategoryFields, Id } from '../types';
import {
  type CategoryDraft,
  averageSpending,
  categoryDraftOf,
  categoryErrors,
  categoryFieldsOf,
  countOperations,
  isCategoryChanged,
  moveTargets,
  newCategory,
} from '../utils/categoryForm';

const FAILURE = 'Le service ne répond pas. Réessayez dans un instant.';

type Options = {
  /** Catégorie à modifier ou à supprimer. Sans elle, le formulaire en crée une. */
  edited?: Category;
  type?: EntryType;
  /** Noms déjà pris en plus de ceux du serveur. */
  names?: string[];
};

export const useCategoryForm = ({ edited, type = TX_TYPE.EXPENSE, names = [] }: Options) => {
  const { categories, addCategory, updateCategory, moveOperations, deleteCategory } = useCategories();
  const { transactions, isHistoryTruncated, reload: reloadOperations } = useTransactions();
  const { reload: reloadAccounts } = useAccounts();
  const [initial] = useState(() => (edited ? categoryDraftOf(edited) : newCategory(type)));
  const [draft, setDraft] = useState(initial);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const errors = categoryErrors(draft, [
    ...categories.filter((c) => c.id !== edited?.id),
    ...names.map((libelle) => ({ libelle })),
  ]);
  const check = (): CategoryFields | null => {
    setChecked(true);
    return Object.keys(errors).length > 0 ? null : categoryFieldsOf(draft);
  };
  const average = useMemo(
    () => (edited ? averageSpending(edited, transactions) : null),
    [edited, transactions],
  );
  const targets = useMemo(
    () => (edited ? moveTargets(edited, categories, transactions) : []),
    [edited, categories, transactions],
  );
  const count = edited ? countOperations(edited.id, transactions) : 0;

  const run = async <T>(action: () => Promise<T>, explain = (e: unknown) => getErrorMessage(e, FAILURE)) => {
    if (busy) return null;
    setBusy(true);
    setError('');
    try {
      return await action();
    } catch (e) {
      logError('categories', e);
      setError(explain(e));
      return null;
    } finally {
      setBusy(false);
    }
  };

  return {
    draft,
    patch: (change: Partial<CategoryDraft>) => {
      setDraft((prev) => ({ ...prev, ...change }));
      setChecked(false);
    },
    errors: checked ? errors : {},
    changed: isCategoryChanged(initial, draft),
    average,
    busy,
    error,
    clearError: () => setError(''),
    /** Opérations connues de cette catégorie, et catégories où les déplacer. */
    count,
    /** Tout l'historique n'est pas chargé : d'anciennes opérations peuvent exister. */
    uncertain: isHistoryTruncated,
    mustMove: count > 0 || isHistoryTruncated,
    targets,

    /** Montre les erreurs de saisie, ou renvoie la catégorie sans l'enregistrer. */
    check,

    /** Renvoie l'identifiant de la catégorie enregistrée. */
    save: async (): Promise<Id | null> => {
      const fields = check();
      if (!fields) return null;
      return run(async () => {
        if (!edited) return (await addCategory(fields)).id;
        await updateCategory(edited.id, fields);
        return edited.id;
      });
    },

    /** Déplace les opérations, puis supprime la catégorie. Rien n'est effacé si le déplacement échoue. */
    remove: async (targetId: Id | null) => {
      if (!edited) return false;
      const done = await run(
        async () => {
          if (targetId) await moveOperations(edited.id, targetId);
          await deleteCategory(edited.id);
          reloadOperations({ force: true });
          reloadAccounts({ force: true });
          return true;
        },
        (e) =>
          targetId && isRouteMissing(e)
            ? 'Le serveur ne permet pas encore de déplacer ces opérations. Rien n’a été supprimé.'
            : getErrorMessage(e, FAILURE),
      );
      return !!done;
    },
  };
};
