import type { AccountType } from '../constants/accounts';
import { OPERATORS, type Operator, accountTint } from '../constants/operators';
import type { Tint } from '../constants/theme';
import { MIN_NAME } from './accountForm';

export type StartAccount = { id: string; name: string; type: AccountType; tint: Tint };

const fromOperator = (id: Operator, type: AccountType): StartAccount => ({
  id,
  type,
  name: OPERATORS[id].label,
  tint: OPERATORS[id].tint,
});

/** Compte au nom libre : une tontine, une caisse. */
export const OTHER_ACCOUNT: StartAccount = { id: 'other', name: 'Autre', type: 'especes', tint: 'mauve' };

/** Comptes proposés pendant les premiers pas. */
export const START_ACCOUNTS: StartAccount[] = [
  fromOperator('mtn', 'mobile_money'),
  fromOperator('moov', 'mobile_money'),
  fromOperator('celtiis', 'mobile_money'),
  fromOperator('boa', 'banque'),
  fromOperator('ecobank', 'banque'),
  fromOperator('uba', 'banque'),
  fromOperator('nsia', 'banque'),
  { id: 'cash', name: 'Espèces', type: 'especes', tint: accountTint('Espèces') },
  OTHER_ACCOUNT,
];

/** Comptes cochés, avec leur solde tel qu'il est saisi. */
export type Balances = Record<string, string>;

export const nameError = (name: string) =>
  name.trim().length < MIN_NAME ? `Donnez un nom d’au moins ${MIN_NAME} caractères.` : undefined;

/** Un champ vide n'est pas un zéro : la personne a pu l'oublier. */
export const balanceError = (balance: string) =>
  balance === '' ? 'Indiquez le solde, ou 0 si le compte est vide.' : undefined;

/** Création partielle : ce qui manque, et ce qui a marché quand même. */
export const partialMessage = (failed: string[]) =>
  `${failed.join(', ')} ${failed.length > 1 ? 'n’ont pas pu être créés' : 'n’a pas pu être créé'}. Les autres comptes sont prêts.`;
