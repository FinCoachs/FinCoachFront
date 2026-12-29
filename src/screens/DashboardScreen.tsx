import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { AddAccountSheet } from '../components/dashboard/AddAccountSheet';
import { AdviceCard } from '../components/dashboard/AdviceCard';
import { BalanceSkeleton, BalanceSummary } from '../components/dashboard/BalanceSummary';
import { FirstSteps } from '../components/dashboard/FirstSteps';
import { HomeHeader } from '../components/dashboard/HomeHeader';
import { RemainingCard, RemainingSkeleton } from '../components/dashboard/RemainingCard';
import { GUTTER, RADIUS } from '../constants/theme';
import { useDashboard } from '../hooks/useDashboard';
import type { TabProps } from '../navigation/types';
import { AccountCard } from '../ui/AccountCard';
import { Banner } from '../ui/Banner';
import { BudgetRow } from '../ui/BudgetRow';
import { Card, Rows } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { OperationList } from '../ui/OperationList';
import { Body, Screen, Section } from '../ui/Screen';
import { ListSkeleton, Skeleton } from '../ui/Skeleton';
import { TextButton } from '../ui/TextButton';
import { monthName } from '../utils/date';

export const DashboardScreen = ({ navigation }: TabProps<'Home'>) => {
  const [addingAccount, setAddingAccount] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { reload, ...home } = useDashboard();

  // Sans effet si les données ont moins de 30 s (voir useRemoteList)
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const refresh = async () => {
    setRefreshing(true);
    await reload({ force: true });
    setRefreshing(false);
  };

  const openAccounts = () => navigation.navigate('Accounts');
  const openBudgets = () => navigation.navigate('Budgets');
  const openOperations = () => navigation.navigate('Operations');
  const addOperation = () => navigation.navigate('OperationForm');

  const steps = useMemo(
    () => [
      { label: 'Ajouter un compte', done: home.hasAccount, onPress: () => setAddingAccount(true) },
      {
        label: 'Enregistrer une opération',
        done: home.hasOperation,
        onPress: () => navigation.navigate('OperationForm'),
      },
      { label: 'Fixer un plafond', done: home.hasBudget, onPress: () => navigation.navigate('Budgets') },
    ],
    [home.hasAccount, home.hasOperation, home.hasBudget, navigation],
  );
  const firstSteps = home.ready && <FirstSteps steps={steps} />;

  return (
    <Screen tab>
      <HomeHeader
        onProfile={() => navigation.navigate('Profile')}
        onAlerts={() => navigation.navigate('Alerts')}
      />
      <Banner variant="error" text={home.error} action="Réessayer" onAction={refresh} busy={refreshing} />

      <Body refreshing={refreshing} onRefresh={refresh}>
        {!home.hasAccount && firstSteps}

        <View style={styles.summary}>
          {home.summaryPending && <BalanceSkeleton />}
          {home.accountsReady && !home.summaryPending && (
            <BalanceSummary
              balance={home.balance}
              movements={home.movements}
              onPress={() => navigation.navigate('Reports')}
            />
          )}
          {home.budgetsPending && <RemainingSkeleton />}
          {home.hasBudget && <RemainingCard budgets={home.budgets} onPress={openBudgets} />}
        </View>

        {home.hasAccount && firstSteps}

        {home.budgetsPending && (
          <Section title="À surveiller">
            <ListSkeleton count={3} budget />
          </Section>
        )}
        {home.hasBudget && (
          <Section title="À surveiller">
            <Card>
              <Rows>
                {home.watched.map((budget) => (
                  <BudgetRow key={budget.id} budget={budget} onPress={openBudgets} />
                ))}
              </Rows>
            </Card>
          </Section>
        )}

        <Section
          title="Mes comptes"
          action={
            home.hasAccount && (
              <TextButton
                label="Voir tout"
                flush
                accessibilityLabel="Voir tous mes comptes"
                onPress={openAccounts}
              />
            )
          }
        >
          {home.hasAccount && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.accounts}
              contentContainerStyle={styles.accountsRow}
            >
              {home.accounts.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onPress={() => navigation.navigate('Account', { id: account.id })}
                />
              ))}
            </ScrollView>
          )}
          {home.accountsPending && (
            <View style={styles.accountsSkeleton}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} width={148} height={96} radius={RADIUS.card} />
              ))}
            </View>
          )}
          {home.accountsReady && !home.hasAccount && (
            <Card>
              <EmptyState
                icon="card"
                text="Aucun compte. Ajoutez-en un pour commencer à suivre vos opérations."
              />
            </Card>
          )}
        </Section>

        {home.advice && (
          <Section title="Conseil">
            <AdviceCard budget={home.advice} onPress={openBudgets} />
          </Section>
        )}

        {(home.hasAccount || home.operationsPending) && (
          <Section
            title="Opérations récentes"
            action={
              home.hasOperation && (
                <TextButton
                  label="Voir tout"
                  flush
                  accessibilityLabel="Voir toutes les opérations"
                  onPress={openOperations}
                />
              )
            }
          >
            {home.operationsPending && <ListSkeleton />}
            {home.hasOperation && (
              <OperationList
                sections={home.recent}
                onOpen={({ id }) => navigation.navigate('Operation', { id })}
              />
            )}
            {home.operationsReady && !home.hasOperation && (
              <Card>
                <EmptyState
                  icon="swap-vertical"
                  text={`Aucune opération en ${monthName(new Date())}`}
                  action="Ajouter une opération"
                  onAction={addOperation}
                />
              </Card>
            )}
            {!!home.operationsError && (
              <Card>
                <EmptyState
                  icon="alert-circle"
                  text={home.operationsError}
                  action="Réessayer"
                  onAction={refresh}
                />
              </Card>
            )}
          </Section>
        )}
      </Body>

      <AddAccountSheet visible={addingAccount} onClose={() => setAddingAccount(false)} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  summary: { gap: 24 },
  // La rangée va jusqu'aux bords de l'écran, ombres comprises
  accounts: { marginHorizontal: -GUTTER, marginVertical: -4 },
  accountsRow: { gap: 12, paddingHorizontal: GUTTER, paddingVertical: 4 },
  accountsSkeleton: { flexDirection: 'row', gap: 12, marginRight: -GUTTER, overflow: 'hidden' },
});
