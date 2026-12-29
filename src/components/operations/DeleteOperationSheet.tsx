import { useState } from 'react';
import { useTransactions } from '../../context/TransactionsContext';
import { logError } from '../../services/logger';
import type { Id } from '../../types';
import { ConfirmSheet } from '../../ui/ConfirmSheet';
import { useToast } from '../../ui/Toast';

type Props = {
  id: Id;
  visible: boolean;
  onOpen: () => void;
  onClose: () => void;
  /** Appelé juste avant la suppression, tant que l'opération existe encore. */
  onDeleting?: () => void;
  onDeleted: () => void;
};

/** Confirmation puis suppression d'une opération, avec le message qui suit. */
export const DeleteOperationSheet = ({ id, visible, onOpen, onClose, onDeleting, onDeleted }: Props) => {
  const { deleteTransaction } = useTransactions();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    onDeleting?.();
    try {
      await deleteTransaction(id);
      showToast({ text: 'Opération supprimée.' });
      onDeleted();
    } catch (e) {
      logError('transactions', e);
      onClose();
      showToast({
        text: 'Suppression impossible. Réessayez.',
        error: true,
        action: 'Réessayer',
        onAction: onOpen,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ConfirmSheet
      visible={visible}
      title="Supprimer cette opération ?"
      text="Le solde du compte sera recalculé."
      keep="Garder l’opération"
      onKeep={onClose}
      confirm="Supprimer"
      onConfirm={remove}
      busy={busy}
    />
  );
};
