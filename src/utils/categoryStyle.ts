import { type CategoryStyle, DEFAULT_CATEGORIES, FALLBACK_STYLE } from '../constants/categories';
import { TINTS, TINT_NAMES, type Tint } from '../constants/theme';
import type { EntryType } from '../constants/transactions';
import { sameName } from './text';

export type CategoryLook = CategoryStyle & { type: EntryType | null };

/** Catégorie de départ du même nom : elle donne son icône, sa teinte et son type. */
const modelOf = (libelle: string) => DEFAULT_CATEGORIES.find((c) => sameName(c.name, libelle));

export const isTint = (value: unknown): value is Tint => TINT_NAMES.includes(value as Tint);

/** Teinte la plus proche d'une couleur enregistrée par les anciennes versions. */
export const tintOfHex = (hex: string | undefined): Tint | null =>
  TINT_NAMES.find((name) => TINTS[name].dark.toLowerCase() === hex?.toLowerCase()) ?? null;

/**
 * Apparence d'une catégorie : le choix de la personne d'abord, puis le modèle
 * du même nom. Sans l'un ni l'autre, la teinte suit la place dans la liste pour
 * que deux voisines se distinguent.
 */
export const categoryLook = (
  libelle: string,
  saved: Partial<CategoryLook> = {},
  index?: number,
): CategoryLook => {
  const model = modelOf(libelle);
  const placeTint = index === undefined ? FALLBACK_STYLE.tint : TINT_NAMES[index % TINT_NAMES.length];
  return {
    icon: saved.icon ?? model?.icon ?? FALLBACK_STYLE.icon,
    tint: saved.tint ?? model?.tint ?? placeTint,
    type: saved.type ?? model?.type ?? null,
  };
};
