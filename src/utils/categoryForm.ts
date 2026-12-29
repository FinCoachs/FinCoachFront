import { type EntryType, TX_TYPE } from '../constants/transactions';
import type { Tint } from '../constants/theme';
import type { Category, CategoryFields, Id, Transaction } from '../types';
import type { Glyph } from '../ui/Icon';
import { hasLimit } from './budget';
import { monthlyTotals, operationsIn } from './categoryHistory';
import { byUsage, categoriesFor } from './operationForm';
import { sameName } from './text';

export type CategoryDraft = {
  name: string;
  /** Null pour une ancienne catégorie dont on ignore le type. */
  type: EntryType | null;
  icon: Glyph;
  tint: Tint;
  limit: string;
};

export const newCategory = (type: EntryType): CategoryDraft => ({
  name: '',
  type,
  icon: 'bag-handle',
  tint: 'menthe',
  limit: '',
});

export const categoryDraftOf = (category: Category): CategoryDraft => ({
  name: category.libelle,
  type: category.type,
  icon: category.icon,
  tint: category.tint,
  limit: hasLimit(category) ? String(category.plafond) : '',
});

/** Un plafond ne concerne que les dépenses. */
export const allowsLimit = ({ type }: Pick<CategoryDraft, 'type'>) => type !== TX_TYPE.INCOME;

export const isCategoryChanged = (before: CategoryDraft, after: CategoryDraft) =>
  (Object.keys(before) as (keyof CategoryDraft)[]).some((key) => before[key] !== after[key]);

export const categoryErrors = (draft: CategoryDraft, others: Pick<Category, 'libelle'>[]) => {
  const errors: { name?: string; limit?: string } = {};
  if (others.some((c) => sameName(c.libelle, draft.name))) {
    errors.name = 'Une catégorie porte déjà ce nom. Choisissez-en un autre.';
  }
  if (allowsLimit(draft) && draft.limit !== '' && Number(draft.limit) === 0) {
    errors.limit = 'Indiquez un montant supérieur à 0, ou laissez vide.';
  }
  return errors;
};

export const categoryFieldsOf = (draft: CategoryDraft): CategoryFields => ({
  libelle: draft.name.trim(),
  type: draft.type,
  icon: draft.icon,
  tint: draft.tint,
  plafond: allowsLimit(draft) ? Number(draft.limit) || null : null,
});

const AVERAGE_MONTHS = 5;

/**
 * Dépense moyenne des derniers mois complets, arrondie à 100 FCFA. Les mois
 * d'avant la première dépense ne comptent pas. Null si rien n'est connu.
 */
export const averageSpending = (category: Category, transactions: Transaction[], now = new Date()) => {
  const totals = monthlyTotals(category, operationsIn(category, transactions), AVERAGE_MONTHS + 1, now)
    .slice(0, -1)
    .map((m) => m.total);
  const first = totals.findIndex((total) => total > 0);
  if (first < 0) return null;
  const known = totals.slice(first);
  return Math.round(known.reduce((sum, total) => sum + total, 0) / known.length / 100) * 100;
};

/** Catégories où déplacer les opérations d'une autre, les plus utilisées d'abord. */
export const moveTargets = (category: Category, categories: Category[], transactions: Transaction[]) => {
  const type = category.type ?? TX_TYPE.EXPENSE;
  return byUsage(categoriesFor(categories, type), transactions, type).filter((c) => c.id !== category.id);
};

export const countOperations = (id: Id, transactions: Transaction[]) =>
  transactions.filter((t) => t.categorie_id === id).length;
