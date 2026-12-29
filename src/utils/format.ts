// Espaces insécables et vrai signe moins : un montant ne se coupe jamais en fin de ligne.
const GROUP = '\u202f';
const NBSP = '\u00a0';
const MINUS = '\u2212';

const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, GROUP);

/** « 1 250 000 », et « −5 000 » pour un nombre négatif. */
export const formatAmount = (n: number) => {
  const rounded = Math.round(n || 0);
  return `${rounded < 0 ? MINUS : ''}${group(Math.abs(rounded))}`;
};

/** « 1 250 000 FCFA ». */
export const formatMoney = (n: number) => `${formatAmount(n)}${NBSP}FCFA`;

/** « +5 000 » / « −5 000 » ; zéro s'affiche sans signe. */
export const formatSigned = (n: number) => `${Math.round(n || 0) > 0 ? '+' : ''}${formatAmount(n)}`;

/** Montants d'un texte écrit par le serveur : « 11 000 FCFA » ne se coupe plus en fin de ligne. */
export const tidyAmounts = (text: string) =>
  text.replace(/(\d) (?=\d{3})/g, `$1${GROUP}`).replace(/ FCFA/g, `${NBSP}FCFA`);

export const formatPercent = (n: number) => `${Math.round(n)}${NBSP}%`;

/** Montant abrégé, pour les axes de graphique seulement : « 150 k », « 1,2 M ». */
export const formatAxis = (n: number) => {
  const abs = Math.abs(n);
  const sign = n < 0 ? MINUS : '';
  const short = (value: number) => String(Math.round(value * 10) / 10).replace('.', ',');
  if (abs >= 1e9) return `${sign}${short(abs / 1e9)}${NBSP}Md`;
  if (abs >= 1e6) return `${sign}${short(abs / 1e6)}${NBSP}M`;
  if (abs >= 1e3) return `${sign}${short(abs / 1e3)}${NBSP}k`;
  return `${sign}${abs}`;
};

/** Remplace un montant quand la personne a choisi de les masquer. */
export const HIDDEN_AMOUNT = '••••••';

/** « •••• 1234 ». */
export const maskNumber = (numero: string) => `••••${NBSP}${numero.slice(-4)}`;

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const plural = (n: number, word: string) => `${group(n)}${NBSP}${word}${n > 1 ? 's' : ''}`;

/** Attente restante : « 45 s », « 4 min 05 s ». */
export const waitLabel = (seconds: number) => {
  const rest = seconds % 60;
  if (seconds < 60) return `${rest}${NBSP}s`;
  return `${Math.floor(seconds / 60)}${NBSP}min ${String(rest).padStart(2, '0')}${NBSP}s`;
};
