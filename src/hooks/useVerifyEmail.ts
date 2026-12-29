import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, hasFieldError } from '../services/api';
import { logError } from '../services/logger';
import { type ApiUser, authApi } from '../services/resources';
import { emailError } from '../utils/validation';
import { useCodeStep } from './useCodeStep';

/** Le temps de lire « Adresse vérifiée ». */
const DONE_DELAY = 900;

/** Vérification de l'adresse du compte qui vient d'être créé. */
export const useVerifyEmail = () => {
  const { user, updateUser, confirmEmail } = useAuth();
  const [verified, setVerified] = useState<ApiUser | null>(null);
  const [saving, setSaving] = useState(false);
  const [addressError, setAddressError] = useState('');
  const step = useCodeStep({
    send: authApi.sendEmailCode,
    verify: authApi.verifyEmail,
    onVerified: setVerified,
  });

  useEffect(() => {
    if (!verified) return;
    const timer = setTimeout(() => confirmEmail(verified), DONE_DELAY);
    return () => clearTimeout(timer);
  }, [verified, confirmEmail]);

  /** Corrige l'adresse, puis y envoie un nouveau code. Vrai si l'adresse a changé. */
  const changeAddress = async (email: string) => {
    if (saving) return false;
    const invalid = emailError(email);
    setAddressError(invalid ?? '');
    if (invalid) return false;
    setSaving(true);
    try {
      updateUser(await authApi.updateInfo({ name: user?.fullName ?? '', email: email.trim() }));
      await step.resend();
      return true;
    } catch (e) {
      logError('email', e);
      setAddressError(
        hasFieldError(e, 'email')
          ? 'Cette adresse a déjà un compte.'
          : getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'),
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    email: user?.email ?? '',
    step,
    verified: !!verified,
    changeAddress,
    saving,
    addressError,
    clearAddressError: () => setAddressError(''),
  };
};
