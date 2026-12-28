import { useCallback } from 'react';
import { Platform } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { GOOGLE_WEB_CLIENT_ID } from '../config';
import { useGoogleSession } from './useGoogleSession';

WebBrowser.maybeCompleteAuthSession();

// Version web. Un client Google « Web » refuse les redirections fincoach:// :
// Android passe par le module natif (useGoogleAuth.android.ts) et iOS n'est pas configuré.
export const useGoogleAuth = () => {
  const [request, , promptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_WEB_CLIENT_ID,
    redirectUri: AuthSession.makeRedirectUri(),
  });

  const getAccessToken = useCallback(async () => {
    const result = await promptAsync();
    if (result.type === 'error') throw new Error(result.error?.message ?? 'Erreur Google');
    if (result.type !== 'success') return null;
    if (!result.authentication?.accessToken) throw new Error('Jeton Google absent');
    return result.authentication.accessToken;
  }, [promptAsync]);

  return { ...useGoogleSession(getAccessToken), available: Platform.OS === 'web' && !!request };
};
