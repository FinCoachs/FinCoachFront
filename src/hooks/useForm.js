import { useCallback, useState } from 'react';

/** Valeurs et erreurs d'un formulaire. Corriger un champ efface son erreur. */
export const useForm = (initialValues) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const setField = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }, []);

  const bind = (name) => ({
    value: values[name],
    onChangeText: (value) => setField(name, value),
    error: errors[name],
  });

  /** Affiche les erreurs et renvoie vrai si le formulaire est valide. */
  const check = (nextErrors) => {
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const reset = () => { setValues(initialValues); setErrors({}); };

  return { values, errors, setField, bind, check, reset };
};
