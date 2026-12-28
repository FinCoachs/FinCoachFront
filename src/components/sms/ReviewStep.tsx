import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SPACING } from '../../constants/theme';
import { OPERATORS, type Operator } from '../../constants/operators';
import { useAccounts } from '../../context/AccountContext';
import { useCategories } from '../../context/CategoriesContext';
import { useTheme } from '../../context/ThemeContext';
import { type ImportRow, type ImportTarget, NEW_ACCOUNT, type SmsImporter } from '../../hooks/useSmsImport';
import type { Id } from '../../types';
import { plural } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';
import { BottomSheet } from '../BottomSheet';
import { Button } from '../Button';
import { CategoryForm } from '../CategoryForm';
import { Chip } from '../Chip';
import { SmsTransaction } from './SmsTransaction';

type AccountTargetsProps = { targets: ImportTarget[]; onChoose: (operator: Operator, id: Id) => void };

const AccountTargets = ({ targets, onChoose }: AccountTargetsProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { accounts } = useAccounts();
  return (
    <View style={styles.targets}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        Comptes à mettre à jour
      </Text>
      {targets.map(({ operator, account }) => (
        <View key={operator} style={styles.target}>
          <Text style={styles.label}>SMS {OPERATORS[operator].label}</Text>
          <View style={styles.options}>
            {accounts.map((a) => (
              <Chip
                key={a.id}
                label={a.name}
                dotColor={a.bg}
                selected={a.id === account?.id}
                onPress={() => onChoose(operator, a.id)}
              />
            ))}
            <Chip
              label="Nouveau compte"
              icon="add"
              selected={!account}
              onPress={() => onChoose(operator, NEW_ACCOUNT)}
            />
          </View>
        </View>
      ))}
      <Text style={styles.sectionTitle} accessibilityRole="header">
        Catégories
      </Text>
    </View>
  );
};

const CategoryPicker = ({ row, onChoose }: { row: ImportRow; onChoose: (id: Id) => void }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { categories, addCategory } = useCategories();
  const [creating, setCreating] = useState(categories.length === 0);

  if (creating) {
    return (
      <>
        <CategoryForm
          withLimit={false}
          onSubmit={async (fields) => onChoose((await addCategory(fields)).id)}
        />
        {categories.length > 0 && (
          <Button
            title="Choisir une catégorie existante"
            size="sm"
            variant="secondary"
            onPress={() => setCreating(false)}
          />
        )}
      </>
    );
  }
  return (
    <View style={styles.options}>
      {categories.map((c) => (
        <Chip
          key={c.id}
          label={c.libelle}
          dotColor={c.color}
          selected={c.id === row.category?.id}
          onPress={() => onChoose(c.id)}
        />
      ))}
      <Chip role="button" label="Nouvelle" icon="add" onPress={() => setCreating(true)} />
    </View>
  );
};

export const ReviewStep = ({ importer }: { importer: SmsImporter }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { rows, targets, chooseCategory, chooseAccount, runImport } = importer;
  const [pickingHash, setPickingHash] = useState<string | null>(null);

  const picking = rows.find(({ tx }) => tx.hash === pickingHash);
  const missing = rows.filter((r) => !r.category).length;

  return (
    <>
      <FlatList
        data={rows}
        keyExtractor={({ tx }) => tx.hash}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<AccountTargets targets={targets} onChoose={chooseAccount} />}
        renderItem={({ item: { tx, category } }) => (
          <View style={styles.row}>
            <SmsTransaction tx={tx} />
            <Chip
              role="button"
              label={category ? category.libelle : 'Choisir une catégorie'}
              dotColor={category ? category.color : colors.danger}
              onPress={() => setPickingHash(tx.hash)}
              style={[styles.categoryChip, !category && styles.categoryMissing]}
            />
          </View>
        )}
      />
      <View style={styles.footer}>
        {missing > 0 && (
          <Text style={styles.missing}>
            {plural(missing, 'transaction')} sans catégorie : choisissez-en une pour continuer.
          </Text>
        )}
        <Button
          title={`Importer ${plural(rows.length, 'transaction')}`}
          icon="download-outline"
          onPress={runImport}
          disabled={missing > 0 || rows.length === 0}
        />
      </View>

      <BottomSheet visible={!!picking} title="Catégorie" onClose={() => setPickingHash(null)}>
        {picking && (
          <CategoryPicker
            row={picking}
            onChoose={(id) => {
              chooseCategory(picking.tx.hash, id);
              setPickingHash(null);
            }}
          />
        )}
      </BottomSheet>
    </>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    list: { paddingHorizontal: SPACING.marginX, paddingBottom: SPACING.lg },
    targets: { gap: 12, paddingTop: SPACING.md },
    target: { gap: 8 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
    label: { fontSize: 13, color: colors.textSecondary },
    options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

    row: { gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.divider },
    categoryChip: { alignSelf: 'flex-start' },
    categoryMissing: { borderColor: colors.danger },

    footer: {
      gap: 8,
      paddingHorizontal: SPACING.marginX,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.divider,
      backgroundColor: colors.background,
    },
    missing: { fontSize: 13, color: colors.danger, textAlign: 'center' },
  }),
);
