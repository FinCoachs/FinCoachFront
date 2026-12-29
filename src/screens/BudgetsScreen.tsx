import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheet, CategoryForm } from '../components';
import { EditCategory } from '../components/EditCategory';
import { BudgetSummary, BudgetSummarySkeleton } from '../components/budgets/BudgetSummary';
import { CategoryRow } from '../components/budgets/CategoryRow';
import { useCategories } from '../context/CategoriesContext';
import { useBudgets } from '../hooks/useBudgets';
import type { TabProps } from '../navigation/types';
import type { Category, Id } from '../types';
import { Banner } from '../ui/Banner';
import { BudgetRow } from '../ui/BudgetRow';
import { Button } from '../ui/Button';
import { Card, Rows } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Header } from '../ui/Header';
import { MonthPicker } from '../ui/MonthPicker';
import { Body, Screen, Section } from '../ui/Screen';
import { ListSkeleton } from '../ui/Skeleton';

export const BudgetsScreen = ({ navigation }: TabProps<'Budgets'>) => {
  const { addCategory } = useCategories();
  const { month, setMonth, current, budgets, unlimited, income, ...list } = useBudgets();
  const [sheet, setSheet] = useState<'create' | Category | null>(null); // ou la catégorie à modifier
  const closeSheet = () => setSheet(null);
  const open = (id: Id) => navigation.navigate('Category', { id });

  return (
    <Screen tab>
      <Header title="Budgets" />
      <Banner
        variant="error"
        text={list.error}
        action="Réessayer"
        onAction={list.refresh}
        busy={list.refreshing}
      />
      <Body refreshing={list.refreshing} onRefresh={list.refresh}>
        <View style={styles.summary}>
          <MonthPicker month={month} onChange={setMonth} />
          {list.pending && <BudgetSummarySkeleton />}
          {list.ready && budgets.length > 0 && <BudgetSummary budgets={budgets} current={current} />}
          {list.ready && budgets.length === 0 && (
            <Card>
              <EmptyState icon="pie-chart" text="Fixez un premier plafond pour suivre vos dépenses" />
            </Card>
          )}
        </View>
        {list.pending && <ListSkeleton count={4} budget />}

        {list.ready && budgets.length > 0 && (
          <Section title="Avec plafond">
            <Card>
              <Rows>
                {budgets.map((budget) => (
                  <BudgetRow
                    key={budget.id}
                    budget={budget}
                    detailed
                    current={current}
                    onPress={() => open(budget.id)}
                  />
                ))}
              </Rows>
            </Card>
          </Section>
        )}
        {list.ready && unlimited.length > 0 && (
          <Section title="Sans plafond">
            <Card>
              <Rows>
                {unlimited.map(({ category, total }) => (
                  <CategoryRow
                    key={category.id}
                    category={category}
                    total={total}
                    onPress={() => open(category.id)}
                    onSetLimit={current ? () => setSheet(category) : undefined}
                  />
                ))}
              </Rows>
            </Card>
          </Section>
        )}
        {list.ready && income.length > 0 && (
          <Section title="Revenus">
            <Card>
              <Rows>
                {income.map(({ category, total }) => (
                  <CategoryRow
                    key={category.id}
                    category={category}
                    total={total}
                    onPress={() => open(category.id)}
                  />
                ))}
              </Rows>
            </Card>
          </Section>
        )}
        {list.ready && current && (
          <Button
            label="Nouvelle catégorie"
            icon="add"
            variant="outline"
            onPress={() => setSheet('create')}
          />
        )}
      </Body>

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

const styles = StyleSheet.create({ summary: { gap: 16 } });
