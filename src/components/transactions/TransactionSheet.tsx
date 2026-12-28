import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { isIncome } from '../../constants/transactions';
import { useTheme } from '../../context/ThemeContext';
import { useTransactions } from '../../context/TransactionsContext';
import { getErrorMessage } from '../../services/api';
import { logError } from '../../services/logger';
import type { Transaction } from '../../types';
import { formatAmount } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';
import { BottomSheet } from '../BottomSheet';
import { Button } from '../Button';
import { ConfirmBox } from '../Feedback';

const Line = ({ label, value }: { label: string; value: string }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  if (!value) return null;
  return (
    <View style={styles.line} accessible>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
};

const TransactionDetails = ({ tx, onClose }: { tx: Transaction; onClose: () => void }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { deleteTransaction } = useTransactions();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const income = isIncome(tx);

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await deleteTransaction(tx.id);
      onClose();
    } catch (e) {
      logError('transactions', e);
      setError(getErrorMessage(e, 'Impossible de supprimer cette transaction.'));
      setDeleting(false);
    }
  };

  return (
    <>
      <Text style={[styles.amount, { color: income ? colors.income : colors.expense }]}>
        {income ? '+' : '-'}
        {formatAmount(tx.montant)} FCFA
      </Text>
      <View>
        <Line label="Description" value={tx.name} />
        <Line
          label="Date"
          value={tx.date.toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        />
        <Line label="Catégorie" value={tx.categorie} />
        <Line label="Compte" value={tx.source} />
        <Line label="Origine" value={tx.viaSms ? 'Lue dans un SMS, non vérifiée' : 'Saisie manuelle'} />
      </View>
      {confirming ? (
        <ConfirmBox
          message="Supprimer cette transaction ? Le solde du compte sera recalculé."
          confirmLabel="Supprimer"
          onConfirm={handleDelete}
          onCancel={() => setConfirming(false)}
          loading={deleting}
          error={error}
        />
      ) : (
        <Button
          title="Supprimer la transaction"
          icon="trash-outline"
          variant="secondary"
          onPress={() => setConfirming(true)}
        />
      )}
    </>
  );
};

/** Détail d'une transaction, avec suppression. L'API ne permet pas de la modifier. */
export const TransactionSheet = ({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) => (
  <BottomSheet visible={!!tx} title="Détail" onClose={onClose}>
    {tx && <TransactionDetails key={tx.id} tx={tx} onClose={onClose} />}
  </BottomSheet>
);

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    amount: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5, textAlign: 'center' },
    line: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 16,
      paddingVertical: 11,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    label: { fontSize: 14, color: colors.textSecondary },
    value: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.textPrimary, textAlign: 'right' },
  }),
);
