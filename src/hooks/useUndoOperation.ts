import { useTransactions } from '../context/TransactionsContext';
import { logError } from '../services/logger';
import type { Id } from '../types';
import { useToast } from '../ui/Toast';

/** Annule l'opération qui vient d'être enregistrée, depuis le message bref. */
export const useUndoOperation = () => {
  const { deleteTransaction } = useTransactions();
  const { showToast } = useToast();
  return async (id: Id) => {
    try {
      await deleteTransaction(id);
    } catch (e) {
      logError('transactions', e);
      showToast({ text: 'Impossible d’annuler. L’opération est toujours enregistrée.', error: true });
    }
  };
};
