import { type ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppHeader,
  BottomSheet,
  Button,
  CategoryForm,
  Chip,
  EmptyState,
  ErrorBanner,
  FormError,
  Input,
  Screen,
} from '../components';
import { AddAccountSheet } from '../components/dashboard/AddAccountSheet';
import { DatePicker } from '../components/transactions/DatePicker';
import { NumPad } from '../components/transactions/NumPad';
import { BORDER_RADIUS, SPACING } from '../constants/theme';
import { type EntryType, TX_TYPE } from '../constants/transactions';
import { useAccounts } from '../context/AccountContext';
import { useCategories } from '../context/CategoriesContext';
import { useTheme } from '../context/ThemeContext';
import { useTransactions } from '../context/TransactionsContext';
import type { StackProps } from '../navigation/types';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import type { CategoryFields, Id } from '../types';
import { applyNumPadKey } from '../utils/amount';
import { formatAmount } from '../utils/format';
import { createThemedStyles } from '../utils/themedStyles';

const Field = ({ label, action, children }: { label: string; action?: ReactNode; children: ReactNode }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.field}>
      <View style={styles.fieldHeader}>
        <Text style={styles.label}>{label}</Text>
        {action}
      </View>
      {children}
    </View>
  );
};

export const AddTransactionScreen = ({ navigation, route }: StackProps<'AddTransaction'>) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { addTransaction } = useTransactions();
  const { categories, error: categoriesError, reload: reloadCategories, addCategory } = useCategories();
  const { accounts, error: accountsError, reload: reloadAccounts } = useAccounts();

  const [type, setType] = useState<EntryType>(route.params?.type ?? TX_TYPE.EXPENSE);
  const [digits, setDigits] = useState('');
  const [date, setDate] = useState(() => new Date());
  const [description, setDescription] = useState('');
  const [chosenCategoryId, setCategoryId] = useState<Id | null>(null);
  const [chosenAccountId, setAccountId] = useState<Id | null>(null);
  const [padVisible, setPadVisible] = useState(true);
  const [sheet, setSheet] = useState<'category' | 'account' | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Par défaut, le premier compte ; la catégorie doit être choisie
  const account = accounts.find((a) => a.id === chosenAccountId) ?? accounts[0];
  const category = categories.find((c) => c.id === chosenCategoryId);

  const isExpense = type === TX_TYPE.EXPENSE;
  const montant = Number(digits) || 0;
  const balance = account ? account.balance + (isExpense ? -montant : montant) : 0;
  const loadError = accountsError || categoriesError;

  const handleSave = async () => {
    if (!account) {
      setError("Ajoutez d'abord un compte.");
      return;
    }
    if (!category) {
      setError('Choisissez une catégorie.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await addTransaction({
        montant,
        date,
        type,
        description: description.trim(),
        categorie_id: category.id,
        compte_id: account.id,
      });
      navigation.goBack();
    } catch (e) {
      logError('transactions', e);
      setError(getErrorMessage(e, "Impossible d'enregistrer la transaction."));
      setSaving(false);
    }
  };

  const createCategory = async (fields: CategoryFields) => {
    const created = await addCategory(fields);
    setCategoryId(created.id);
    setSheet(null);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader
        title={isExpense ? 'Nouvelle dépense' : 'Nouveau revenu'}
        backIcon="close"
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ErrorBanner
            message={loadError}
            onRetry={() => {
              reloadAccounts({ force: true });
              reloadCategories({ force: true });
            }}
          />

          <View style={styles.types} accessibilityRole="radiogroup">
            <Chip
              label="Dépense"
              dotColor={colors.expense}
              selected={isExpense}
              onPress={() => setType(TX_TYPE.EXPENSE)}
              style={styles.type}
            />
            <Chip
              label="Revenu"
              dotColor={colors.income}
              selected={!isExpense}
              onPress={() => setType(TX_TYPE.INCOME)}
              style={styles.type}
            />
          </View>

          <Pressable
            style={[styles.amountBox, padVisible && styles.amountBoxActive]}
            onPress={() => setPadVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={`Montant : ${formatAmount(montant)} francs CFA`}
            accessibilityHint="Affiche le pavé numérique"
          >
            <Text
              style={[styles.amount, !montant && styles.amountEmpty]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {formatAmount(montant)} FCFA
            </Text>
            {account && (
              <Text style={[styles.balance, balance < 0 && styles.balanceNegative]}>
                Solde {account.name} après opération : {formatAmount(balance)} FCFA
              </Text>
            )}
          </Pressable>

          <Field
            label={isExpense ? 'Payé avec' : 'Reçu sur'}
            action={
              <Button
                title="Nouveau"
                icon="add"
                size="sm"
                variant="secondary"
                onPress={() => setSheet('account')}
              />
            }
          >
            {accounts.length === 0 && !loadError && (
              <EmptyState
                icon="card-outline"
                title="Aucun compte"
                hint="Ajoutez un compte pour enregistrer une opération."
              />
            )}
            <View style={styles.options}>
              {accounts.map((a) => (
                <Chip
                  key={a.id}
                  label={a.name}
                  dotColor={a.bg}
                  selected={a.id === account?.id}
                  onPress={() => setAccountId(a.id)}
                />
              ))}
            </View>
          </Field>

          <Field
            label="Catégorie"
            action={
              <Button
                title="Nouvelle"
                icon="add"
                size="sm"
                variant="secondary"
                onPress={() => setSheet('category')}
              />
            }
          >
            {categories.length === 0 && !loadError && (
              <EmptyState
                icon="pricetag-outline"
                title="Aucune catégorie"
                hint="Créez votre première catégorie."
              />
            )}
            <View style={styles.options}>
              {categories.map((c) => (
                <Chip
                  key={c.id}
                  label={c.libelle}
                  dotColor={c.color}
                  selected={c.id === category?.id}
                  onPress={() => setCategoryId(c.id)}
                />
              ))}
            </View>
          </Field>

          <Field label="Date">
            <DatePicker value={date} onChange={setDate} />
          </Field>

          <Input
            label="Description (facultatif)"
            placeholder={isExpense ? 'Ex : loyer' : 'Ex : salaire'}
            value={description}
            onChangeText={setDescription}
            onFocus={() => setPadVisible(false)}
            autoCapitalize="sentences"
            maxLength={200}
          />
        </ScrollView>

        <View style={styles.footer}>
          {padVisible && (
            <>
              <NumPad onPress={(key) => setDigits((prev) => applyNumPadKey(prev, key))} />
              <Pressable
                style={styles.hidePad}
                onPress={() => setPadVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Masquer le pavé numérique"
              >
                <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
              </Pressable>
            </>
          )}
          <FormError>{error}</FormError>
          <Button
            title={isExpense ? 'Enregistrer la dépense' : 'Enregistrer le revenu'}
            icon="checkmark-circle"
            onPress={handleSave}
            disabled={!montant}
            loading={saving}
          />
        </View>
      </KeyboardAvoidingView>

      <BottomSheet visible={sheet === 'category'} title="Nouvelle catégorie" onClose={() => setSheet(null)}>
        <CategoryForm onSubmit={createCategory} />
      </BottomSheet>
      <AddAccountSheet visible={sheet === 'account'} onClose={() => setSheet(null)} />
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { paddingHorizontal: SPACING.marginX, paddingVertical: SPACING.stackMd, gap: SPACING.stackLg },

    types: { flexDirection: 'row', gap: 10 },
    type: { flex: 1, justifyContent: 'center', minHeight: 44 },

    amountBox: {
      alignItems: 'center',
      gap: 4,
      padding: SPACING.md,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    amountBoxActive: { borderColor: colors.primary },
    amount: { fontSize: 34, fontWeight: '800', letterSpacing: -1, color: colors.textPrimary },
    amountEmpty: { color: colors.textSecondary },
    balance: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
    balanceNegative: { color: colors.danger, fontWeight: '600' },

    field: { gap: 10 },
    fieldHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    label: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
    options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

    footer: {
      gap: 10,
      paddingHorizontal: SPACING.marginX,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.divider,
      backgroundColor: colors.background,
    },
    hidePad: { alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 2 },
  }),
);
