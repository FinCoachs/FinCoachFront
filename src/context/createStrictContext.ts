import { createContext, useContext } from 'react';

/** Contexte dont le hook échoue avec un message clair s'il est utilisé hors de son provider. */
export const createStrictContext = <T>(name: string) => {
  const Context = createContext<T | null>(null);
  const useStrictContext = () => {
    const value = useContext(Context);
    if (value === null) throw new Error(`${name} : utilisé hors de son provider`);
    return value;
  };
  return [Context.Provider, useStrictContext] as const;
};
