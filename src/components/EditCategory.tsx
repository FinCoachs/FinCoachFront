import { useState } from 'react';
import { useAccounts } from '../context/AccountContext';
import { useCategories } from '../context/CategoriesContext';
import { useTransactions } from '../context/TransactionsContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import type { Category } from '../types';
import { plural } from '../utils/format';
import { Button } from './Button';
import { CategoryForm } from './CategoryForm';
import { ConfirmBox } from './Feedback';

type Props = {
  category: Category;
  onDone: () => void;
  /** Appelé juste avant la suppression, puis après. */
  onDelete?: () => void;
  onDeleted?: () => void;
};

export const EditCategory = ({ category, onDone, onDelete, onDeleted = onDone }: Props) => {
  const { updateCategory, deleteCategory } = useCategories();
  const { transactions, reload: reloadTransactions } = useTransactions();
  const { reload: reloadAccounts } = useAccounts();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const count = transactions.filter((t) => t.categorie_id === category.id).length;

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      onDelete?.();
      await deleteCategory(category.id);
      // Le serveur supprime aussi les transactions de la catégorie
      reloadTransactions({ force: true });
      reloadAccounts({ force: true });
      onDeleted();
    } catch (e) {
      logError('categories', e);
      setError(getErrorMessage(e, 'Impossible de supprimer cette catégorie.'));
      setDeleting(false);
    }
  };

  if (confirming) {
    return (
      <ConfirmBox
        message={
          count > 0
            ? `Supprimer « ${category.libelle} » supprimera aussi ${plural(count, 'opération')} et modifiera vos soldes. Cette action est définitive.`
            : `Supprimer « ${category.libelle} » ? Cette action est définitive.`
        }
        confirmLabel="Supprimer"
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
        loading={deleting}
        error={error}
      />
    );
  }
  return (
    <>
      <CategoryForm
        initialValues={category}
        onSubmit={async (fields) => {
          await updateCategory(category.id, fields);
          onDone();
        }}
      />
      <Button
        title="Supprimer la catégorie"
        icon="trash-outline"
        variant="secondary"
        onPress={() => setConfirming(true)}
      />
    </>
  );
};
