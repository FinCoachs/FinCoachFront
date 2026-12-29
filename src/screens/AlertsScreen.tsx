import { useCallback, useEffect, useState } from 'react';
import { AlertRow } from '../components/alerts/AlertRow';
import { useCategories } from '../context/CategoriesContext';
import { useNotifications } from '../context/NotificationContext';
import type { StackProps } from '../navigation/types';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { Banner } from '../ui/Banner';
import { Card, Rows } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Header } from '../ui/Header';
import { Body, Screen, Section } from '../ui/Screen';
import { ListSkeleton } from '../ui/Skeleton';
import { TextButton } from '../ui/TextButton';
import { useToast } from '../ui/Toast';
import type { Alert } from '../utils/alerts';

export const AlertsScreen = ({ navigation }: StackProps<'Alerts'>) => {
  const { alerts, loading, error, unreadCount, loadAlerts, markRead, markAllRead } = useNotifications();
  const { categories } = useCategories();
  const { showToast } = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  }, [loadAlerts]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const open = (alert: Alert) => {
    if (!alert.read) markRead(alert.id);
    if (alert.kind === 'report') return navigation.navigate('Reports');
    if (alert.kind === 'advice') return navigation.navigate('Recommandations');
    if (alert.kind === 'other') return;
    const category = categories.find(
      ({ id, libelle }) => id === alert.categoryId || (!alert.categoryId && libelle === alert.categoryName),
    );
    if (category) navigation.navigate('Category', { id: category.id });
    // Catégorie supprimée ou renommée depuis
    else navigation.popTo('Main', { screen: 'Budgets' });
  };

  const readAll = () =>
    markAllRead().catch((e: unknown) => {
      logError('alerts', e);
      showToast({
        error: true,
        text: getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'),
      });
    });

  const group = (title: string, items: Alert[]) =>
    items.length > 0 && (
      <Section title={title}>
        <Card>
          <Rows>
            {items.map((alert) => (
              <AlertRow key={alert.id} alert={alert} onPress={() => open(alert)} />
            ))}
          </Rows>
        </Card>
      </Section>
    );

  return (
    <Screen>
      <Header title="Alertes" onBack={() => navigation.goBack()}>
        {unreadCount > 0 && <TextButton label="Tout marquer comme lu" onPress={readAll} />}
      </Header>
      <Banner variant="error" text={error} action="Réessayer" onAction={refresh} busy={refreshing} />
      <Body form refreshing={refreshing} onRefresh={refresh}>
        {loading && <ListSkeleton count={4} />}
        {!loading && !error && alerts.length === 0 && (
          <Card>
            <EmptyState icon="notifications" text="Aucune alerte. Vos alertes de budget s’afficheront ici." />
          </Card>
        )}
        {group(
          'Nouvelles',
          alerts.filter((a) => !a.read),
        )}
        {group(
          'Plus anciennes',
          alerts.filter((a) => a.read),
        )}
      </Body>
    </Screen>
  );
};
