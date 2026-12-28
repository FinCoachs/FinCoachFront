import * as Sentry from '@sentry/react-native';
import * as Updates from 'expo-updates';
import { SENTRY_DSN } from '../config';

/**
 * Ne garde d'un rapport que l'erreur, l'appareil et la version de l'application.
 * L'application manipule des données bancaires : rien de ce que voit ou saisit
 * l'utilisateur ne doit partir, même si une bibliothèque l'ajoutait.
 */
export const sanitizeEvent = (event: Sentry.ErrorEvent): Sentry.ErrorEvent => {
  const {
    user: _user,
    request: _request,
    breadcrumbs: _breadcrumbs,
    extra: _extra,
    server_name: _name,
    ...rest
  } = event;
  return rest;
};

/** À appeler avant le premier rendu. Sans effet en développement ou sans EXPO_PUBLIC_SENTRY_DSN. */
export const initCrashReporter = () => {
  if (__DEV__ || !SENTRY_DSN) return;
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: Updates.channel || 'production', // sépare les builds de test
    sendDefaultPii: false,
    attachScreenshot: false,
    attachViewHierarchy: false,
    enableCaptureFailedRequests: false,
    // Le fil d'Ariane contiendrait les adresses appelées et les textes touchés
    beforeBreadcrumb: () => null,
    beforeSend: sanitizeEvent,
  });
};

/** Signale une erreur inattendue. Sans effet tant que `initCrashReporter` n'a rien activé. */
export const reportError = (scope: string, error: unknown) => {
  Sentry.captureException(error, { tags: { scope } });
};
