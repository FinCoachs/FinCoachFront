import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getRetryDelay, hasFieldError } from '../services/api';
import { logError } from '../services/logger';
import { authApi } from '../services/resources';
import { waitLabel } from '../utils/format';
import { validateLogin } from '../utils/validation';
import { useCountdown } from './useCountdown';

/** Connexion par e-mail. Un refus ne dit pas lequel des deux champs est faux. */
export const useLogin = () => {
  const { signIn } = useAuth();
  const [values, setValues] = useState({ email: '', password: '' });
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refused, setRefused] = useState(false);
  const [failures, setFailures] = useState(0);
  const [error, setError] = useState('');
  const block = useCountdown();

  const missing = validateLogin(values);
  const blocked = block.left > 0;

  const submit = async () => {
    setChecked(true);
    if (saving || blocked || Object.keys(missing).length > 0) return;
    setSaving(true);
    setRefused(false);
    setError('');
    try {
      // En cas de succès, l'état de la session change et cet écran est démonté
      await signIn(await authApi.login(values.email, values.password));
    } catch (e) {
      logError('login', e);
      const delay = getRetryDelay(e);
      if (delay) block.start(delay * 1000);
      else if (hasFieldError(e, 'email')) {
        setRefused(true);
        setFailures((n) => n + 1);
      } else setError(getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'));
      setSaving(false);
    }
  };

  const passwordError = () => {
    if (blocked) return `Trop d’essais. Réessayez dans ${waitLabel(block.left)}.`;
    if (refused) return 'E-mail ou mot de passe incorrect.';
    return checked ? missing.password : undefined;
  };

  return {
    values,
    patch: (change: Partial<typeof values>) => {
      setValues((prev) => ({ ...prev, ...change }));
      setRefused(false);
    },
    errors: {
      email: checked && !refused && !blocked ? missing.email : undefined,
      password: passwordError(),
    },
    refused: refused && !blocked,
    /** Après deux refus, la personne s'est peut-être inscrite autrement. */
    doubtful: failures >= 2 && !blocked,
    blocked,
    saving,
    error,
    submit,
  };
};
