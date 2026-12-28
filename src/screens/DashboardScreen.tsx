import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  AlertsButton,
  AppHeader,
  Button,
  EmptyState,
  ErrorBanner,
  IconButton,
  ProgressBar,
  Screen,
} from '../components';
import { AddAccountSheet } from '../components/dashboard/AddAccountSheet';
import { BalanceCard } from '../components/dashboard/BalanceCard';
import { TransactionRow } from '../components/transactions/TransactionRow';
import { BORDER_RADIUS, SPACING, getShadow } from '../constants/theme';
import { useAccounts } from '../context/AccountContext';
import { useAuth } from '../context/AuthContext';
import { useCategories } from '../context/CategoriesContext';
import { useTheme } from '../context/ThemeContext';
import { useTransactions } from '../context/TransactionsContext';
import type { Reload } from '../hooks/useRemoteList';
import type { TabProps } from '../navigation/types';
import type { Account, Budget, Id } from '../types';
import { computeMonthTotals, computeMonthlyBudgets, getBudgetColor } from '../utils/budget';
import { dayLabel } from '../utils/date';
import { capitalize, formatAmount } from '../utils/format';
import { createThemedStyles } from '../utils/themedStyles';

const RECENT_COUNT = 4;
const BUDGET_COUNT = 3;

const Section = ({ title, children }: { title: string; children: ReactNode }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
};

const AccountCard = ({ account }: { account: Account }) => {
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={[styles.account, getShadow(isDark).sm]} accessible>
      <View style={[styles.accountBadge, { backgroundColor: account.bg }]}>
        <Text style={[styles.accountAbbr, { color: account.textColor }]}>{account.abbr}</Text>
      </View>
      <View style={styles.flex}>
        <Text style={styles.accountName} numberOfLines={1}>
          {account.name}
        </Text>
        <Text style={styles.caption}>{account.kind}</Text>
      </View>
      <Text style={styles.accountBalance}>
        {formatAmount(account.balance)} <Text style={styles.caption}>FCFA</Text>
      </Text>
    </View>
  );
};

const BudgetCard = ({ budget }: { budget: Budget }) => {
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors);
  const color = getBudgetColor(budget.pct, colors);
  return (
    <View style={[styles.budget, getShadow(isDark).sm]}>
      <View style={styles.budgetTop}>
        <View style={[styles.budgetDot, { backgroundColor: budget.color }]} />
        <Text style={styles.budgetName} numberOfLines={1}>
          {budget.libelle}
        </Text>
        <Text style={[styles.budgetPct, { color }]}>{budget.pct}%</Text>
      </View>
      <ProgressBar pct={budget.pct} color={color} label={`Budget ${budget.libelle}`} />
      <Text style={styles.caption}>
        {formatAmount(budget.spent)} / {formatAmount(budget.plafond)} FCFA
      </Text>
    </View>
  );
};

export const DashboardScreen = ({ navigation }: TabProps<'Dashboard'>) => {
  const { colors, isDark, toggleTheme } = useTheme();
  const styles = getStyles(colors);
  const { firstName } = useAuth();
  const transactionsCtx = useTransactions();
  const categoriesCtx = useCategories();
  const accountsCtx = useAccounts();
  const { transactions } = transactionsCtx;
  const { categories } = categoriesCtx;
  const { accounts, totalBalance } = accountsCtx;

  const [addingAccount, setAddingAccount] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const reloadTransactions = transactionsCtx.reload;
  const reloadCategories = categoriesCtx.reload;
  const reloadAccounts = accountsCtx.reload;
  const reloadAll = useCallback<Reload>(
    async (options) => {
      await Promise.all([reloadTransactions(options), reloadCategories(options), reloadAccounts(options)]);
    },
    [reloadTransactions, reloadCategories, reloadAccounts],
  );

  // Sans effet si les données ont moins de 30 s (voir useRemoteList)
  useFocusEffect(
    useCallback(() => {
      reloadAll();
    }, [reloadAll]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await reloadAll({ force: true });
    setRefreshing(false);
  };

  const totals = useMemo(() => computeMonthTotals(transactions), [transactions]);
  const budgets = useMemo(
    () =>
      computeMonthlyBudgets(categories, transactions)
        .sort((a, b) => b.pct - a.pct)
        .slice(0, BUDGET_COUNT),
    [categories, transactions],
  );
  const colorById = useMemo(
    () => new Map<Id | null, string>(categories.map((c) => [c.id, c.color])),
    [categories],
  );

  const loadError = transactionsCtx.error || accountsCtx.error || categoriesCtx.error;
  const loading = transactionsCtx.loading || accountsCtx.loading;
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <Screen>
      <AppHeader title={firstName ? `Bonjour, ${firstName} 👋` : 'Bonjour 👋'} subtitle={capitalize(today)}>
        <IconButton
          icon={isDark ? 'sunny-outline' : 'moon-outline'}
          label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
          color={isDark ? colors.secondary : colors.primary}
          onPress={toggleTheme}
        />
        <AlertsButton navigation={navigation} />
      </AppHeader>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        <ErrorBanner message={loadError} onRetry={handleRefresh} loading={refreshing} />

        <BalanceCard
          totalBalance={totalBalance}
          income={totals.income}
          expense={totals.expense}
          transactions={transactions}
          onStatsPress={() => navigation.navigate('Reports')}
        />

        <Section title="Mes comptes">
          {accounts.map((account) => (
            <AccountCard key={account.id} account={account} />
          ))}
          {accounts.length === 0 && !loadError && (
            <EmptyState
              icon="card-outline"
              title={loading ? 'Chargement…' : 'Aucun compte'}
              hint={loading ? undefined : 'Ajoutez un compte pour commencer à suivre vos opérations.'}
            />
          )}
          <Button title="Ajouter un compte" icon="add" onPress={() => setAddingAccount(true)} />
        </Section>

        {budgets.length > 0 && (
          <Section title="Budgets du mois">
            {budgets.map((budget) => (
              <BudgetCard key={budget.id} budget={budget} />
            ))}
          </Section>
        )}

        <Section title="Transactions récentes">
          {transactions.length > 0 ? (
            <View style={[styles.list, getShadow(isDark).sm]}>
              {transactions.slice(0, RECENT_COUNT).map((tx, i) => (
                <View key={tx.id} style={i > 0 && styles.separator}>
                  <TransactionRow
                    tx={tx}
                    color={colorById.get(tx.categorie_id) ?? colors.primary}
                    detail={[dayLabel(tx.date), tx.source].filter(Boolean).join(' · ')}
                  />
                </View>
              ))}
            </View>
          ) : (
            !loadError && (
              <EmptyState icon="receipt-outline" title={loading ? 'Chargement…' : 'Aucune transaction'} />
            )
          )}
        </Section>
      </ScrollView>

      <AddAccountSheet visible={addingAccount} onClose={() => setAddingAccount(false)} />
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { paddingHorizontal: SPACING.marginX, paddingVertical: SPACING.stackMd, gap: SPACING.stackLg },
    caption: { fontSize: 12, fontWeight: '400', color: colors.textSecondary },

    section: { gap: 10 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },

    account: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: SPACING.md,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    accountBadge: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    accountAbbr: { fontSize: 12, fontWeight: '800' },
    accountName: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
    accountBalance: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },

    budget: {
      gap: 8,
      padding: SPACING.md,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    budgetTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    budgetDot: { width: 12, height: 12, borderRadius: 6 },
    budgetName: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.textPrimary },
    budgetPct: { fontSize: 13, fontWeight: '700' },

    list: {
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    separator: { borderTopWidth: 1, borderTopColor: colors.divider },
  }),
);
