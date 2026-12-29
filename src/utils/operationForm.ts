import { type EntryType, TX_TYPE, accountEffect } from '../constants/transactions';
import type { Account, Budget, Category, Id, Transaction } from '../types';
import { budgetState, computeMonthlyBudgets } from './budget';
import { isSameDay } from './date';

/** Tuiles visibles avant « Toutes ». */
export const SUGGESTED_COUNT = 7;

/** Saisie d'une dépense ou d'un revenu. */
export type OperationDraft = {
  type: EntryType;
  digits: string;
  categoryId: Id | null;
  accountId: Id | null;
  date: Date;
  description: string;
};

export const isDraftChanged = (before: OperationDraft, after: OperationDraft) =>
  before.type !== after.type ||
  before.digits !== after.digits ||
  before.categoryId !== after.categoryId ||
  before.accountId !== after.accountId ||
  before.description !== after.description ||
  !isSameDay(before.date, after.date);

/** Catégories utilisables pour ce type : celles dont on ignore le type restent proposées. */
export const categoriesFor = (categories: Category[], type: EntryType) =>
  categories.filter((c) => c.type === null || c.type === type);

/** Les plus utilisées d'abord ; à égalité, l'ordre d'origine. */
export const byUsage = (categories: Category[], transactions: Transaction[], type: EntryType) => {
  const uses = new Map<Id | null, number>();
  transactions
    .filter((t) => t.type === type)
    .forEach((t) => uses.set(t.categorie_id, (uses.get(t.categorie_id) ?? 0) + 1));
  return [...categories].sort((a, b) => (uses.get(b.id) ?? 0) - (uses.get(a.id) ?? 0));
};

/** Premières tuiles, avec toujours la catégorie choisie. */
export const suggested = (categories: Category[], chosenId: Id | null) => {
  const first = categories.slice(0, SUGGESTED_COUNT);
  const chosen = categories.find((c) => c.id === chosenId);
  if (!chosen || first.includes(chosen)) return first;
  return [chosen, ...first.slice(0, SUGGESTED_COUNT - 1)];
};

/** Saisie préremplie avec une opération existante. */
export const draftOf = (tx: Transaction): OperationDraft => ({
  type: tx.type === TX_TYPE.INCOME ? TX_TYPE.INCOME : TX_TYPE.EXPENSE,
  digits: String(tx.montant),
  categoryId: tx.categorie_id,
  accountId: tx.compte_id,
  date: tx.date,
  description: tx.description,
});

/** Solde du compte avec cette saisie. L'opération modifiée ne compte plus que par ses nouvelles valeurs. */
export const balanceAfter = (
  account: Account,
  draft: Pick<OperationDraft, 'type'> & { montant: number },
  edited?: Transaction,
) => {
  const before = account.balance - (edited ? accountEffect(edited, account.id) : 0);
  return before + (draft.type === TX_TYPE.EXPENSE ? -draft.montant : draft.montant);
};

/** Compte proposé d'office : le dernier utilisé, sinon le premier. */
export const defaultAccountId = (accounts: Account[], transactions: Transaction[]) => {
  const known = new Set(accounts.map((a) => a.id));
  return (
    transactions.find((t) => t.compte_id && known.has(t.compte_id))?.compte_id ?? accounts[0]?.id ?? null
  );
};

export type BudgetPreview = { budget: Budget; left: number; state: ReturnType<typeof budgetState> };

/** Budget de la catégorie une fois cette dépense enregistrée, dans le mois de sa date. */
export const budgetAfter = (
  draft: Pick<OperationDraft, 'type' | 'categoryId' | 'date'> & { montant: number },
  categories: Category[],
  transactions: Transaction[],
): BudgetPreview | null => {
  if (draft.type !== TX_TYPE.EXPENSE || !draft.montant) return null;
  const category = categories.find((c) => c.id === draft.categoryId);
  if (!category) return null;
  const [current] = computeMonthlyBudgets([category], transactions, draft.date);
  if (!current) return null;
  const spent = current.spent + draft.montant;
  const pct = Math.round((spent / current.plafond) * 100);
  const left = current.plafond - spent;
  // 100,4 % s'arrondit à 100 % : le montant restant tranche
  return { budget: { ...current, spent, pct }, left, state: left < 0 ? 'over' : budgetState(pct) };
};
