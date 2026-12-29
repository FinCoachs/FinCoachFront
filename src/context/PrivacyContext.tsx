import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';
import { HIDDEN_AMOUNT, formatAmount, formatMoney } from '../utils/format';
import { createStrictContext } from './createStrictContext';

type PrivacyValue = { hidden: boolean; toggleHidden: () => void };

const [PrivacyContextProvider, usePrivacyValue] = createStrictContext<PrivacyValue>('usePrivacy');

/** Masquage des montants : un réglage de l'appareil, mémorisé et valable dans toute l'application. */
export const PrivacyProvider = ({ children }: { children: ReactNode }) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    readJson(STORAGE_KEYS.HIDE_AMOUNTS, false).then(setHidden);
  }, []);

  const toggleHidden = useCallback(() => {
    setHidden(!hidden);
    writeJson(STORAGE_KEYS.HIDE_AMOUNTS, !hidden);
  }, [hidden]);

  const value = useMemo(() => ({ hidden, toggleHidden }), [hidden, toggleHidden]);
  return <PrivacyContextProvider value={value}>{children}</PrivacyContextProvider>;
};

export const usePrivacy = usePrivacyValue;

/** Montants écrits dans une phrase, masqués eux aussi. */
export const useMoney = () => {
  const { hidden } = usePrivacy();
  return useMemo(
    () => ({
      money: (n: number) => (hidden ? HIDDEN_AMOUNT : formatMoney(n)),
      /** Pour un lecteur d'écran. */
      spoken: (n: number) => (hidden ? 'montant masqué' : formatMoney(n)),
      /** Sans « FCFA », pour « 32 500 sur 50 000 FCFA ». */
      amount: (n: number) => (hidden ? HIDDEN_AMOUNT : formatAmount(n)),
    }),
    [hidden],
  );
};
