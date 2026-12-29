import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { navigationRef } from '../navigation/navigationRef';
import { getErrorMessage, isRouteMissing } from '../services/api';
import { logError } from '../services/logger';
import {
  clearBadge,
  consumeLaunchNotification,
  listenToNotifications,
  registerForPush,
} from '../services/push';
import { alertsApi } from '../services/resources';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';
import type { Id } from '../types';
import { type Alert, byNewest, toAlert } from '../utils/alerts';
import { AUTH_STATUS, useAuth } from './AuthContext';
import { createStrictContext } from './createStrictContext';

type NotificationValue = {
  /** De la plus récente à la plus ancienne. */
  alerts: Alert[];
  loading: boolean;
  error: string;
  unreadCount: number;
  loadAlerts: () => Promise<void>;
  markRead: (id: Id) => Promise<void>;
  /** Échoue si le serveur ne répond pas. */
  markAllRead: () => Promise<void>;
};

const [NotificationContextProvider, useNotificationValue] =
  createStrictContext<NotificationValue>('useNotifications');

const readOnDevice = () => readJson<Id[]>(STORAGE_KEYS.READ_ALERTS, []);

const openAlerts = () => {
  if (navigationRef.isReady()) navigationRef.navigate('Alerts');
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  // Pas de demande d'autorisation pendant les premiers pas
  const signedIn = useAuth().status === AUTH_STATUS.SIGNED_IN;
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAlerts = useCallback(async () => {
    try {
      const [list, readIds] = await Promise.all([alertsApi.list(), readOnDevice()]);
      setAlerts(list.map((alert) => toAlert(alert, readIds)).sort(byNewest));
      // Les alertes que le serveur ne renvoie plus n'ont pas à être retenues
      const kept = readIds.filter((id) => list.some((alert) => alert.id === id && !alert.lue));
      if (kept.length < readIds.length) await writeJson(STORAGE_KEYS.READ_ALERTS, kept);
      setError('');
    } catch (e) {
      logError('alerts', e);
      setError(getErrorMessage(e, 'Impossible de charger vos alertes.'));
    } finally {
      setLoading(false);
    }
  }, []);

  const markRead = useCallback(async (id: Id) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
    try {
      await alertsApi.markRead(id);
    } catch (e) {
      // Sans la route, ou sans réseau, la marque reste sur le téléphone
      if (!isRouteMissing(e)) logError('alerts', e);
      await writeJson(STORAGE_KEYS.READ_ALERTS, [...new Set([...(await readOnDevice()), id])]);
    }
  }, []);

  const markAllRead = useCallback(async () => {
    await alertsApi.markAllRead();
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
    await clearBadge();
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
      markRead,
      markAllRead,
      unreadCount: alerts.filter((a) => !a.read).length,
    }),
    [alerts, loading, error, loadAlerts, markRead, markAllRead],
  );

  return <NotificationContextProvider value={value}>{children}</NotificationContextProvider>;
};

export const useNotifications = useNotificationValue;
