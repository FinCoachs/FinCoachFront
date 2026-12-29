import type { Id } from '../types';

// Valeurs utilisées par l'API et dans toute l'application.
export const TX_TYPE = {
  EXPENSE: 'depense',
  INCOME: 'revenu',
  /** Entre deux comptes de la personne. */
  TRANSFER: 'transfert',
  /** Écart entre le solde calculé et le solde réel ; montant signé. */
  CORRECTION: 'correction',
} as const;

export type TxType = (typeof TX_TYPE)[keyof typeof TX_TYPE];
/** Types saisis avec une catégorie, ou lus dans un SMS. */
export type EntryType = 'depense' | 'revenu';

/** Le minimum pour calculer : une opération enregistrée ou lue dans un SMS. */
type Movement = { type: TxType; montant: number; fees?: number };

export const isExpense = (tx: Pick<Movement, 'type'>) => tx.type === TX_TYPE.EXPENSE;
export const isIncome = (tx: Pick<Movement, 'type'>) => tx.type === TX_TYPE.INCOME;
export const isTransfer = (tx: Pick<Movement, 'type'>) => tx.type === TX_TYPE.TRANSFER;

/** Part de l'opération qui compte comme dépense : un transfert n'en est pas une, ses frais si. */
export const expenseOf = (tx: Movement) => {
  if (isExpense(tx)) return tx.montant;
  return isTransfer(tx) ? (tx.fees ?? 0) : 0;
};
export const incomeOf = (tx: Movement) => (isIncome(tx) ? tx.montant : 0);

/** Effet sur les statistiques : revenus moins dépenses. */
export const signedAmount = (tx: Movement) => incomeOf(tx) - expenseOf(tx);

type AccountMovement = Movement & { compte_id: Id | null; toAccount?: { id: Id } | null };

/** Effet sur le solde d'un compte. */
export const accountEffect = (tx: AccountMovement, accountId: Id) => {
  const from = tx.compte_id === accountId;
  if (isTransfer(tx)) {
    const received = tx.toAccount?.id === accountId ? tx.montant : 0;
    return received - (from ? tx.montant + (tx.fees ?? 0) : 0);
  }
  if (!from) return 0;
  return isExpense(tx) ? -tx.montant : tx.montant;
};

export const sumAmounts = (txs: Pick<Movement, 'montant'>[]) => txs.reduce((sum, tx) => sum + tx.montant, 0);
export const sumExpenses = (txs: Movement[]) => txs.reduce((sum, tx) => sum + expenseOf(tx), 0);
export const sumIncome = (txs: Movement[]) => txs.reduce((sum, tx) => sum + incomeOf(tx), 0);
