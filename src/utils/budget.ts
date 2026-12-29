import { FEES_CATEGORY } from '../constants/categories';
import { TX_TYPE, expenseOf, incomeOf, isTransfer, sumExpenses, sumIncome } from '../constants/transactions';
import type { Colors } from '../constants/theme';
import type { Budget, Category, Id, Transaction } from '../types';
import { daysInMonth, isInMonth } from './date';
import { plural } from './format';
import { sameName } from './text';

// Les mêmes seuils partout : barres, alertes et rapport.
export const BUDGET_NEAR_PCT = 80;
export const BUDGET_FULL_PCT = 100;

export type BudgetState = 'ok' | 'near' | 'over';

export const budgetState = (pct: number): BudgetState => {
  if (pct > BUDGET_FULL_PCT) return 'over';
  return pct >= BUDGET_NEAR_PCT ? 'near' : 'ok';
};

export const hasLimit = <T extends Pick<Category, 'plafond'>>(
  category: T,
): category is T & { plafond: number } => Number(category.plafond) > 0;

/** Opérations du mois de `date`. */
export const inMonthOf = (transactions: Transaction[], date: Date) =>
  transactions.filter((t) => isInMonth(t.date, date.getMonth(), date.getFullYear()));

/**
 * Dépenses par catégorie. Le rapprochement se fait par identifiant : un libellé
 * peut être renommé ou dupliqué. Les frais d'un transfert vont dans leur propre catégorie.
 */
export const spendingByCategory = (categories: Pick<Category, 'id' | 'libelle'>[], txs: Transaction[]) => {
  const feesId = categories.find((c) => sameName(c.libelle, FEES_CATEGORY))?.id ?? null;
  const spent = new Map<Id | null, number>();
  txs.forEach((t) => {
    const amount = expenseOf(t);
    if (!amount) return;
    const id = isTransfer(t) ? feesId : t.categorie_id;
    spent.set(id, (spent.get(id) ?? 0) + amount);
  });
  return spent;
};

/** Dépenses du mois de `now` pour chaque catégorie plafonnée. */
export const computeMonthlyBudgets = (
  categories: Category[],
  transactions: Transaction[],
  now = new Date(),
): Budget[] => {
  const spentById = spendingByCategory(categories, inMonthOf(transactions, now));

  return categories.filter(hasLimit).map((cat) => {
    const spent = spentById.get(cat.id) ?? 0;
    return { ...cat, spent, pct: Math.round((spent / cat.plafond) * 100) };
  });
};

export type CategoryTotal = { category: Category; total: number };

const byTotal = (a: CategoryTotal, b: CategoryTotal) => b.total - a.total;

/** Catégories d'un mois : plafonnées, les plus avancées d'abord, puis sans plafond, puis de revenus. */
export const budgetOverview = (categories: Category[], transactions: Transaction[], month: Date) => {
  const inMonth = inMonthOf(transactions, month);
  const spentById = spendingByCategory(categories, inMonth);
  const receivedById = new Map<Id | null, number>();
  inMonth.forEach((t) => {
    receivedById.set(t.categorie_id, (receivedById.get(t.categorie_id) ?? 0) + incomeOf(t));
  });
  const totals = (list: Category[], byId: Map<Id | null, number>) =>
    list.map((category) => ({ category, total: byId.get(category.id) ?? 0 })).sort(byTotal);

  const unlimited = categories.filter((c) => !hasLimit(c));
  return {
    budgets: computeMonthlyBudgets(categories, transactions, month).sort((a, b) => b.pct - a.pct),
    unlimited: totals(
      unlimited.filter((c) => c.type !== TX_TYPE.INCOME),
      spentById,
    ),
    income: totals(
      unlimited.filter((c) => c.type === TX_TYPE.INCOME),
      receivedById,
    ),
  };
};

export const computeMonthTotals = (transactions: Transaction[], now = new Date()) => {
  const month = inMonthOf(transactions, now);
  return { income: sumIncome(month), expense: sumExpenses(month) };
};

/** Total des plafonds, dépenses des catégories plafonnées et reste à dépenser. */
export const budgetTotals = (budgets: Budget[]) => {
  const limit = budgets.reduce((sum, b) => sum + b.plafond, 0);
  const spent = budgets.reduce((sum, b) => sum + b.spent, 0);
  return { limit, spent, left: limit - spent, pct: limit ? Math.round((spent / limit) * 100) : 0 };
};

/** Part du mois écoulée, jour en cours compris. */
export const monthElapsedPct = (now = new Date()) => Math.round((now.getDate() / daysInMonth(now)) * 100);

/** « 17 jours restants », sans compter aujourd'hui. */
export const daysLeftLabel = (now = new Date()) => {
  const days = daysInMonth(now) - now.getDate();
  return days === 0 ? 'Dernier jour du mois' : `${plural(days, 'jour')} ${days > 1 ? 'restants' : 'restant'}`;
};

/** Compare la part dépensée au jour du mois. */
export const spendingPace = (pct: number, now = new Date()) => {
  if (pct > BUDGET_FULL_PCT) return 'Vos plafonds sont dépassés.';
  return pct > monthElapsedPct(now)
    ? 'Vous dépensez plus vite que le mois n’avance.'
    : 'Vous dépensez moins vite que le mois n’avance.';
};

const DAILY_STEP = 50;

/**
 * Le budget à garder en tête : le plus avancé qui n'est pas encore dépassé,
 * sinon le plus dépassé. `budgets` est trié du plus avancé au moins avancé.
 */
export const budgetToWatch = (budgets: Budget[]) =>
  budgets.find((b) => budgetState(b.pct) !== 'over' && b.spent < b.plafond) ?? budgets[0] ?? null;

/** Ce qu'il reste par jour, arrondi à 50 FCFA, jusqu'à la fin du mois. */
export const dailyAllowance = (left: number, now = new Date()) => {
  const days = daysInMonth(now) - now.getDate();
  return { days, perDay: days > 0 ? Math.round(left / days / DAILY_STEP) * DAILY_STEP : left };
};

export const getBudgetColor = (pct: number, colors: Colors) => {
  return { over: colors.danger, near: colors.warning, ok: colors.success }[budgetState(pct)];
};
