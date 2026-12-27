import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { navigationRef } from '../navigation/navigationRef';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { clearBadge, consumeLaunchNotification, listenToNotifications, registerForPush } from '../services/push';
import { alertsApi } from '../services/resources';

const NotificationContext = createContext(null);

const openAlerts = () => {
  if (navigationRef.isReady()) navigationRef.navigate('Alerts');
};

export const NotificationProvider = ({ children }) => {
  const [alerts,  setAlerts]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const loadAlerts = useCallback(async () => {
    try {
      setAlerts((await alertsApi.list()).data);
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

  // Ce provider n'est monté qu'une fois l'utilisateur connecté.
  useEffect(() => {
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
    return () => { stopListening(); appState.remove(); };
  }, [loadAlerts]);

  const value = useMemo(
    () => ({
      alerts, loading, error, loadAlerts, markAllRead,
      unreadCount: alerts.filter((a) => !a.lue).length,
    }),
    [alerts, loading, error, loadAlerts, markAllRead],
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotifications = () => useContext(NotificationContext);
