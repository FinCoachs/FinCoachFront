import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TX_TYPE } from '../../constants/transactions';
import { useTransactions } from '../../context/TransactionsContext';
import { getErrorMessage, hasFieldError } from '../../services/api';
import { logError } from '../../services/logger';
import type { Account } from '../../types';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Sheet } from '../../ui/Sheet';
import { useToast } from '../../ui/Toast';
import { MAX_DIGITS } from '../../utils/amount';
import { formatAmount, formatMoney } from '../../utils/format';

type Props = { account: Account; visible: boolean; onClose: () => void };

const FixForm = ({ account, onClose }: Omit<Props, 'visible'>) => {
  const { addTransaction } = useTransactions();
  const { showToast } = useToast();
  const [digits, setDigits] = useState(String(Math.max(0, account.balance)));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const gap = Number(digits) - account.balance;
  const sign = gap < 0 ? '\u2212' : '+';
  const help = gap
    ? `Écart de ${sign}${formatMoney(Math.abs(gap))}, enregistré comme «\u00a0Correction\u00a0», hors statistiques.`
    : 'Le solde affiché est déjà exact.';

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await addTransaction({
        type: TX_TYPE.CORRECTION,
        montant: gap,
        date: new Date(),
        description: 'Correction du solde',
        compte_id: account.id,
      });
      showToast({ text: 'Solde corrigé.' });
      onClose();
    } catch (e) {
      logError('accounts', e);
      setError(
        hasFieldError(e, 'type')
          ? 'La correction du solde n’est pas encore disponible sur le serveur. Rien n’a été changé.'
          : getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.form}>
      <Field
        label="Solde réel"
        value={formatAmount(Number(digits))}
        onChangeText={(text) => setDigits(text.replace(/\D/g, '').slice(0, MAX_DIGITS) || '0')}
        keyboardType="number-pad"
        suffix="FCFA"
        help={help}
        error={error}
        autoFocus
      />
      <Button label="Enregistrer le solde" onPress={save} disabled={!gap} loading={saving} />
    </View>
  );
};

/** « Corriger le solde » : l'écart avec le solde réel devient une opération hors statistiques. */
export const BalanceFixSheet = ({ account, visible, onClose }: Props) => (
  <Sheet visible={visible} title="Corriger le solde" onClose={onClose}>
    <FixForm account={account} onClose={onClose} />
  </Sheet>
);

const styles = StyleSheet.create({ form: { gap: 24 } });
