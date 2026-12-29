import { useState } from 'react';
import { LEGAL_PAGES } from '../constants/legal';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, hasFieldError } from '../services/api';
import { logError } from '../services/logger';
import { authApi } from '../services/resources';
import { type SignupValues, isEmail, validateSignup } from '../utils/validation';

const EMPTY: SignupValues = { fullName: '', email: '', password: '', acceptTerms: false };

/** Inscription. Les erreurs apparaissent à la validation, puis se corrigent en direct. */
export const useSignup = () => {
  const { signIn } = useAuth();
  const [values, setValues] = useState(EMPTY);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  /** Adresse refusée par le serveur parce qu'elle a déjà un compte. */
  const [takenEmail, setTakenEmail] = useState('');

  const errors = validateSignup(values, { termsRequired: LEGAL_PAGES.length > 0 });
  const taken = !!takenEmail && values.email.trim() === takenEmail;

  const submit = async () => {
    setChecked(true);
    if (saving || taken || Object.keys(errors).length > 0) return;
    const email = values.email.trim();
    setSaving(true);
    setError('');
    try {
      const session = await authApi.register({
        name: values.fullName.trim(),
        email,
        password: values.password,
        // Un seul champ, avec un bouton pour le relire : l'API attend quand même les deux
        password_confirmation: values.password,
      });
      // L'état de la session change et cet écran est démonté
      await signIn(session, { onboarding: true });
    } catch (e) {
      logError('signup', e);
      // Le format est déjà vérifié : l'API ne peut refuser que l'adresse déjà prise
      if (hasFieldError(e, 'email') && isEmail(email)) setTakenEmail(email);
      else setError(getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'));
      setSaving(false);
    }
  };

  return {
    values,
    patch: (change: Partial<SignupValues>) => setValues((prev) => ({ ...prev, ...change })),
    errors: {
      ...(checked ? errors : {}),
      ...(taken ? { email: 'Cette adresse a déjà un compte.' } : {}),
    },
    taken,
    typed: !!(values.fullName || values.email || values.password),
    saving,
    error,
    submit,
  };
};
