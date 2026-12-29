import { useCallback, useEffect, useState } from 'react';
import { useLock } from '../context/LockContext';
import { type Biometrics, askBiometrics, getBiometrics } from '../services/deviceSecurity';
import type { Lock } from '../utils/lock';
import { useCodeCheck } from './useCodeCheck';

const REFUSED: Record<Biometrics, string> = {
  fingerprint: 'Empreinte non reconnue. Saisissez votre code.',
  face: 'Visage non reconnu. Saisissez votre code.',
};

/** Code de déverrouillage, avec l'empreinte ou le visage demandé dès l'ouverture. */
export const useUnlock = (lock: Lock) => {
  const { unlock } = useLock();
  const { code, pressKey, error, blocked, blockedText, wrong, reset } = useCodeCheck(lock);
  const [biometrics, setBiometrics] = useState<Biometrics | null>(null);
  const [refused, setRefused] = useState(false);

  const askSensor = useCallback(async () => {
    const answer = await askBiometrics();
    if (answer === 'accepted') unlock();
    else if (answer === 'refused') setRefused(true);
  }, [unlock]);

  const wanted = lock.biometrics;
  useEffect(() => {
    if (!wanted) return;
    getBiometrics().then((kind) => {
      setBiometrics(kind);
      if (kind) askSensor();
    });
  }, [wanted, askSensor]);

  const hint = () => {
    if (wrong) return '';
    if (blocked) return blockedText;
    return refused && biometrics ? REFUSED[biometrics] : 'Saisissez votre code';
  };

  return {
    code,
    pressKey: (key: string) => {
      setRefused(false);
      return pressKey(key);
    },
    error,
    hint: hint(),
    blocked,
    biometrics,
    askSensor: () => {
      reset();
      return askSensor();
    },
  };
};
