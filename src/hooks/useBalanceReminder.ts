import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS, readJson, removeKeys } from '../services/storage';

/** Rappel après « Je ne connais pas mes soldes ». Il disparaît dès qu'on va les corriger. */
export const useBalanceReminder = () => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    readJson(STORAGE_KEYS.BALANCES_UNKNOWN, false).then(setVisible);
  }, []);

  const dismiss = useCallback(() => {
    setVisible(false);
    removeKeys(STORAGE_KEYS.BALANCES_UNKNOWN);
  }, []);
  return { visible, dismiss };
};
