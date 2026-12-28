import { useCallback, useState } from 'react';

export type FormErrors<T> = Partial<Record<keyof T, string>>;

/** `''` devient `string`, `false` devient `boolean` : une valeur initiale n'est pas un type. */
type Widen<T> = { [K in keyof T]: T[K] extends string ? string : boolean };

type TextField<T> = { [K in keyof T]: T[K] extends string ? K : never }[keyof T];

/** Valeurs et erreurs d'un formulaire. Corriger un champ efface son erreur. */
export const useForm = <T extends Record<string, string | boolean>>(initialValues: T) => {
  const [values, setValues] = useState(initialValues as Widen<T>);
  const [errors, setErrors] = useState<FormErrors<T>>({});

  const setField = useCallback(<K extends keyof T>(name: K, value: Widen<T>[K]) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }, []);

  /** Relie un champ de texte à un `Input`. */
  const bind = <K extends TextField<T>>(name: K) => ({
    value: values[name] as string,
    onChangeText: (value: string) => setField(name, value as Widen<T>[K]),
    error: errors[name],
  });

  /** Affiche les erreurs et renvoie vrai si le formulaire est valide. */
  const check = (nextErrors: FormErrors<T>) => {
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const reset = () => {
    setValues(initialValues as Widen<T>);
    setErrors({});
  };

  return { values, errors, setField, bind, check, reset };
};
