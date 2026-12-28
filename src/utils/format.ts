export const formatAmount = (n: number) => Math.round(n || 0).toLocaleString('fr-FR');

/** « +5 000 » / « -5 000 » ; zéro s'affiche sans signe. */
export const formatSigned = (n: number) => {
  const rounded = Math.round(n || 0);
  const sign = rounded > 0 ? '+' : rounded < 0 ? '-' : '';
  return `${sign}${formatAmount(Math.abs(rounded))}`;
};

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
