// Valeurs utilisées par l'API et dans toute l'application.
export const TX_TYPE = { EXPENSE: 'depense', INCOME: 'revenu' };

export const isExpense = (tx) => tx.type === TX_TYPE.EXPENSE;
export const isIncome  = (tx) => tx.type === TX_TYPE.INCOME;

export const signedAmount = (tx) => (isIncome(tx) ? tx.montant : -tx.montant);

export const sumAmounts = (txs) => txs.reduce((sum, tx) => sum + tx.montant, 0);
