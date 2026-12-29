import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, hasFieldError, isRouteMissing } from '../services/api';
import { logError } from '../services/logger';
import { authApi } from '../services/resources';
import { emailError, passwordError } from '../utils/validation';
import { useCodeStep } from './useCodeStep';

export type ResetStep = 1 | 2 | 3;

const UNAVAILABLE = 'Le serveur ne peut pas encore envoyer de code. Rien n’a été envoyé.';

/** Mot de passe oublié : adresse, code reçu par e-mail, puis nouveau mot de passe. */
export const usePasswordReset = (knownEmail: string) => {
  const { signIn } = useAuth();
  const [step, setStep] = useState<ResetStep>(1);
  const [email, setEmail] = useState(knownEmail);
  const [password, setPassword] = useState('');
  /** Prouve que le code a été saisi. Vide une fois le mot de passe changé. */
  const [token, setToken] = useState('');
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const goTo = (next: ResetStep) => {
    setChecked(false);
    setError('');
    setStep(next);
  };

  const code = useCodeStep({
    send: () => authApi.sendResetCode(email),
    verify: (value) => authApi.verifyResetCode(email, value),
    onVerified: (result) => {
      setToken(result.token);
      goTo(3);
    },
  });

  /** Affiche l'erreur du champ, ou lance l'envoi. */
  const run = async (invalid: string | undefined, action: () => Promise<void>) => {
    setChecked(true);
    if (saving || invalid) return;
    setSaving(true);
    setError('');
    try {
      await action();
    } catch (e) {
      logError('reset', e);
      const expired = step === 3 && hasFieldError(e, 'email');
      if (expired) goTo(1);
      if (expired) setError('Ce code a expiré. Demandez-en un nouveau.');
      else if (isRouteMissing(e)) setError(UNAVAILABLE);
      else setError(getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'));
    }
    setSaving(false);
  };

  const askCode = () =>
    run(emailError(email), async () => {
      await authApi.sendResetCode(email);
      code.restart();
      goTo(2);
    });

  const savePassword = () =>
    run(passwordError(password), async () => {
      if (token) {
        await authApi.resetPassword({ token, email, password, password_confirmation: password });
        setToken(''); // si la connexion échoue, seule elle est à refaire
      }
      // Le serveur a fermé toutes les sessions : celle-ci sera la seule ouverte
      await signIn(await authApi.login(email, password));
    });

  return {
    step,
    code,
    email,
    setEmail,
    password,
    setPassword,
    errors: {
      email: checked ? emailError(email) : undefined,
      password: checked ? passwordError(password) : undefined,
    },
    saving,
    error,
    submit: step === 1 ? askCode : savePassword,
    changeAddress: () => goTo(1),
  };
};
