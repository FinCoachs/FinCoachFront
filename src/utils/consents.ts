import { dayWithYear } from './date';

/** Autorisations données ou retirées par la personne. */
export type ConsentKind = 'coach' | 'sms';
/** Le retrait est gardé lui aussi, avec sa date. */
export type Consent = {
  granted: boolean;
  at: string;
  /** « Non merci » : refusée sans avoir jamais été donnée. */
  refused?: boolean;
};
export type Consents = Partial<Record<ConsentKind, Consent>>;

const KINDS: ConsentKind[] = ['coach', 'sms'];

const newest = (a?: Consent, b?: Consent) => {
  if (!a || !b) return a ?? b;
  return Date.parse(b.at) > Date.parse(a.at) ? b : a;
};

/**
 * Date d'une nouvelle décision, toujours après la précédente : sur un téléphone
 * mal réglé à l'heure, un retrait paraîtrait sinon plus ancien que l'accord.
 */
export const decisionDate = (previous?: Consent, now = Date.now()) =>
  new Date(Math.max(now, previous ? Date.parse(previous.at) + 1 : 0)).toISOString();

/** Retraits que le serveur n'a pas reçus. */
export const unsentWithdrawals = (device: Consents, server: Consents) =>
  KINDS.filter((kind) => server[kind]?.granted && newest(device[kind], server[kind])?.granted === false);

/** Téléphone et serveur : la décision la plus récente l'emporte, même si l'envoi au serveur a échoué. */
export const mergeConsents = (device: Consents, server: Consents): Consents =>
  Object.fromEntries(
    KINDS.map((kind) => [kind, newest(device[kind], server[kind])]).filter(([, consent]) => consent),
  );

/** « Accepté le 2 novembre 2026 ». */
export const consentLabel = (consent?: Consent) => {
  if (!consent) return 'Pas encore autorisé';
  const verb = consent.granted ? 'Accepté' : consent.refused ? 'Refusé' : 'Retiré';
  return `${verb} le ${dayWithYear(new Date(consent.at))}`;
};
