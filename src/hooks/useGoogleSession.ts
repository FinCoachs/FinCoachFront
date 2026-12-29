import { useCallback, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { authApi } from '../services/resources';

/**
 * Partie commune de la connexion Google : `getAccessToken` dépend de la
 * plateforme et renvoie null si l'utilisateur annule.
 *
 * Le backend (Socialite::userFromToken) attend un jeton d'accès, pas un idToken.
 */
export const useGoogleSession = (getAccessToken: () => Promise<string | null>) => {
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const signInWithGoogle = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const accessToken = await getAccessToken();
      if (accessToken) {
        const session = await authApi.google(accessToken);
        await signIn(session, { onboarding: !session.user.profil });
        return;
      }
    } catch (e) {
      logError('google', e);
      setError(getErrorMessage(e, 'Impossible de se connecter avec Google.'));
    }
    setLoading(false);
  }, [getAccessToken, signIn]);

  return { signInWithGoogle, getAccessToken, loading, error };
};
