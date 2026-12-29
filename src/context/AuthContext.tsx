import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { getErrorStatus, setUnauthorizedHandler } from '../services/api';
import { clearExports } from '../services/exportFile';
import { clearLock } from '../services/lockStorage';
import { logError } from '../services/logger';
import { unregisterFromPush } from '../services/push';
import { type ApiSession, type ApiUser, type DeletionProof, authApi } from '../services/resources';
import {
  STORAGE_KEYS,
  clearSessionStorage,
  forgetImportedHashes,
  purgeLegacySms,
  readJson,
  removeKeys,
  writeJson,
} from '../services/storage';
import { clearToken, getToken, setToken } from '../services/tokenStorage';
import type { FinancialProfile, Id, User } from '../types';
import type { Consents } from '../utils/consents';
import { readProfile } from '../utils/financialProfile';
import { createStrictContext } from './createStrictContext';

export const AUTH_STATUS = {
  LOADING: 'loading',
  UNREACHABLE: 'unreachable', // jeton présent, mais serveur injoignable
  SIGNED_OUT: 'signedOut',
  UNVERIFIED: 'unverified', // compte créé, adresse e-mail à vérifier
  ONBOARDING: 'onboarding', // compte créé, profil financier à compléter
  SIGNED_IN: 'signedIn',
  DELETED: 'deleted', // compte supprimé : plus rien sur le téléphone, message final
} as const;

export type AuthStatus = (typeof AUTH_STATUS)[keyof typeof AUTH_STATUS];

type Session = {
  status: AuthStatus;
  user: User | null;
  /** Message affiché sur l'écran d'accueil, par exemple après une session expirée. */
  notice: string;
};

type AuthValue = Session & {
  firstName: string;
  initial: string;
  restore: () => Promise<void>;
  signIn: (session: ApiSession, options?: { onboarding?: boolean }) => Promise<void>;
  signOut: () => Promise<void>;
  /** Échoue sans rien changer si le serveur refuse. */
  deleteAccount: (proof: DeletionProof) => Promise<void>;
  /** Quitte le message final d'une suppression. */
  backToWelcome: () => void;
  /** L'adresse est vérifiée : passe à l'étape suivante. */
  confirmEmail: (data: ApiUser) => Promise<void>;
  finishOnboarding: () => Promise<void>;
  updateUser: (data: ApiUser) => void;
  saveProfile: (profile: FinancialProfile) => Promise<void>;
};

const [AuthContextProvider, useAuthValue] = createStrictContext<AuthValue>('useAuth');

const toConsents = (stored: ApiUser['consentements'] = {}): Consents =>
  Object.fromEntries(
    Object.entries(stored).map(([kind, { accorde, le }]) => [kind, { granted: accorde, at: le }]),
  );

const toUser = (data: ApiUser): User => ({
  id: data.id,
  email: data.email || '',
  fullName: data.name || '',
  photo: data.avatar?.startsWith('https://') ? data.avatar : null,
  profile: readProfile(data.profil),
  // Le serveur actuel ne vérifie pas les adresses et n'envoie pas ce champ
  emailVerified: data.email_verifie !== false,
  canVerifyEmail: data.email_verifie !== undefined,
  hasPassword: data.a_mot_de_passe,
  consents: toConsents(data.consentements),
});

/** Ce que la personne doit encore faire avant d'entrer dans l'application. */
const openStatus = (user: User, onboarding: boolean) => {
  if (!user.emailVerified) return AUTH_STATUS.UNVERIFIED;
  return onboarding ? AUTH_STATUS.ONBOARDING : AUTH_STATUS.SIGNED_IN;
};

const isOnboarding = async (user: User) =>
  (await readJson<Id | null>(STORAGE_KEYS.ONBOARDING, null)) === user.id;

const SIGNED_OUT: Session = { status: AUTH_STATUS.SIGNED_OUT, user: null, notice: '' };

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session>({ status: AUTH_STATUS.LOADING, user: null, notice: '' });

  const endSession = useCallback(async (notice = '', status: AuthStatus = AUTH_STATUS.SIGNED_OUT) => {
    await clearToken();
    await clearSessionStorage();
    clearExports();
    await clearLock();
    setSession({ status, user: null, notice });
  }, []);

  const restore = useCallback(async () => {
    setSession((prev) => ({ ...prev, status: AUTH_STATUS.LOADING }));
    if (!(await getToken())) {
      setSession(SIGNED_OUT);
      return;
    }
    try {
      const user = toUser(await authApi.me());
      setSession({ status: openStatus(user, await isOnboarding(user)), user, notice: '' });
    } catch (e) {
      logError('auth', e);
      // Un 401 a déjà fermé la session. Toute autre panne ne prouve pas que le
      // jeton est invalide : on le garde et on propose de réessayer.
      if (getErrorStatus(e) !== 401) {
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

  const signIn = useCallback<AuthValue['signIn']>(async ({ token, user }, { onboarding = false } = {}) => {
    if (!token || !user) throw new Error('Réponse de connexion incomplète');
    const nextUser = toUser(user);
    await setToken(token);
    if (onboarding) await writeJson(STORAGE_KEYS.ONBOARDING, nextUser.id);
    setSession({ status: openStatus(nextUser, onboarding), user: nextUser, notice: '' });
  }, []);

  const confirmEmail = useCallback(async (data: ApiUser) => {
    const user = toUser({ ...data, email_verifie: true });
    const status = openStatus(user, await isOnboarding(user));
    setSession({ status, user, notice: '' });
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

  const userId = session.user?.id;
  const deleteAccount = useCallback(
    async (proof: DeletionProof) => {
      await authApi.deleteAccount(proof);
      // Le jeton ne vaut plus rien : les requêtes en cours ne doivent pas annoncer une session expirée
      await clearToken();
      if (userId) await forgetImportedHashes(userId);
      await unregisterFromPush();
      await endSession('', AUTH_STATUS.DELETED);
    },
    [endSession, userId],
  );
  const backToWelcome = useCallback(() => setSession(SIGNED_OUT), []);

  const updateUser = useCallback((data: ApiUser) => {
    setSession((prev) => ({ ...prev, user: toUser(data) }));
  }, []);

  const saveProfile = useCallback(async (profile: FinancialProfile) => {
    await authApi.updateProfile(profile);
    setSession((prev) => ({ ...prev, user: prev.user && { ...prev.user, profile } }));
  }, []);

  const value = useMemo(() => {
    const firstName = session.user?.fullName.trim().split(/\s+/)[0] ?? '';
    return {
      ...session,
      firstName,
      initial: firstName.charAt(0).toUpperCase() || '?',
      restore,
      signIn,
      signOut,
      deleteAccount,
      backToWelcome,
      confirmEmail,
      finishOnboarding,
      updateUser,
      saveProfile,
    };
  }, [
    session,
    restore,
    signIn,
    signOut,
    deleteAccount,
    backToWelcome,
    confirmEmail,
    finishOnboarding,
    updateUser,
    saveProfile,
  ]);

  return <AuthContextProvider value={value}>{children}</AuthContextProvider>;
};

export const useAuth = useAuthValue;

/** Utilisateur connecté. Réservé aux écrans qui n'existent qu'une fois la session ouverte. */
export const useUser = () => {
  const { user } = useAuth();
  if (!user) throw new Error('useUser : aucune session ouverte');
  return user;
};
