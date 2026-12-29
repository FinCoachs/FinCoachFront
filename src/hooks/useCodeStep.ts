import { useState } from 'react';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { CODE_LENGTH } from '../ui/CodeField';
import { useToast } from '../ui/Toast';
import { readCodeError } from '../utils/emailCode';
import { useCountdown } from './useCountdown';

const RESEND_AFTER = 60_000;

type Options<T> = {
  send: () => Promise<unknown>;
  verify: (code: string) => Promise<T>;
  onVerified: (result: T) => void;
};

/** Code à 6 chiffres reçu par e-mail : vérifié dès le dernier chiffre, renvoyé au plus toutes les 60 s. */
export const useCodeStep = <T>({ send, verify, onVerified }: Options<T>) => {
  const { showToast } = useToast();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [sending, setSending] = useState(false);
  /** Code expiré ou trop d'essais : il en faut un nouveau. */
  const [spent, setSpent] = useState(false);
  const countdown = useCountdown(() => RESEND_AFTER);

  const write = async (next: string) => {
    if (checking || spent) return;
    setCode(next);
    setError('');
    if (next.length < CODE_LENGTH) return;
    setChecking(true);
    try {
      onVerified(await verify(next));
    } catch (e) {
      logError('code', e);
      const refusal = readCodeError(e);
      setError(refusal.message);
      setSpent(refusal.spent);
    } finally {
      setChecking(false);
    }
  };

  /** Un code vient de partir : le champ se vide et l'attente repart. */
  const restart = () => {
    setCode('');
    setError('');
    setSpent(false);
    countdown.start(RESEND_AFTER);
  };

  const resend = async () => {
    if (sending) return;
    setSending(true);
    try {
      await send();
      restart();
      showToast({ text: 'Code renvoyé.' });
    } catch (e) {
      logError('code', e);
      showToast({ text: getErrorMessage(e, 'Envoi impossible. Réessayez dans un instant.'), error: true });
    } finally {
      setSending(false);
    }
  };

  return {
    code,
    write,
    error,
    checking,
    sending,
    /** Secondes avant de pouvoir redemander un code. */
    wait: spent ? 0 : countdown.left,
    resend,
    restart,
  };
};
