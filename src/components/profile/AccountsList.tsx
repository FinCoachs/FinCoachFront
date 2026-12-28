import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SPACING } from '../../constants/theme';
import { useAccounts } from '../../context/AccountContext';
import { useTheme } from '../../context/ThemeContext';
import { useTransactions } from '../../context/TransactionsContext';
import { getErrorMessage } from '../../services/api';
import { logError } from '../../services/logger';
import type { Account, Id } from '../../types';
import { plural } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';
import { ConfirmBox, EmptyState, ErrorBanner } from '../Feedback';
import { IconButton } from '../IconButton';

export const AccountsList = () => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { accounts, loading, error: loadError, reload, deleteAccount } = useAccounts();
  const { transactions, reload: reloadTransactions } = useTransactions();

  const [confirmId, setConfirmId] = useState<Id | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const askDelete = (id: Id) => {
    setError('');
    setConfirmId((current) => (current === id ? null : id));
  };

  const handleDelete = async (id: Id) => {
    setDeleting(true);
    setError('');
    try {
      await deleteAccount(id);
      setConfirmId(null);
      reloadTransactions({ force: true }); // le serveur supprime aussi ses transactions
    } catch (e) {
      logError('accounts', e);
      setError(getErrorMessage(e, 'Impossible de supprimer ce compte.'));
    } finally {
      setDeleting(false);
    }
  };

  const deleteMessage = (account: Account) => {
    const count = transactions.filter((t) => t.compte_id === account.id).length;
    return count > 0
      ? `Supprimer « ${account.name} » et ${count > 1 ? 'ses' : 'sa'} ${plural(count, 'transaction')} ? Cette action est définitive.`
      : `Supprimer « ${account.name} » ? Cette action est définitive.`;
  };

  if (loadError && accounts.length === 0) {
    return <ErrorBanner message={loadError} onRetry={() => reload({ force: true })} loading={loading} />;
  }
  if (accounts.length === 0) {
    return <EmptyState icon="card-outline" title={loading ? 'Chargement…' : 'Aucun compte ajouté'} />;
  }
  return accounts.map((account, i) => (
    <View key={account.id} style={i > 0 && styles.separator}>
      <View style={styles.row}>
        <View style={[styles.dot, { backgroundColor: account.bg }]} />
        <View style={styles.info}>
          <Text style={styles.name}>{account.name}</Text>
          <Text style={styles.sub}>{account.displayNumber ?? account.kind}</Text>
        </View>
        <IconButton
          plain
          icon={confirmId === account.id ? 'close' : 'trash-outline'}
          color={confirmId === account.id ? undefined : colors.danger}
          label={confirmId === account.id ? 'Annuler la suppression' : `Supprimer le compte ${account.name}`}
          onPress={() => askDelete(account.id)}
        />
      </View>
      {confirmId === account.id && (
        <ConfirmBox
          message={deleteMessage(account)}
          confirmLabel="Supprimer"
          onConfirm={() => handleDelete(account.id)}
          onCancel={() => setConfirmId(null)}
          loading={deleting}
          error={error}
        />
      )}
    </View>
  ));
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    separator: { borderTopWidth: 1, borderTopColor: colors.divider },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.stackMd,
      paddingHorizontal: SPACING.md,
      paddingVertical: 12,
    },
    dot: { width: 10, height: 10, borderRadius: 5 },
    info: { flex: 1, gap: 2 },
    name: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
    sub: { fontSize: 12, color: colors.textSecondary },
  }),
);
