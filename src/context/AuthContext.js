import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setUnauthorizedHandler } from '../services/api';
import { logError } from '../services/logger';
import { unregisterFromPush } from '../services/push';
import { authApi } from '../services/resources';
import { STORAGE_KEYS, clearSessionStorage, purgeLegacySms, readJson, removeKeys, writeJson } from '../services/storage';
import { clearToken, getToken, setToken } from '../services/tokenStorage';

export const AUTH_STATUS = {
  LOADING:     'loading',
  UNREACHABLE: 'unreachable', // jeton présent, mais serveur injoignable
  SIGNED_OUT:  'signedOut',
  ONBOARDING:  'onboarding',  // compte créé, profil financier à compléter
  SIGNED_IN:   'signedIn',
};

const AuthContext = createContext(null);

const toUser = (data) => ({
  id:         data.id,
  email:      data.email || '',
  fullName:   data.name  || '',
  hasProfile: Boolean(data.profil),
});

const SIGNED_OUT = { status: AUTH_STATUS.SIGNED_OUT, user: null, notice: '' };

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState({ status: AUTH_STATUS.LOADING, user: null, notice: '' });

  const endSession = useCallback(async (notice = '') => {
    await clearToken();
    await clearSessionStorage();
    setSession({ ...SIGNED_OUT, notice });
  }, []);

  const restore = useCallback(async () => {
    setSession((prev) => ({ ...prev, status: AUTH_STATUS.LOADING }));
    if (!(await getToken())) {
      setSession(SIGNED_OUT);
      return;
    }
    try {
      const user    = toUser(await authApi.me());
      const pending = (await readJson(STORAGE_KEYS.ONBOARDING)) === user.id;
      setSession({ status: pending ? AUTH_STATUS.ONBOARDING : AUTH_STATUS.SIGNED_IN, user, notice: '' });
    } catch (e) {
      logError('auth', e);
      // Un 401 a déjà fermé la session. Toute autre panne ne prouve pas que le
      // jeton est invalide : on le garde et on propose de réessayer.
      if (e.response?.status !== 401) {
        setSession({ status: AUTH_STATUS.UNREACHABLE, user: null, notice: '' });
      }
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      unregisterFromPush();
      endSession('Votre session a expiré. Reconnectez-vous.');
    });
    purgeLegacySms();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture asynchrone de la session au démarrage
    restore();
    return () => setUnauthorizedHandler(null);
  }, [endSession, restore]);

  const signIn = useCallback(async ({ token, user }, { onboarding = false } = {}) => {
    if (!token || !user) throw new Error('Réponse de connexion incomplète');
    const nextUser = toUser(user);
    await setToken(token);
    if (onboarding) await writeJson(STORAGE_KEYS.ONBOARDING, nextUser.id);
    setSession({
      status: onboarding ? AUTH_STATUS.ONBOARDING : AUTH_STATUS.SIGNED_IN,
      user:   nextUser,
      notice: '',
    });
  }, []);

  const finishOnboarding = useCallback(async () => {
    await removeKeys(STORAGE_KEYS.ONBOARDING);
    setSession((prev) => ({ ...prev, status: AUTH_STATUS.SIGNED_IN }));
  }, []);

  const signOut = useCallback(async () => {
    // Démonte tout de suite les écrans et les données de l'utilisateur
    setSession((prev) => ({ ...prev, status: AUTH_STATUS.LOADING }));
    await unregisterFromPush();
    try {
      await authApi.logout(); // révoque le jeton côté serveur
    } catch (e) {
      logError('auth', e);
    }
    await endSession();
  }, [endSession]);

  const updateUser = useCallback((data) => {
    setSession((prev) => ({ ...prev, user: toUser(data) }));
  }, []);

  const value = useMemo(() => {
    const firstName = session.user?.fullName.trim().split(/\s+/)[0] ?? '';
    return {
      ...session,
      firstName,
      initial: firstName.charAt(0).toUpperCase() || '?',
      restore, signIn, signOut, finishOnboarding, updateUser,
    };
  }, [session, restore, signIn, signOut, finishOnboarding, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
