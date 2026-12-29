import { useState } from 'react';
import { useAuth, useUser } from '../context/AuthContext';
import { getErrorMessage, hasFieldError } from '../services/api';
import { logError } from '../services/logger';
import { type ApiUser, authApi } from '../services/resources';
import { useToast } from '../ui/Toast';
import { emailError } from '../utils/validation';
import { useCodeStep } from './useCodeStep';

const UNREACHABLE = 'Le service ne répond pas. Réessayez dans un instant.';

/** Où en est le changement d'adresse : mot de passe à confirmer, puis code reçu à la nouvelle. */
type EmailStep = 'password' | 'code' | null;

/** Nom et adresse du compte. L'ancienne adresse reste active jusqu'à la vérification de la nouvelle. */
export const useProfileInfo = () => {
  const user = useUser();
  const { updateUser } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [emailStep, setEmailStep] = useState<EmailStep>(null);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  /** Adresse refusée par le serveur parce qu'elle a déjà un compte. */
  const [takenEmail, setTakenEmail] = useState('');

  const nameChanged = name.trim() !== user.fullName;
  const emailChanged = email !== user.email;
  const taken = !!takenEmail && email === takenEmail;
  const errors = {
    name: name.trim() ? undefined : 'Indiquez votre nom complet.',
    email: taken ? 'Un autre compte utilise déjà cette adresse. Vérifiez-la.' : emailError(email),
  };

  /** Montre l'erreur au bon endroit. Vrai si l'action a réussi. */
  const run = async (action: () => Promise<void>, onError = setError) => {
    if (saving) return false;
    setSaving(true);
    setError('');
    setPasswordError('');
    try {
      await action();
      return true;
    } catch (e) {
      logError('profile', e);
      if (hasFieldError(e, 'email')) {
        setTakenEmail(email);
        setEmailStep(null);
      } else if (hasFieldError(e, 'password')) {
        setPasswordError('Mot de passe incorrect. Vérifiez-le.');
      } else {
        onError(getErrorMessage(e, UNREACHABLE));
      }
      return false;
    } finally {
      setSaving(false);
    }
  };

  const onEmailVerified = async (data: ApiUser) => {
    updateUser(data);
    setEmailStep(null);
    showToast({ text: 'Adresse modifiée.' });
    // Le nom modifié en même temps attendait que l'adresse soit vérifiée
    if (nameChanged) await run(async () => updateUser(await authApi.updateInfo({ name: name.trim() })));
  };

  const code = useCodeStep({
    send: authApi.sendEmailCode,
    verify: authApi.verifyEmail,
    onVerified: onEmailVerified,
  });

  const save = async () => {
    setChecked(true);
    if (errors.name || errors.email) return;
    if (emailChanged && user.canVerifyEmail) {
      // Compte ouvert avec Google : le code envoyé suffit
      if (user.hasPassword === false) return void (await askCode(''));
      setPasswordError('');
      setEmailStep('password');
      return;
    }
    const saved = await run(async () =>
      updateUser(await authApi.updateInfo({ name: name.trim(), ...(emailChanged && { email }) })),
    );
    if (saved) showToast({ text: 'Modifications enregistrées.' });
  };

  const askCode = (password: string) =>
    run(
      async () => {
        await authApi.changeEmail({ email, password });
        code.restart();
        setEmailStep('code');
      },
      user.hasPassword === false ? setError : setPasswordError,
    );

  return {
    name,
    setName,
    email,
    setEmail,
    errors: { name: checked ? errors.name : undefined, email: checked ? errors.email : undefined },
    emailHelp:
      emailChanged && user.canVerifyEmail
        ? 'L’ancienne adresse reste active jusqu’à la vérification.'
        : undefined,
    changed: nameChanged || emailChanged,
    saving,
    error,
    save,
    emailStep,
    backToForm: () => setEmailStep(null),
    askCode,
    passwordError,
    clearPasswordError: () => setPasswordError(''),
    code,
  };
};
