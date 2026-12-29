import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { isRouteMissing } from '../services/api';
import { logError } from '../services/logger';
import { authApi } from '../services/resources';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';
import {
  type Consent,
  type ConsentKind,
  type Consents,
  decisionDate,
  mergeConsents,
  unsentWithdrawals,
} from '../utils/consents';
import { useUser } from './AuthContext';
import { createStrictContext } from './createStrictContext';

type ConsentValue = {
  consents: Consents;
  /** Faux tant que le téléphone n'a pas été lu. */
  ready: boolean;
  /** Échoue si le serveur n'a pas pu enregistrer l'accord. */
  give: (kind: ConsentKind) => Promise<void>;
  /** Appliqué sur le téléphone tout de suite, avant même la réponse du serveur. */
  withdraw: (kind: ConsentKind) => Promise<void>;
};

const [ConsentContextProvider, useConsentValue] = createStrictContext<ConsentValue>('useConsents');
export const useConsents = useConsentValue;

/** Le serveur actuel ne garde pas les autorisations : elles restent alors sur le téléphone. */
const sendConsent = (kind: ConsentKind, granted: boolean) =>
  authApi.saveConsent(kind, granted).catch((e: unknown) => {
    if (!isRouteMissing(e)) throw e;
  });

const readDevice = async (): Promise<Consents> => {
  const [stored, smsSince] = await Promise.all([
    readJson<Consents>(STORAGE_KEYS.CONSENTS, {}),
    readJson<string | null>(STORAGE_KEYS.SMS_CONSENT, null),
  ]);
  return smsSince && !stored.sms ? { ...stored, sms: { granted: true, at: smsSince } } : stored;
};

export const ConsentProvider = ({ children }: { children: ReactNode }) => {
  const { consents: fromServer } = useUser();
  const [device, setDevice] = useState<Consents | null>(null);

  const [atStart] = useState(fromServer);

  useEffect(() => {
    readDevice().then((stored) => {
      setDevice(stored);
      // Un retrait resté sur le téléphone, faute de réseau, est renvoyé au serveur
      unsentWithdrawals(stored, atStart).forEach((kind) => {
        sendConsent(kind, false).catch((e) => logError('consent', e));
      });
    });
  }, [atStart]);

  const consents = useMemo(() => mergeConsents(device ?? {}, fromServer), [device, fromServer]);

  const keep = useCallback(
    (kind: ConsentKind, consent: Omit<Consent, 'at'>) => {
      const next = { ...consents, [kind]: { ...consent, at: decisionDate(consents[kind]) } };
      setDevice(next);
      return writeJson(STORAGE_KEYS.CONSENTS, next);
    },
    [consents],
  );

  const give = useCallback<ConsentValue['give']>(
    async (kind) => {
      await sendConsent(kind, true);
      await keep(kind, { granted: true });
    },
    [keep],
  );

  const withdraw = useCallback<ConsentValue['withdraw']>(
    async (kind) => {
      const refused = !consents[kind]?.granted;
      await keep(kind, { granted: false, ...(refused && { refused }) });
      if (!refused) await sendConsent(kind, false); // un premier refus n'a rien à retirer
    },
    [consents, keep],
  );

  const ready = device !== null;
  const value = useMemo(() => ({ consents, ready, give, withdraw }), [consents, ready, give, withdraw]);
  return <ConsentContextProvider value={value}>{children}</ConsentContextProvider>;
};
