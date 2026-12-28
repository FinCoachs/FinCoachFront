import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppHeader,
  BottomSheet,
  Button,
  CategoryForm,
  ConfirmBox,
  EmptyState,
  ErrorBanner,
  ProgressBar,
  Screen,
} from '../components';
import { BORDER_RADIUS, SPACING } from '../constants/theme';
import { useAccounts } from '../context/AccountContext';
import { useCategories } from '../context/CategoriesContext';
import { useTheme } from '../context/ThemeContext';
import { useTransactions } from '../context/TransactionsContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import type { Budget, Category } from '../types';
import { BUDGET_WARNING_PCT, computeMonthlyBudgets, getBudgetColor, hasLimit } from '../utils/budget';
import { formatAmount, plural } from '../utils/format';
import { createThemedStyles } from '../utils/themedStyles';

const Summary = ({ budgets }: { budgets: Budget[] }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const limit = budgets.reduce((sum, b) => sum + b.plafond, 0);
  const spent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const remaining = limit - spent;
  const pct = Math.round((spent / limit) * 100);
  return (
    <View style={[styles.card, styles.summary]}>
      <Text style={styles.caption}>Dépenses budgétées ce mois-ci</Text>
      <Text style={styles.total}>
        {formatAmount(spent)} <Text style={styles.currency}>FCFA</Text>
      </Text>
      <ProgressBar pct={pct} color={getBudgetColor(pct, colors)} height={10} label="Budget total du mois" />
      <Text style={styles.text}>
        {pct}% de {formatAmount(limit)} FCFA.{' '}
        {remaining >= 0
          ? `Il vous reste ${formatAmount(remaining)} FCFA avant d'atteindre votre plafond.`
          : `Plafond dépassé de ${formatAmount(-remaining)} FCFA.`}
      </Text>
    </View>
  );
};

type CategoryRowProps = { category: Category | Budget; onPress: (category: Category) => void };

const CategoryRow = ({ category, onPress }: CategoryRowProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const budget = 'pct' in category ? category : null;
  const color = budget ? getBudgetColor(budget.pct, colors) : colors.textSecondary;
  const amounts = budget
    ? `${formatAmount(budget.spent)} / ${formatAmount(budget.plafond)} FCFA`
    : 'Sans plafond';
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => onPress(category)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${category.libelle}, ${amounts}${budget ? `, ${budget.pct} %` : ''}`}
      accessibilityHint="Modifier ou supprimer"
    >
      <View style={[styles.dot, { backgroundColor: category.color }]} />
      <View style={styles.rowInfo}>
        <View style={styles.rowTop}>
          <Text style={styles.name} numberOfLines={1}>
            {category.libelle}
          </Text>
          {budget && budget.pct >= BUDGET_WARNING_PCT && <Ionicons name="warning" size={14} color={color} />}
          {budget && <Text style={[styles.pct, { color }]}>{budget.pct}%</Text>}
        </View>
        {budget && <ProgressBar pct={budget.pct} color={color} label={`Budget ${category.libelle}`} />}
        <Text style={styles.caption}>{amounts}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
    </TouchableOpacity>
  );
};

const EditCategory = ({ category, onDone }: { category: Category; onDone: () => void }) => {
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
      await deleteCategory(category.id);
      // Le serveur supprime aussi les transactions de la catégorie
      reloadTransactions({ force: true });
      reloadAccounts({ force: true });
      onDone();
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
            ? `Supprimer « ${category.libelle} » supprimera aussi ${plural(count, 'transaction')} et modifiera vos soldes. Cette action est définitive.`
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

export const BudgetScreen = () => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { categories, loading, error, reload, addCategory } = useCategories();
  const { transactions, error: transactionsError, reload: reloadTransactions } = useTransactions();

  const [sheet, setSheet] = useState<'create' | Category | null>(null); // ou la catégorie à modifier
  const [refreshing, setRefreshing] = useState(false);
  const closeSheet = () => setSheet(null);

  const budgets = useMemo(() => computeMonthlyBudgets(categories, transactions), [categories, transactions]);
  const sections: { title: string; items: (Category | Budget)[] }[] = [
    { title: 'Avec plafond', items: budgets },
    { title: 'Sans plafond', items: categories.filter((c) => !hasLimit(c)) },
  ];

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([reload({ force: true }), reloadTransactions({ force: true })]);
    setRefreshing(false);
  };

  return (
    <Screen>
      <AppHeader title="Budgets" subtitle="Dépenses du mois en cours">
        <Button
          title="Nouvelle"
          icon="add"
          size="sm"
          variant="secondary"
          onPress={() => setSheet('create')}
        />
      </AppHeader>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        <ErrorBanner message={error || transactionsError} onRetry={handleRefresh} loading={refreshing} />

        {budgets.length > 0 && <Summary budgets={budgets} />}

        {sections.map(
          ({ title, items }) =>
            items.length > 0 && (
              <View key={title} style={styles.section}>
                <Text style={styles.sectionTitle} accessibilityRole="header">
                  {title}
                </Text>
                <View style={styles.card}>
                  {items.map((c, i) => (
                    <View key={c.id} style={i > 0 && styles.separator}>
                      <CategoryRow category={c} onPress={setSheet} />
                    </View>
                  ))}
                </View>
              </View>
            ),
        )}

        {categories.length === 0 && !error && (
          <EmptyState
            icon="wallet-outline"
            title={loading ? 'Chargement…' : 'Aucune catégorie'}
            hint={
              loading
                ? undefined
                : 'Créez une catégorie et fixez-lui un plafond mensuel pour suivre votre budget.'
            }
          />
        )}
      </ScrollView>

      <BottomSheet
        visible={!!sheet}
        title={sheet === 'create' ? 'Nouvelle catégorie' : 'Modifier la catégorie'}
        onClose={closeSheet}
      >
        {sheet === 'create' && (
          <CategoryForm
            onSubmit={async (fields) => {
              await addCategory(fields);
              closeSheet();
            }}
          />
        )}
        {sheet && sheet !== 'create' && <EditCategory key={sheet.id} category={sheet} onDone={closeSheet} />}
      </BottomSheet>
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    content: { paddingHorizontal: SPACING.marginX, paddingVertical: SPACING.stackMd, gap: SPACING.stackLg },
    card: {
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      overflow: 'hidden',
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    summary: { padding: SPACING.stackLg, gap: 10 },
    caption: { fontSize: 12, color: colors.textSecondary },
    total: { fontSize: 34, fontWeight: '800', letterSpacing: -1, color: colors.textPrimary },
    currency: { fontSize: 16, fontWeight: '500', color: colors.textSecondary },
    text: { fontSize: 14, lineHeight: 20, color: colors.textPrimary },

    section: { gap: 10 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
    separator: { borderTopWidth: 1, borderTopColor: colors.divider },

    row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: SPACING.md },
    dot: { width: 16, height: 16, borderRadius: 8 },
    rowInfo: { flex: 1, gap: 6 },
    rowTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    name: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.textPrimary },
    pct: { fontSize: 13, fontWeight: '700' },
  }),
);
