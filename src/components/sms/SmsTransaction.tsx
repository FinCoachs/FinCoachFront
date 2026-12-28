import { StyleSheet, Text, View } from 'react-native';
import { OPERATORS } from '../../constants/operators';
import { isIncome } from '../../constants/transactions';
import { useTheme } from '../../context/ThemeContext';
import type { SmsTransaction as SmsTx } from '../../types';
import { formatAmount } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';

export const smsDate = (tx: SmsTx) =>
  tx.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

/** Opérateur, nom, date et montant d'une transaction lue dans un SMS. */
export const SmsTransaction = ({ tx, note }: { tx: SmsTx; note?: string }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { abbr, color, textColor = '#FFFFFF' } = OPERATORS[tx.operator];
  const income = isIncome(tx);
  return (
    <View style={styles.row}>
      <View style={[styles.badge, { backgroundColor: color }]}>
        <Text style={[styles.badgeText, { color: textColor }]}>{abbr}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {tx.name}
        </Text>
        <Text style={styles.date}>
          {smsDate(tx)}
          {note ? ` · ${note}` : ''}
        </Text>
      </View>
      <Text style={[styles.amount, { color: income ? colors.income : colors.expense }]}>
        {income ? '+' : '-'}
        {formatAmount(tx.montant)} F
      </Text>
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
    badge: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    badgeText: { fontSize: 11, fontWeight: '800' },
    info: { flex: 1, gap: 2 },
    name: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    date: { fontSize: 12, color: colors.textSecondary },
    amount: { fontSize: 14, fontWeight: '700' },
  }),
);
