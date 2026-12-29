import { useState } from 'react';
import { EMPTY_PROFILE, type QuestionKey } from '../constants/financialProfile';
import { useAuth, useUser } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import type { FinancialProfile } from '../types';
import { useToast } from '../ui/Toast';
import { answerCount } from '../utils/financialProfile';

/** Réponses du profil financier, modifiables une par une. */
export const useFinancialProfile = () => {
  const { profile } = useUser();
  const { saveProfile } = useAuth();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  /** Vrai si le serveur a enregistré. Sinon les anciennes réponses restent affichées. */
  const save = async (next: FinancialProfile, done: string) => {
    if (saving) return false;
    setSaving(true);
    setError('');
    try {
      await saveProfile(next);
      showToast({ text: done });
      return true;
    } catch (e) {
      logError('profile', e);
      setError(getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'));
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    profile,
    count: answerCount(profile),
    saving,
    /** Affichée dans le panneau, qui reste ouvert. */
    error,
    clearError: () => setError(''),
    answer: (key: QuestionKey, value: string) => save({ ...profile, [key]: value }, 'Réponse enregistrée.'),
    clear: () => save(EMPTY_PROFILE, 'Réponses effacées.'),
  };
};
