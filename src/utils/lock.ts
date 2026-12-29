export const MAX_TRIES = 5;
export const BLOCK_MS = 30_000;

/** Verrouillage de l'application, tel qu'il est gardé sur le téléphone. */
export type Lock = {
  /** Empreinte du code : le code lui-même n'est écrit nulle part. */
  hash: string;
  salt: string;
  biometrics: boolean;
  /** Temps passé en arrière-plan avant de redemander le code. */
  delayMs: number;
  /** Gardés aussi : fermer l'application ne redonne pas d'essais. */
  failures: number;
  blockedUntil: number;
};

/** Temps passé hors de l'application avant de redemander le code. */
export const DELAYS = [
  { ms: 0, label: 'Immédiat' },
  { ms: 120_000, label: '2 minutes' },
  { ms: 600_000, label: '10 minutes' },
];
export const NEW_LOCK = { biometrics: false, delayMs: 120_000 };

export const triesLeft = ({ failures }: Lock) => MAX_TRIES - failures;

/** Au cinquième code faux, 30 secondes d'attente, puis cinq nouveaux essais. */
export const afterFailure = (lock: Lock, now: number): Lock =>
  triesLeft(lock) > 1
    ? { ...lock, failures: lock.failures + 1 }
    : { ...lock, failures: 0, blockedUntil: now + BLOCK_MS };

/** Attente restante. Jamais plus de 30 s, même si l'heure du téléphone a changé. */
export const blockLeft = ({ blockedUntil }: Lock, now: number) =>
  Math.min(BLOCK_MS, Math.max(0, blockedUntil - now));

/** Une heure de départ dans le futur veut dire que l'horloge a été reculée : on verrouille. */
export const shouldLock = ({ delayMs }: Lock, leftAt: number, now: number) =>
  now < leftAt || now - leftAt >= delayMs;
