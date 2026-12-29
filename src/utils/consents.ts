/** Autorisations données ou retirées par la personne. */
export type ConsentKind = 'coach' | 'sms';
/** Le retrait est gardé lui aussi, avec sa date. */
export type Consent = { granted: boolean; at: string };
export type Consents = Partial<Record<ConsentKind, Consent>>;

const KINDS: ConsentKind[] = ['coach', 'sms'];

const newest = (a?: Consent, b?: Consent) => {
  if (!a || !b) return a ?? b;
  return Date.parse(b.at) > Date.parse(a.at) ? b : a;
};

/** Téléphone et serveur : la décision la plus récente l'emporte, même si l'envoi au serveur a échoué. */
export const mergeConsents = (device: Consents, server: Consents): Consents =>
  Object.fromEntries(
    KINDS.map((kind) => [kind, newest(device[kind], server[kind])]).filter(([, consent]) => consent),
  );
