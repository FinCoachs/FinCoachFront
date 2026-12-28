import { GOOGLE_WEB_CLIENT_ID } from '../config';
import { logError } from '../services/logger';
import { useGoogleSession } from './useGoogleSession';

const getAccessToken = async () => {
  // Chargé à la demande : le module natif n'existe pas dans Expo Go
  const { GoogleSignin } =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('@react-native-google-signin/google-signin') as typeof import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

  const result = await GoogleSignin.signIn();
  if (result.type !== 'success') return null;

  const { accessToken } = await GoogleSignin.getTokens();
  // Oublie le compte sur l'appareil : le prochain utilisateur choisira le sien
  GoogleSignin.signOut().catch((e) => logError('google', e));
  return accessToken;
};

export const useGoogleAuth = () => ({ ...useGoogleSession(getAccessToken), available: true });
