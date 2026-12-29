import { ACCOUNT_KIND } from '../constants/accounts';
import type { Tint } from '../constants/theme';
import type { Account, Id } from '../types';

/** Ce que le serveur ne garde pas encore : conservé sur l'appareil. */
export type AccountExtras = { kind?: string; tint?: Tint; archived?: boolean };
export type SavedAccounts = { order: Id[]; extras: Record<Id, AccountExtras> };

export type AccountGroup = { title: string; accounts: Account[]; total: number };

const GROUPS = [
  { title: 'Mobile Money', kind: ACCOUNT_KIND.MOMO },
  { title: 'Banques', kind: ACCOUNT_KIND.BANK },
  { title: 'Espèces', kind: ACCOUNT_KIND.CASH },
];

export const sumBalances = (accounts: Account[]) => accounts.reduce((sum, a) => sum + a.balance, 0);

/** Mobile Money, banques, espèces, avec leurs sous-totaux. Un groupe vide n'apparaît pas. */
export const groupAccounts = (accounts: Account[]): AccountGroup[] =>
  GROUPS.map(({ title, kind }) => {
    const own = accounts.filter((a) => a.kind === kind);
    return { title, accounts: own, total: sumBalances(own) };
  }).filter((group) => group.accounts.length > 0);

/** Ordre choisi par la personne ; un compte qu'il ne connaît pas encore reste à la fin. */
export const sortByOrder = (accounts: Account[], order: Id[]) => {
  const rank = new Map(order.map((id, i) => [id, i]));
  const rankOf = (a: Account) => rank.get(a.id) ?? order.length;
  return [...accounts].sort((a, b) => rankOf(a) - rankOf(b));
};

export const moveItem = <T>(list: T[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
