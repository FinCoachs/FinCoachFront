import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { EAS_PROJECT_ID } from '../config';
import { logError } from './logger';
import { authApi } from './resources';

const IS_NATIVE = Platform.OS !== 'web';

if (IS_NATIVE) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

/** Demande la permission puis associe cet appareil au compte connecté. */
export const registerForPush = async () => {
  if (!IS_NATIVE || !Device.isDevice || !EAS_PROJECT_ID) return;
  try {
    // Android 13+ : le canal doit exister avant la demande de permission
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'FinCoach',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    let { granted } = await Notifications.getPermissionsAsync();
    if (!granted) ({ granted } = await Notifications.requestPermissionsAsync());
    if (!granted) return;

    const { data } = await Notifications.getExpoPushTokenAsync({ projectId: EAS_PROJECT_ID });
    await authApi.savePushToken(data);
  } catch (e) {
    logError('push', e);
  }
};

/**
 * Invalide le jeton push de l'appareil. L'API n'a pas de route pour l'oublier :
 * le rendre inutilisable évite que l'ancien compte continue de notifier.
 */
export const unregisterFromPush = async () => {
  if (!IS_NATIVE || !Device.isDevice) return;
  const timeout = new Promise((resolve) => setTimeout(resolve, 5_000));
  const cleanup = (async () => {
    try {
      await Notifications.setBadgeCountAsync(0);
      await Notifications.dismissAllNotificationsAsync();
      await Notifications.unregisterForNotificationsAsync();
    } catch (e) {
      logError('push', e);
    }
  })();
  await Promise.race([cleanup, timeout]);
};

export const clearBadge = async () => {
  if (IS_NATIVE) await Notifications.setBadgeCountAsync(0);
};

/** `onReceive` à la réception, `onOpen` quand l'utilisateur touche la notification. */
export const listenToNotifications = ({
  onReceive,
  onOpen,
}: {
  onReceive: () => void;
  onOpen: () => void;
}) => {
  if (!IS_NATIVE) return () => {};
  const received = Notifications.addNotificationReceivedListener(onReceive);
  const opened = Notifications.addNotificationResponseReceivedListener(onOpen);
  return () => {
    received.remove();
    opened.remove();
  };
};

/** Vrai si l'application a été ouverte par une notification ; ne répond vrai qu'une fois. */
export const consumeLaunchNotification = () => {
  if (!IS_NATIVE || !Notifications.getLastNotificationResponse()) return false;
  Notifications.clearLastNotificationResponse();
  return true;
};
