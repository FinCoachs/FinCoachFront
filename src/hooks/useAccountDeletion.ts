import { useState } from 'react';
import { useAuth, useUser } from '../context/AuthContext';
import { getErrorMessage, getErrorStatus, hasFieldError, isRouteMissing } from '../services/api';
import { logError } from '../services/logger';

const KEPT = 'Votre compte n’a pas été supprimé.';

const describe = (e: unknown) => {
  if (isRouteMissing(e)) return `La suppression n’est pas encore possible depuis l’application. ${KEPT}`;
  if (hasFieldError(e, 'token')) return `Ce compte Google n’est pas celui de votre compte FinCoach. ${KEPT}`;
  // Sans réponse, la demande a pu aboutir : ne rien affirmer
  if (!getErrorStatus(e)) return 'Le service n’a pas répondu. Vérifiez votre connexion, puis réessayez.';
  return getErrorMessage(e, `Le service ne répond pas. ${KEPT}`);
};

/** Dernière étape d'une suppression : la personne prouve que c'est elle. */
export const useAccountDeletion = (getGoogleToken: () => Promise<string | null>) => {
  const { deleteAccount } = useAuth();
  const withGoogle = useUser().hasPassword === false;
  const [password, setPassword] = useState('');
  const [refused, setRefused] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  /** Null si la personne a fermé la fenêtre de Google. */
  const readProof = async () => {
    if (!withGoogle) return { password };
    const token = await getGoogleToken();
    return token ? { token } : null;
  };

  const confirm = async () => {
    if (busy || (!withGoogle && !password)) return;
    setBusy(true);
    setRefused('');
    setError('');
    const proof = await readProof().catch((e: unknown) => {
      logError('google', e);
      setError(`Impossible de confirmer avec Google. ${KEPT}`);
      return null;
    });
    if (proof) {
      try {
        await deleteAccount(proof);
        return; // la session est fermée : l'écran final a pris la place
      } catch (e) {
        logError('deletion', e);
        if (hasFieldError(e, 'password')) setRefused('Mot de passe incorrect. Vérifiez-le.');
        else setError(describe(e));
      }
    }
    setBusy(false);
  };

  return {
    withGoogle,
    password,
    setPassword: (value: string) => {
      setPassword(value);
      setRefused('');
    },
    refused,
    error,
    busy,
    confirm,
  };
};
