import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheet } from '../components';
import { EditCategory } from '../components/EditCategory';
import { CategoryHead } from '../components/budgets/CategoryHead';
import { TX_TYPE } from '../constants/transactions';
import { useCategories } from '../context/CategoriesContext';
import { useTransactions } from '../context/TransactionsContext';
import { useClosingCopy } from '../hooks/useClosingCopy';
import type { StackProps } from '../navigation/types';
import type { Category, Transaction } from '../types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Header } from '../ui/Header';
import { IconButton } from '../ui/IconButton';
import { LimitBars } from '../ui/LimitBars';
import { OperationList } from '../ui/OperationList';
import { Body, Footer, Screen, Section } from '../ui/Screen';
import { ListSkeleton, Skeleton } from '../ui/Skeleton';
import { hasLimit, inMonthOf } from '../utils/budget';
import { isIncomeCategory, monthlyTotals, operationsIn } from '../utils/categoryHistory';
import { monthName, shortMonth } from '../utils/date';
import { capitalize } from '../utils/format';
import { groupByDay } from '../utils/transactions';

const MONTHS = 6;

type DetailProps = { category: Category; onSetLimit: () => void; onOpen: (tx: Transaction) => void };

const Detail = ({ category, onSetLimit, onOpen }: DetailProps) => {
  const { transactions } = useTransactions();
  const operations = useMemo(() => operationsIn(category, transactions), [category, transactions]);
  const months = useMemo(() => monthlyTotals(category, operations, MONTHS), [category, operations]);
  const sections = useMemo(() => groupByDay(inMonthOf(operations, new Date())), [operations]);
  const month = monthName(new Date());

  return (
    <>
      <CategoryHead category={category} total={months[MONTHS - 1].total} onSetLimit={onSetLimit} />
      <Section title={`${MONTHS} derniers mois`}>
        <Card style={styles.chart}>
          <LimitBars
            bars={months.map((m) => ({ label: capitalize(shortMonth(m.month)), value: m.total }))}
            limit={hasLimit(category) ? category.plafond : 0}
          />
        </Card>
      </Section>
      <Section title={`Opérations de ${month}`}>
        {sections.length > 0 ? (
          <OperationList sections={sections} onOpen={onOpen} />
        ) : (
          <Card>
            <EmptyState
              icon="swap-vertical"
              text={isIncomeCategory(category) ? `Aucun revenu en ${month}` : `Aucune dépense en ${month}`}
            />
          </Card>
        )}
      </Section>
    </>
  );
};

export const CategoryScreen = ({ navigation, route }: StackProps<'Category'>) => {
  const { categories, ...categoriesCtx } = useCategories();
  const operationsCtx = useTransactions();
  const { id } = route.params;
  const { shown: category, markClosing } = useClosingCopy(categories.find((c) => c.id === id));
  const [editing, setEditing] = useState(false);

  const ready = categoriesCtx.ready && operationsCtx.ready;
  const error = categoriesCtx.error || operationsCtx.error;
  const retry = () => {
    categoriesCtx.reload({ force: true });
    operationsCtx.reload({ force: true });
  };
  const income = !!category && isIncomeCategory(category);

  return (
    <Screen
      footer={
        category && (
          <Footer raised>
            <Button
              label={income ? 'Ajouter un revenu' : 'Ajouter une dépense'}
              onPress={() =>
                navigation.navigate('OperationForm', {
                  type: income ? TX_TYPE.INCOME : TX_TYPE.EXPENSE,
                  categoryId: id,
                })
              }
            />
          </Footer>
        )
      }
    >
      <Header title={category?.libelle ?? 'Catégorie'} onBack={() => navigation.goBack()}>
        {category && (
          <IconButton icon="create" label="Modifier la catégorie" onPress={() => setEditing(true)} />
        )}
      </Header>
      <Banner variant="error" text={error} action="Réessayer" onAction={retry} />
      <Body>
        {!ready && !error && (
          <>
            <View style={styles.skeleton}>
              <Skeleton width={40} height={40} />
              <Skeleton width={200} height={32} />
              <Skeleton height={8} />
            </View>
            <Skeleton height={200} />
            <ListSkeleton count={3} />
          </>
        )}
        {ready && category && (
          <Detail
            category={category}
            onSetLimit={() => setEditing(true)}
            onOpen={(tx) => navigation.navigate('Operation', { id: tx.id })}
          />
        )}
        {ready && !category && <EmptyState icon="pie-chart" text="Cette catégorie n’existe plus." />}
      </Body>

      <BottomSheet visible={editing} title="Modifier la catégorie" onClose={() => setEditing(false)}>
        {category && (
          <EditCategory
            category={category}
            onDone={() => setEditing(false)}
            onDelete={markClosing}
            onDeleted={() => navigation.goBack()}
          />
        )}
      </BottomSheet>
    </Screen>
  );
};

const styles = StyleSheet.create({
  chart: { paddingVertical: 16 },
  skeleton: { gap: 12 },
});
