import { useCallback, useEffect, useState } from 'react';
import { useLock } from '../context/LockContext';
import { type Biometrics, askBiometrics, getBiometrics } from '../services/deviceSecurity';
import { CODE_LENGTH } from '../ui/CodeField';
import { BACKSPACE } from '../utils/amount';
import { plural, waitLabel } from '../utils/format';
import { BLOCK_MS, type Lock, MAX_TRIES, blockLeft, triesLeft } from '../utils/lock';
import { useCountdown } from './useCountdown';

const REFUSED: Record<Biometrics, string> = {
  fingerprint: 'Empreinte non reconnue. Saisissez votre code.',
  face: 'Visage non reconnu. Saisissez votre code.',
};

/** Code de déverrouillage, avec l'empreinte ou le visage demandé dès l'ouverture. */
export const useUnlock = (lock: Lock) => {
  const { tryCode, unlock } = useLock();
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  const [checking, setChecking] = useState(false);
  const [biometrics, setBiometrics] = useState<Biometrics | null>(null);
  const [refused, setRefused] = useState(false);
  const { left: wait, start } = useCountdown(() => blockLeft(lock, Date.now()));
  const blocked = wait > 0;

  const askSensor = useCallback(async () => {
    const answer = await askBiometrics();
    if (answer === 'accepted') unlock();
    else if (answer === 'refused') {
      setCode('');
      setWrong(false);
      setRefused(true);
    }
  }, [unlock]);

  const wanted = lock.biometrics;
  useEffect(() => {
    if (!wanted) return;
    getBiometrics().then((kind) => {
      setBiometrics(kind);
      if (kind) askSensor();
    });
  }, [wanted, askSensor]);

  const pressKey = async (key: string) => {
    if (checking || blocked) return;
    // Après un code faux, la première touche en commence un autre
    const before = wrong ? '' : code;
    const next = key === BACKSPACE ? before.slice(0, -1) : before + key;
    setCode(next);
    setWrong(false);
    setRefused(false);
    if (next.length < CODE_LENGTH) return;
    setChecking(true);
    const block = triesLeft(lock) === 1;
    if (!(await tryCode(next))) {
      setWrong(!block);
      if (block) {
        setCode('');
        start(BLOCK_MS);
      }
    }
    setChecking(false);
  };

  const hint = () => {
    if (wrong) return '';
    if (blocked) return `${MAX_TRIES} codes incorrects. Réessayez dans ${waitLabel(wait)}.`;
    return refused && biometrics ? REFUSED[biometrics] : 'Saisissez votre code';
  };

  return {
    code,
    pressKey,
    error: wrong ? `Code incorrect. Il reste ${plural(triesLeft(lock), 'essai')}.` : null,
    hint: hint(),
    blocked,
    biometrics,
    askSensor,
  };
};
