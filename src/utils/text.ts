/** Sans accents ni majuscules, pour chercher et comparer. */
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/** Même nom, aux accents, majuscules et apostrophes près. */
export const sameName = (a: string, b: string) =>
  normalize(a).replace(/’/g, "'") === normalize(b).replace(/’/g, "'");
