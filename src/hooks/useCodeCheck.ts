import { useState } from 'react';
import { useLock } from '../context/LockContext';
import { CODE_LENGTH } from '../ui/CodeField';
import { BACKSPACE } from '../utils/amount';
import { plural, waitLabel } from '../utils/format';
import { BLOCK_MS, type Lock, MAX_TRIES, blockLeft, triesLeft } from '../utils/lock';
import { useCountdown } from './useCountdown';

/** Saisie du code actuel. Les essais sont comptés et bloqués de la même façon partout. */
export const useCodeCheck = (lock: Lock, onRight?: () => void) => {
  const { tryCode } = useLock();
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  const [checking, setChecking] = useState(false);
  const { left: wait, start } = useCountdown(() => blockLeft(lock, Date.now()));
  const blocked = wait > 0;

  const reset = () => {
    setCode('');
    setWrong(false);
  };

  const pressKey = async (key: string) => {
    if (checking || blocked) return;
    // Après un code faux, la première touche en commence un autre
    const before = wrong ? '' : code;
    const next = key === BACKSPACE ? before.slice(0, -1) : before + key;
    setCode(next);
    setWrong(false);
    if (next.length < CODE_LENGTH) return;
    setChecking(true);
    const block = triesLeft(lock) === 1;
    if (await tryCode(next)) {
      onRight?.();
    } else {
      setWrong(!block);
      if (block) {
        setCode('');
        start(BLOCK_MS);
      }
    }
    setChecking(false);
  };

  return {
    code,
    pressKey,
    reset,
    wrong,
    error: wrong ? `Code incorrect. Il reste ${plural(triesLeft(lock), 'essai')}.` : null,
    blocked,
    /** Attente après trop d'essais, sinon vide. */
    blockedText: blocked ? `${MAX_TRIES} codes incorrects. Réessayez dans ${waitLabel(wait)}.` : '',
  };
};
