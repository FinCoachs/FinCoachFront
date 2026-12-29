import { type ReactElement, useCallback } from 'react';
import {
  RefreshControl,
  SectionList,
  type SectionListData,
  type SectionListRenderItemInfo,
  StyleSheet,
  View,
} from 'react-native';
import { GUTTER, RADIUS } from '../../constants/theme';
import { useCategories } from '../../context/CategoriesContext';
import { useTheme } from '../../context/ThemeContext';
import type { Transaction } from '../../types';
import { DayHead } from '../../ui/OperationList';
import { OperationRow } from '../../ui/OperationRow';
import type { DaySection } from '../../utils/transactions';

type Props = {
  sections: DaySection[];
  onOpen: (tx: Transaction) => void;
  header: ReactElement;
  empty: ReactElement | null;
  refreshing: boolean;
  onRefresh: () => void;
};

const Separator = () => {
  const { colors } = useTheme();
  return (
    <View style={{ backgroundColor: colors.card }}>
      <View style={[styles.line, { backgroundColor: colors.surfaceHigh }]} />
    </View>
  );
};

/**
 * Longue liste d'opérations par jour. Elle a l'aspect d'une seule carte, mais ne
 * dessine que les lignes visibles : une recherche porte sur tout l'historique.
 */
export const OperationSections = ({ sections, onOpen, header, empty, refreshing, onRefresh }: Props) => {
  const { colors } = useTheme();
  const { styleOf } = useCategories();
  const firstKey = sections[0]?.key;
  const lastKey = sections[sections.length - 1]?.key;

  const renderItem = useCallback(
    ({ item, index, section }: SectionListRenderItemInfo<Transaction, DaySection>) => {
      const last = section.key === lastKey && index === section.data.length - 1;
      return (
        <View style={[styles.piece, { backgroundColor: colors.card }, last && styles.bottom]}>
          <OperationRow tx={item} style={styleOf(item.categorie_id)} onPress={() => onOpen(item)} />
        </View>
      );
    },
    [colors, styleOf, onOpen, lastKey],
  );

  const renderHead = useCallback(
    ({ section }: { section: SectionListData<Transaction, DaySection> }) => (
      <View
        style={[
          styles.piece,
          styles.head,
          { backgroundColor: colors.card },
          section.key === firstKey && styles.top,
        ]}
      >
        <DayHead section={section} totals />
      </View>
    ),
    [colors, firstKey],
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(tx) => tx.id}
      renderItem={renderItem}
      renderSectionHeader={renderHead}
      ItemSeparatorComponent={Separator}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={header}
      ListHeaderComponentStyle={styles.header}
      ListEmptyComponent={empty}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
          progressBackgroundColor={colors.card}
        />
      }
    />
  );
};

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 32 },
  header: { gap: 16, paddingBottom: 16 },
  piece: { paddingHorizontal: 16 },
  head: { paddingTop: 16 },
  top: { borderTopLeftRadius: RADIUS.card, borderTopRightRadius: RADIUS.card },
  bottom: { borderBottomLeftRadius: RADIUS.card, borderBottomRightRadius: RADIUS.card },
  line: { height: 1, marginHorizontal: 16 },
});
