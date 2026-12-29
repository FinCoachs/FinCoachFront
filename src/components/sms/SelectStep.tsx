import { memo, useCallback } from 'react';
import { FlatList, type ListRenderItemInfo, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import type { SmsImporter } from '../../hooks/useSmsImport';
import type { SmsTransaction as SmsTx } from '../../types';
import { formatAmount, plural } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';
import { Button } from '../Button';
import { EmptyState, ErrorBanner } from '../Feedback';
import { SmsTransaction, smsDate } from './SmsTransaction';

type RowProps = { tx: SmsTx; selected: boolean; imported: boolean; onToggle: (hash: string) => void };

const SelectableRow = memo(({ tx, selected, imported, onToggle }: RowProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <TouchableOpacity
      style={[styles.row, imported && styles.imported]}
      onPress={() => onToggle(tx.hash)}
      disabled={imported}
      activeOpacity={0.7}
      accessibilityRole="checkbox"
      accessibilityLabel={`${tx.name}, ${formatAmount(tx.montant)} francs CFA, ${smsDate(tx)}${imported ? ', déjà importé' : ''}`}
      accessibilityState={{ checked: selected, disabled: imported }}
    >
      <View style={[styles.checkbox, selected && styles.checked]}>
        {selected && <Ionicons name="checkmark" size={15} color={colors.onPrimary} />}
      </View>
      <SmsTransaction tx={tx} note={imported ? 'déjà importé' : undefined} />
    </TouchableOpacity>
  );
});
SelectableRow.displayName = 'SelectableRow';

export const SelectStep = ({ importer, onContinue }: { importer: SmsImporter; onContinue: () => void }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const {
    found,
    importable,
    importedHashes,
    selected,
    selectedHashes,
    allSelected,
    historyError,
    retry,
    toggle,
    toggleAll,
  } = importer;
  const importedCount = found.length - importable.length;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<SmsTx>) => (
      <SelectableRow
        tx={item}
        selected={selectedHashes.has(item.hash)}
        imported={importedHashes.has(item.hash)}
        onToggle={toggle}
      />
    ),
    [selectedHashes, importedHashes, toggle],
  );

  return (
    <>
      <FlatList
        data={found}
        keyExtractor={(tx) => tx.hash}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <ErrorBanner
              message={
                historyError &&
                "Impossible de vérifier les doublons : votre historique n'a pas pu être chargé."
              }
              onRetry={retry}
            />
            {found.length > 0 && (
              <View style={styles.counts}>
                <Text style={styles.count}>
                  {selected.length} / {plural(importable.length, 'transaction')}
                  {importedCount > 0 &&
                    ` · ${importedCount} déjà ${importedCount > 1 ? 'importées' : 'importée'}`}
                </Text>
                {importable.length > 0 && (
                  <Button
                    title={allSelected ? 'Tout désélectionner' : 'Tout sélectionner'}
                    size="sm"
                    variant="secondary"
                    onPress={toggleAll}
                  />
                )}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="Aucun SMS financier trouvé"
            hint="Aucun SMS de MTN MoMo, Moov Money, Celtiis Cash ou d'une banque reconnue n'a été reçu depuis 12 mois."
          />
        }
      />
      {selected.length > 0 && (
        <View style={styles.footer}>
          <Button
            title={`Continuer · ${plural(selected.length, 'transaction')}`}
            onPress={onContinue}
            disabled={!!historyError}
          />
        </View>
      )}
    </>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    list: { paddingHorizontal: SPACING.marginX, paddingBottom: SPACING.lg },
    header: { gap: 10, paddingVertical: 12 },
    counts: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    count: { flex: 1, fontSize: 13, color: colors.textSecondary },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    imported: { opacity: 0.55 },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 7,
      borderWidth: 2,
      borderColor: colors.textSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checked: { backgroundColor: colors.primary, borderColor: colors.primary },
    footer: {
      paddingHorizontal: SPACING.marginX,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.divider,
      backgroundColor: colors.background,
    },
  }),
);
