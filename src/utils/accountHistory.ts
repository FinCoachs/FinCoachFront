import { accountEffect } from '../constants/transactions';
import type { Id, Transaction } from '../types';
import { addDays, isInMonth, toApiDate } from './date';

/** Opérations d'un compte, transferts reçus compris. */
export const operationsOf = (txs: Transaction[], id: Id) =>
  txs.filter((t) => t.compte_id === id || t.toAccount?.id === id);

/** Solde à la fin de chacun des derniers jours, reconstitué à partir du solde actuel. */
export const balanceHistory = (
  balance: number,
  txs: Transaction[],
  id: Id,
  days = 30,
  now = new Date(),
): number[] => {
  const effects = new Map<string, number>();
  txs.forEach((t) => {
    const key = toApiDate(t.date);
    effects.set(key, (effects.get(key) ?? 0) + accountEffect(t, id));
  });
  const points = [balance];
  for (let i = 0; i < days - 1; i += 1) {
    points.unshift(points[0] - (effects.get(toApiDate(addDays(now, -i))) ?? 0));
  }
  return points;
};

/** Ce qui est entré et sorti d'un compte pendant le mois, transferts compris. */
export const accountMonth = (txs: Transaction[], id: Id, now = new Date()) => {
  let received = 0;
  let spent = 0;
  txs.forEach((t) => {
    if (!isInMonth(t.date, now.getMonth(), now.getFullYear())) return;
    const effect = accountEffect(t, id);
    if (effect > 0) received += effect;
    else spent -= effect;
  });
  return { received, spent };
};
