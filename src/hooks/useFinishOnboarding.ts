import { useState } from 'react';
import { DEFAULT_CATEGORIES } from '../constants/categories';
import { useAuth } from '../context/AuthContext';
import { useCategories } from '../context/CategoriesContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { categoriesApi } from '../services/resources';
import type { CategoryFields } from '../types';
import { sameName } from '../utils/text';

export const START_CATEGORIES: CategoryFields[] = DEFAULT_CATEGORIES.map(({ name, ...look }) => ({
  ...look,
  libelle: name,
  plafond: null,
}));

/** Fin des premiers pas : crée les catégories choisies, puis ouvre l'application. */
export const useFinishOnboarding = () => {
  const { finishOnboarding } = useAuth();
  const { addCategory } = useCategories();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const finish = async (chosen = START_CATEGORIES) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      // Un nouvel essai, ou une application relancée, ne recrée pas ce qui existe
      const existing = await categoriesApi.list();
      for (const fields of chosen) {
        if (!existing.some((c) => sameName(c.libelle, fields.libelle))) await addCategory(fields);
      }
      await finishOnboarding();
    } catch (e) {
      logError('onboarding', e);
      setError(getErrorMessage(e, 'Le service ne répond pas. Vos choix sont conservés.'));
      setBusy(false);
    }
  };

  return { finish, busy, error };
};
