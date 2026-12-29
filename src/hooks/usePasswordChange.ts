import { useState } from 'react';
import { useAuth, useUser } from '../context/AuthContext';
import { getErrorMessage, getErrorStatus, hasFieldError } from '../services/api';
import { logError } from '../services/logger';
import { authApi } from '../services/resources';
import { useToast } from '../ui/Toast';
import { passwordError } from '../utils/validation';

/** Modifier le mot de passe, ou en définir un pour un compte créé avec Google. */
export const usePasswordChange = (onDone: () => void) => {
  const user = useUser();
  const { updateUser } = useAuth();
  const { showToast } = useToast();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refused, setRefused] = useState('');
  const [error, setError] = useState('');

  const defining = user.hasPassword === false;
  // Le serveur actuel ne dit pas si un compte lié à Google a aussi un mot de passe
  const optional = user.hasPassword === undefined && !!user.photo;
  const missing = !defining && !optional && !current ? 'Indiquez votre mot de passe actuel.' : undefined;

  const save = async () => {
    setChecked(true);
    if (saving || missing || passwordError(password)) return;
    setSaving(true);
    setRefused('');
    setError('');
    try {
      await authApi.updatePassword({
        ...(!defining && { current_password: current }),
        password,
        // Un seul champ, avec un bouton pour le relire : l'API attend quand même les deux
        password_confirmation: password,
      });
      if (defining) updateUser(await authApi.me());
      showToast({ text: defining ? 'Mot de passe défini.' : 'Mot de passe modifié.' });
      onDone();
    } catch (e) {
      logError('password', e);
      if (hasFieldError(e, 'current_password')) setRefused('Indiquez votre mot de passe actuel.');
      // Le nouveau est déjà vérifié : l'API ne peut refuser que l'actuel
      else if (getErrorStatus(e) === 422) setRefused('Mot de passe incorrect. Vérifiez-le.');
      else setError(getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'));
      setSaving(false);
    }
  };

  return {
    defining,
    optional,
    current,
    setCurrent: (value: string) => {
      setCurrent(value);
      setRefused('');
    },
    password,
    setPassword,
    errors: {
      current: refused || (checked ? missing : undefined),
      password: checked ? passwordError(password) : undefined,
    },
    saving,
    error,
    save,
  };
};
