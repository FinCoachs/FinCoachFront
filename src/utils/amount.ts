/**
 * Convertit un montant écrit dans un SMS en francs CFA entiers (le XOF n'a pas
 * de sous-unité). Accepte « 5 000 », « 5,000 », « 5.000 », « 5 000,00 »…
 */
export const parseAmount = (str: string | null | undefined) => {
  if (!str) return 0;
  const digits = str
    .replace(/\s/g, '')
    .replace(/[.,]\d{0,2}$/, '') // partie décimale : au plus 2 chiffres
    .replace(/[.,]/g, ''); // séparateurs de milliers
  const n = parseInt(digits, 10);
  return Number.isNaN(n) ? 0 : n;
};

/** Montant saisi au clavier : on ne garde que les chiffres. */
export const parseAmountInput = (str: string | null | undefined) => {
  const n = parseInt((str ?? '').replace(/\D/g, ''), 10);
  return Number.isNaN(n) ? 0 : n;
};

export const BACKSPACE = 'backspace';
export const MAX_DIGITS = 10;

/** Nouvelle saisie après une touche du pavé numérique, sans zéro en tête. Une touche de trop est ignorée. */
export const applyNumPadKey = (digits: string, key: string) => {
  if (key === BACKSPACE) return digits.slice(0, -1);
  const next = (digits + key).replace(/^0+/, '');
  return next.length > MAX_DIGITS ? digits : next;
};
