import { ACCOUNT_KIND } from '../constants/accounts';
import { accountEffect } from '../constants/transactions';
import type { Account, Id, Transaction } from '../types';
import { isSameDay } from './date';
import { defaultAccountId } from './operationForm';

/** Saisie d'un transfert entre deux comptes. */
export type TransferDraft = {
  fromId: Id | null;
  toId: Id | null;
  digits: string;
  feesDigits: string;
  date: Date;
  note: string;
};

/** Saisie préremplie avec un transfert existant. */
export const transferDraftOf = (tx: Transaction): TransferDraft => ({
  fromId: tx.compte_id,
  toId: tx.toAccount?.id ?? null,
  digits: String(tx.montant),
  feesDigits: tx.fees ? String(tx.fees) : '',
  date: tx.date,
  note: tx.description,
});

/** Départ : le dernier compte utilisé. Arrivée : les espèces, sinon le premier autre compte. */
export const defaultSides = (accounts: Account[], transactions: Transaction[], fromId?: Id | null) => {
  const from = accounts.find((a) => a.id === fromId)?.id ?? defaultAccountId(accounts, transactions);
  const others = accounts.filter((a) => a.id !== from);
  const cash = others.find((a) => a.kind === ACCOUNT_KIND.CASH);
  return { fromId: from, toId: (cash ?? others[0])?.id ?? null };
};

export const isTransferChanged = (before: TransferDraft, after: TransferDraft) =>
  before.fromId !== after.fromId ||
  before.toId !== after.toId ||
  before.digits !== after.digits ||
  before.feesDigits !== after.feesDigits ||
  before.note !== after.note ||
  !isSameDay(before.date, after.date);

/**
 * Soldes des deux comptes avec ce transfert : le départ paie aussi les frais.
 * Le transfert modifié ne compte plus que par ses nouvelles valeurs.
 */
export const transferBalances = (
  { from, to, montant, fees }: { from?: Account; to?: Account; montant: number; fees: number },
  edited?: Transaction,
) => {
  const before = (account?: Account) =>
    account ? account.balance - (edited ? accountEffect(edited, account.id) : 0) : 0;
  const same = !!from && from.id === to?.id;
  if (same) return { from: before(from), to: before(to), same, short: false };
  const left = before(from) - montant - fees;
  return { from: left, to: before(to) + montant, same, short: montant > 0 && !!from && left < 0 };
};
