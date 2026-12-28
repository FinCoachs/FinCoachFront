import { useCallback, useMemo, useState } from 'react';
import {
  RefreshControl,
  SectionList,
  type SectionListData,
  type SectionListRenderItemInfo,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, Button, EmptyState, ErrorBanner, IconButton, Screen } from '../components';
import { MonthPicker } from '../components/transactions/MonthPicker';
import { PeriodSummary, TransactionFilters } from '../components/transactions/TransactionFilters';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { TransactionSheet } from '../components/transactions/TransactionSheet';
import { SPACING, getShadow } from '../constants/theme';
import { isExpense, isIncome, sumAmounts } from '../constants/transactions';
import { useCategories } from '../context/CategoriesContext';
import { useTheme } from '../context/ThemeContext';
import { HISTORY_LIMIT, useTransactions } from '../context/TransactionsContext';
import type { TabProps } from '../navigation/types';
import { canReadSms } from '../services/smsReader';
import type { Id, Transaction } from '../types';
import { capitalize, formatAmount, formatSigned } from '../utils/format';
import { createThemedStyles } from '../utils/themedStyles';
import {
  type DaySection,
  type Filters,
  PERIOD,
  filterByPeriod,
  filterTransactions,
  groupByDay,
} from '../utils/transactions';

const initialFilters = (): Filters => {
  const now = new Date();
  return {
    mode: PERIOD.MONTH,
    month: now.getMonth(),
    year: now.getFullYear(),
    type: null,
    categoryId: null,
    search: '',
  };
};

export const TransactionsScreen = ({ navigation }: TabProps<'Transactions'>) => {
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors);
  const { transactions, loading, error, reload, isHistoryTruncated } = useTransactions();
  const { categories } = useCategories();

  const [filters, setFilters] = useState(initialFilters);
  const [pickingMonth, setPickingMonth] = useState(false);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const updateFilters = useCallback(
    (patch: Partial<Filters>) => setFilters((prev) => ({ ...prev, ...patch })),
    [],
  );

  const { mode, month, year } = filters;
  const inPeriod = useMemo(
    () => filterByPeriod(transactions, { mode, month, year }),
    [transactions, mode, month, year],
  );
  const sections = useMemo(() => groupByDay(filterTransactions(inPeriod, filters)), [inPeriod, filters]);
  const colorById = useMemo(
    () => new Map<Id | null, string>(categories.map((c) => [c.id, c.color])),
    [categories],
  );

  const periodLabel =
    mode === PERIOD.WEEK
      ? '7 derniers jours'
      : capitalize(new Date(year, month).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }));

  const handleRefresh = async () => {
    setRefreshing(true);
    await reload({ force: true });
    setRefreshing(false);
  };

  const renderItem = useCallback(
    ({ item, index, section }: SectionListRenderItemInfo<Transaction, DaySection>) => (
      <View
        style={[styles.item, index === 0 && styles.first, index === section.data.length - 1 && styles.last]}
      >
        <TransactionRow
          tx={item}
          color={colorById.get(item.categorie_id) ?? colors.primary}
          onPress={setSelected}
        />
      </View>
    ),
    [styles, colorById, colors],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: SectionListData<Transaction, DaySection> }) => (
      <View style={styles.dayHeader}>
        <Text style={styles.dayTitle} accessibilityRole="header">
          {section.title}
        </Text>
        <Text style={[styles.dayTotal, { color: section.total >= 0 ? colors.income : colors.expense }]}>
          {formatSigned(section.total)} FCFA
        </Text>
      </View>
    ),
    [styles, colors],
  );

  const hasTransactions = transactions.length > 0;

  return (
    <Screen>
      <AppHeader title="Transactions" subtitle={periodLabel}>
        {canReadSms && (
          <Button
            title="SMS"
            icon="download-outline"
            size="sm"
            variant="secondary"
            onPress={() => navigation.navigate('SmsImport')}
            accessibilityHint="Importer des transactions depuis vos SMS"
          />
        )}
        {mode === PERIOD.MONTH && (
          <IconButton icon="calendar-outline" label="Choisir un mois" onPress={() => setPickingMonth(true)} />
        )}
      </AppHeader>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <ErrorBanner message={error} onRetry={handleRefresh} loading={refreshing} />
            {isHistoryTruncated && (
              <Text style={styles.notice}>
                Seules vos {formatAmount(HISTORY_LIMIT)} dernières transactions sont chargées : les totaux
                plus anciens sont incomplets.
              </Text>
            )}
            <PeriodSummary
              title={periodLabel}
              income={sumAmounts(inPeriod.filter(isIncome))}
              expense={sumAmounts(inPeriod.filter(isExpense))}
            />
            <TransactionFilters filters={filters} onChange={updateFilters} categories={categories} />
          </View>
        }
        ListEmptyComponent={
          error && !hasTransactions ? null : (
            <EmptyState
              icon="receipt-outline"
              title={loading && !hasTransactions ? 'Chargement…' : 'Aucune transaction sur cette période'}
            />
          )
        }
      />

      <TouchableOpacity
        style={[styles.fab, getShadow(isDark).glow(colors.primary)]}
        onPress={() => navigation.navigate('AddTransaction')}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Ajouter une transaction"
      >
        <Ionicons name="add" size={32} color={colors.onPrimary} />
      </TouchableOpacity>

      <MonthPicker
        visible={pickingMonth}
        month={month}
        year={year}
        onSelect={(m, y) => updateFilters({ month: m, year: y })}
        onClose={() => setPickingMonth(false)}
      />
      <TransactionSheet tx={selected} onClose={() => setSelected(null)} />
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    content: { paddingHorizontal: SPACING.marginX, paddingTop: SPACING.stackMd, paddingBottom: 100 },
    listHeader: { gap: SPACING.stackMd },
    notice: { fontSize: 13, lineHeight: 18, color: colors.warning },

    dayHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: SPACING.stackLg,
      paddingBottom: 8,
    },
    dayTitle: { fontSize: 13, fontWeight: '700', color: colors.textSecondary },
    dayTotal: { fontSize: 13, fontWeight: '600' },

    item: {
      backgroundColor: colors.cardBg,
      borderColor: colors.border,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderBottomWidth: 1,
    },
    first: { borderTopWidth: 1, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
    last: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },

    fab: {
      position: 'absolute',
      right: SPACING.marginX,
      bottom: SPACING.marginX,
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
