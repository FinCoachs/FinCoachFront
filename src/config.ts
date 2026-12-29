import Constants from 'expo-constants';

// Les accès process.env.EXPO_PUBLIC_* doivent rester statiques : Expo les remplace au build.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://fincoachback.onrender.com/api').replace(
  /\/+$/,
  '',
);

export const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
  '145675409082-qggvknjd865r3gpvlrimig1ioqhu8s2s.apps.googleusercontent.com';

export const TERMS_URL = process.env.EXPO_PUBLIC_TERMS_URL || '';
export const PRIVACY_URL = process.env.EXPO_PUBLIC_PRIVACY_URL || '';
export const LEGAL_NOTICE_URL = process.env.EXPO_PUBLIC_LEGAL_NOTICE_URL || '';

/** Clé publique d'envoi des rapports de plantage. Vide : aucun rapport. */
export const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN || '';

export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

export const EAS_PROJECT_ID =
  Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId ?? null;
