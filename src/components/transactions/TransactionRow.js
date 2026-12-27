import { memo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { isIncome } from '../../constants/transactions';
import { useTheme } from '../../context/ThemeContext';
import { formatAmount } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';

/** Ligne de transaction. `detail` remplace la ligne « catégorie · compte ». */
export const TransactionRow = memo(({ tx, color, detail, onPress }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const income = isIncome(tx);
  const amount = `${income ? '+' : '-'}${formatAmount(tx.montant)}`;
  const info   = detail ?? [tx.categorie, tx.source].filter(Boolean).join(' · ');

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => onPress?.(tx)}
      disabled={!onPress}
      activeOpacity={0.7}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`${tx.name}, ${income ? 'revenu' : 'dépense'} de ${formatAmount(tx.montant)} francs CFA, ${info}`}
      accessibilityHint={onPress ? 'Affiche le détail' : undefined}
    >
      <View style={[styles.icon, { backgroundColor: `${color}25` }]}>
        <View style={[styles.dot, { backgroundColor: color }]} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{tx.name}</Text>
        <Text style={styles.detail} numberOfLines={1}>{info}</Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.amount, { color: income ? colors.income : colors.expense }]}>{amount}</Text>
        {tx.viaSms && <Text style={styles.sms}>via SMS</Text>}
      </View>
    </TouchableOpacity>
  );
});
TransactionRow.displayName = 'TransactionRow';

const getStyles = createThemedStyles((colors) => StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  icon:   { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dot:    { width: 14, height: 14, borderRadius: 7 },
  info:   { flex: 1, gap: 2 },
  name:   { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  detail: { fontSize: 12, color: colors.textSecondary },
  right:  { alignItems: 'flex-end', gap: 2 },
  amount: { fontSize: 14, fontWeight: '700' },
  sms:    { fontSize: 11, color: colors.textSecondary },
}));
