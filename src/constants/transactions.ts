// Valeurs utilisées par l'API et dans toute l'application.
export const TX_TYPE = { EXPENSE: 'depense', INCOME: 'revenu' } as const;

export type TxType = (typeof TX_TYPE)[keyof typeof TX_TYPE];

/** Le minimum pour calculer : une transaction enregistrée ou lue dans un SMS. */
type Movement = { type: TxType; montant: number };

export const isExpense = (tx: Pick<Movement, 'type'>) => tx.type === TX_TYPE.EXPENSE;
export const isIncome  = (tx: Pick<Movement, 'type'>) => tx.type === TX_TYPE.INCOME;

export const signedAmount = (tx: Movement) => (isIncome(tx) ? tx.montant : -tx.montant);

export const sumAmounts = (txs: Pick<Movement, 'montant'>[]) => txs.reduce((sum, tx) => sum + tx.montant, 0);
