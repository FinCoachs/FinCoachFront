import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { OperationSections } from '../components/operations/OperationSections';
import { PeriodSummary, PeriodSummarySkeleton } from '../components/operations/PeriodSummary';
import { SearchBar } from '../components/operations/SearchBar';
import { GUTTER } from '../constants/theme';
import { TX_TYPE } from '../constants/transactions';
import { HISTORY_LIMIT } from '../context/TransactionsContext';
import { useOperations } from '../hooks/useOperations';
import type { TabProps } from '../navigation/types';
import type { Transaction } from '../types';
import { Banner } from '../ui/Banner';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { FilterChip } from '../ui/FilterChip';
import { Header } from '../ui/Header';
import { IconButton } from '../ui/IconButton';
import { MonthPicker } from '../ui/MonthPicker';
import { Note } from '../ui/Note';
import { Screen } from '../ui/Screen';
import { ListSkeleton } from '../ui/Skeleton';
import { monthName } from '../utils/date';
import { formatAmount } from '../utils/format';

const TYPES = [
  { value: null, label: 'Toutes' },
  { value: TX_TYPE.EXPENSE, label: 'Dépenses' },
  { value: TX_TYPE.INCOME, label: 'Revenus' },
  { value: TX_TYPE.TRANSFER, label: 'Transferts' },
];

export const OperationsScreen = ({ navigation }: TabProps<'Operations'>) => {
  const list = useOperations();
  const { month, search, searching, pending } = list;
  const open = useCallback(({ id }: Transaction) => navigation.navigate('Operation', { id }), [navigation]);

  const empty = () => {
    if (!list.ready) return null;
    if (!list.filtered) {
      return (
        <EmptyState
          icon="swap-vertical"
          text={`Aucune opération en ${monthName(month)}`}
          action="Ajouter"
          onAction={() => navigation.navigate('OperationForm')}
        />
      );
    }
    return (
      <EmptyState
        icon="search"
        text={
          search?.trim()
            ? `Aucune opération ne correspond à «\u00a0${search.trim()}\u00a0».`
            : 'Aucune opération ne correspond à ces filtres.'
        }
        action="Effacer les filtres"
        onAction={list.clear}
      />
    );
  };

  const header = (
    <>
      {searching && (
        <SearchBar value={search ?? ''} onChange={list.setSearch} onClose={() => list.setSearch(null)} />
      )}
      {!searching && (
        <View style={styles.period}>
          <MonthPicker month={month} onChange={list.setMonth} />
          {pending && <PeriodSummarySkeleton />}
          {list.ready && <PeriodSummary {...list.totals} />}
        </View>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chips}
        contentContainerStyle={styles.chipsRow}
      >
        {TYPES.map(({ value, label }) => (
          <FilterChip
            key={label}
            label={label}
            selected={value === list.type}
            onPress={() => list.setType(value)}
          />
        ))}
      </ScrollView>
      {list.truncated && (
        <Note icon="warning" color="warning">
          {`Seules vos ${formatAmount(HISTORY_LIMIT)} dernières opérations sont chargées\u00a0: les totaux plus anciens sont incomplets.`}
        </Note>
      )}
      {pending && (
        <Card>
          <ListSkeleton count={6} />
        </Card>
      )}
    </>
  );

  const emptyState = empty();
  return (
    <Screen tab>
      <Header title="Opérations">
        <IconButton icon="search" label="Rechercher" onPress={() => list.setSearch(searching ? null : '')} />
      </Header>
      <Banner
        variant="error"
        text={list.error}
        action="Réessayer"
        onAction={list.refresh}
        busy={list.refreshing}
      />
      <OperationSections
        sections={list.sections}
        onOpen={open}
        header={header}
        empty={emptyState && <Card>{emptyState}</Card>}
        refreshing={list.refreshing}
        onRefresh={list.refresh}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  period: { gap: 16 },
  // La rangée défile jusqu'aux bords de l'écran
  chips: { marginHorizontal: -GUTTER, flexGrow: 0 },
  chipsRow: { gap: 8, paddingHorizontal: GUTTER },
});
