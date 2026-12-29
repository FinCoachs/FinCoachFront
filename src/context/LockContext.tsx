import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Keyboard, Platform } from 'react-native';
import { protectScreen } from '../services/deviceSecurity';
import { hashCode, readLock, writeLock } from '../services/lockStorage';
import { logError } from '../services/logger';
import { type Lock, afterFailure, shouldLock } from '../utils/lock';
import { AUTH_STATUS, useAuth } from './AuthContext';
import { createStrictContext } from './createStrictContext';

type LockValue = {
  /** `null` : pas de code. `undefined` : pas encore lu sur le téléphone. */
  lock: Lock | null | undefined;
  /** Rien de la session ne doit être visible. */
  locked: boolean;
  /** iOS : l'application passe dans la liste des applications récentes. */
  hidden: boolean;
  /** Vrai si le code est bon. L'échec est compté avant de répondre. */
  tryCode: (code: string) => Promise<boolean>;
  /** Après une empreinte ou un visage reconnu. */
  unlock: () => void;
};

const [LockContextProvider, useLockValue] = createStrictContext<LockValue>('useLock');
export const useLock = useLockValue;

const OPEN = new Set<string>([AUTH_STATUS.SIGNED_IN, AUTH_STATUS.ONBOARDING]);

export const LockProvider = ({ children }: { children: ReactNode }) => {
  const { status } = useAuth();
  const [lock, setLock] = useState<Lock | null | undefined>();
  const [closed, setClosed] = useState(true);
  const [away, setAway] = useState(false);
  const leftAt = useRef<number | null>(null);

  useEffect(() => {
    readLock().then((stored) => {
      setLock(stored);
      if (!stored) setClosed(false);
    });
  }, []);

  // Le code disparaît avec la session : voir `endSession`
  if (status === AUTH_STATUS.SIGNED_OUT && lock) {
    setLock(null);
    setClosed(false);
  }

  const enabled = !!lock;
  useEffect(() => {
    protectScreen(enabled);
  }, [enabled]);

  useEffect(() => {
    if (!lock) return;
    const sub = AppState.addEventListener('change', (state) => {
      setAway(state !== 'active');
      if (state === 'background') leftAt.current ??= Date.now();
      if (state !== 'active' || leftAt.current === null) return;
      if (shouldLock(lock, leftAt.current, Date.now())) {
        Keyboard.dismiss();
        setClosed(true);
      }
      leftAt.current = null;
    });
    return () => sub.remove();
  }, [lock]);

  const save = useCallback(async (next: Lock) => {
    setLock(next);
    await writeLock(next).catch((e) => logError('lock', e));
  }, []);

  const tryCode = useCallback(
    async (code: string) => {
      if (!lock) return true;
      const right = (await hashCode(code, lock.salt)) === lock.hash;
      await save(right ? { ...lock, failures: 0 } : afterFailure(lock, Date.now()));
      if (right) setClosed(false);
      return right;
    },
    [lock, save],
  );

  const unlock = useCallback(() => setClosed(false), []);

  const locked = closed && OPEN.has(status);
  const hidden = away && enabled && Platform.OS !== 'android';
  const value = useMemo(
    () => ({ lock, locked, hidden, tryCode, unlock }),
    [lock, locked, hidden, tryCode, unlock],
  );
  return <LockContextProvider value={value}>{children}</LockContextProvider>;
};
