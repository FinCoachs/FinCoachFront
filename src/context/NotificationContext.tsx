import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { navigationRef } from '../navigation/navigationRef';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import {
  clearBadge,
  consumeLaunchNotification,
  listenToNotifications,
  registerForPush,
} from '../services/push';
import { type ApiAlert, alertsApi } from '../services/resources';
import { AUTH_STATUS, useAuth } from './AuthContext';
import { createStrictContext } from './createStrictContext';

type NotificationValue = {
  alerts: ApiAlert[];
  loading: boolean;
  error: string;
  unreadCount: number;
  loadAlerts: () => Promise<void>;
  markAllRead: () => Promise<void>;
};

const [NotificationContextProvider, useNotificationValue] =
  createStrictContext<NotificationValue>('useNotifications');

const openAlerts = () => {
  if (navigationRef.isReady()) navigationRef.navigate('Alerts');
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  // Pas de demande d'autorisation pendant les premiers pas
  const signedIn = useAuth().status === AUTH_STATUS.SIGNED_IN;
  const [alerts, setAlerts] = useState<ApiAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAlerts = useCallback(async () => {
    try {
      setAlerts(await alertsApi.list());
      setError('');
    } catch (e) {
      logError('alerts', e);
      setError(getErrorMessage(e, 'Impossible de charger vos alertes.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      await alertsApi.markAllRead();
      setAlerts((prev) => prev.map((a) => ({ ...a, lue: true })));
      await clearBadge();
    } catch (e) {
      logError('alerts', e);
    }
  }, []);

  useEffect(() => {
    if (!signedIn) return;
    registerForPush();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'état ne change qu'après la réponse du serveur
    loadAlerts();
    if (consumeLaunchNotification()) openAlerts();

    const stopListening = listenToNotifications({
      onReceive: loadAlerts,
      onOpen: () => {
        loadAlerts();
        consumeLaunchNotification();
        openAlerts();
      },
    });
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') loadAlerts();
    });
    return () => {
      stopListening();
      appState.remove();
    };
  }, [loadAlerts, signedIn]);

  const value = useMemo(
    () => ({
      alerts,
      loading,
      error,
      loadAlerts,
      markAllRead,
      unreadCount: alerts.filter((a) => !a.lue).length,
    }),
    [alerts, loading, error, loadAlerts, markAllRead],
  );

  return <NotificationContextProvider value={value}>{children}</NotificationContextProvider>;
};

export const useNotifications = useNotificationValue;
