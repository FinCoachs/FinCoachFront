import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SPACING } from '../../constants/theme';
import { TX_TYPE, type TxType } from '../../constants/transactions';
import { useTheme } from '../../context/ThemeContext';
import type { Category } from '../../types';
import { formatAmount, formatSigned } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';
import { type Filters, PERIOD } from '../../utils/transactions';
import { Chip } from '../Chip';
import { Input } from '../Input';

const SummaryItem = ({ label, value, color }: { label: string; value: string; color: string }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.summaryItem} accessible>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.summaryCurrency}>FCFA</Text>
    </View>
  );
};

export const PeriodSummary = ({
  title,
  income,
  expense,
}: {
  title: string;
  income: number;
  expense: number;
}) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const net = income - expense;
  return (
    <View style={styles.summary}>
      <Text style={styles.summaryTitle}>{title}</Text>
      <View style={styles.summaryRow}>
        <SummaryItem label="Revenus" value={`+${formatAmount(income)}`} color={colors.income} />
        <SummaryItem label="Dépenses" value={`-${formatAmount(expense)}`} color={colors.expense} />
        <SummaryItem
          label="Net"
          value={formatSigned(net)}
          color={net >= 0 ? colors.income : colors.expense}
        />
      </View>
    </View>
  );
};

type Props = { filters: Filters; onChange: (patch: Partial<Filters>) => void; categories: Category[] };

/** Période, recherche, type et catégorie. */
export const TransactionFilters = ({ filters, onChange, categories }: Props) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const toggleType = (type: TxType) => onChange({ type: filters.type === type ? null : type });

  return (
    <>
      <Input
        label="Rechercher une transaction"
        showLabel={false}
        placeholder="Rechercher une transaction…"
        icon="search-outline"
        returnKeyType="search"
        maxLength={80}
        value={filters.search}
        onChangeText={(search) => onChange({ search })}
      />
      <View style={styles.row}>
        {Object.values(PERIOD).map((mode) => (
          <Chip key={mode} label={mode} selected={filters.mode === mode} onPress={() => onChange({ mode })} />
        ))}
        <Chip
          label="Revenus"
          role="checkbox"
          dotColor={colors.income}
          selected={filters.type === TX_TYPE.INCOME}
          onPress={() => toggleType(TX_TYPE.INCOME)}
        />
        <Chip
          label="Dépenses"
          role="checkbox"
          dotColor={colors.expense}
          selected={filters.type === TX_TYPE.EXPENSE}
          onPress={() => toggleType(TX_TYPE.EXPENSE)}
        />
      </View>
      {categories.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scroller}
          contentContainerStyle={styles.scrollerContent}
        >
          <Chip
            label="Toutes"
            selected={!filters.categoryId}
            onPress={() => onChange({ categoryId: null })}
          />
          {categories.map((c) => (
            <Chip
              key={c.id}
              label={c.libelle}
              dotColor={c.color}
              selected={filters.categoryId === c.id}
              onPress={() => onChange({ categoryId: c.id })}
            />
          ))}
        </ScrollView>
      )}
    </>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    scroller: { marginHorizontal: -SPACING.marginX },
    scrollerContent: { gap: 8, paddingHorizontal: SPACING.marginX },

    summary: {
      gap: 12,
      padding: 16,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    summaryTitle: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
    summaryRow: { flexDirection: 'row', gap: 8 },
    summaryItem: { flex: 1, alignItems: 'center', gap: 2 },
    summaryLabel: { fontSize: 12, color: colors.textSecondary },
    summaryValue: { fontSize: 16, fontWeight: '700' },
    summaryCurrency: { fontSize: 11, color: colors.textSecondary },
  }),
);
