import { type AccountType, KIND_OF_TYPE } from '../constants/accounts';
import { OPERATORS, type Operator, accountTint, operatorOfAccount } from '../constants/operators';
import type { Tint } from '../constants/theme';
import type { Account } from '../types';

// Contraintes de l'API
export const MIN_NAME = 3;
export const MIN_NUMBER = 8;

/** « Autre » : un nom libre, sans opérateur reconnu. */
export type OperatorChoice = Operator | 'other';

export type AccountDraft = {
  type: AccountType;
  operator: OperatorChoice | null;
  name: string;
  numero: string;
  balance: string;
  tint: Tint;
};

export const NEW_ACCOUNT: AccountDraft = {
  type: 'mobile_money',
  operator: null,
  name: '',
  numero: '',
  balance: '',
  tint: 'mauve',
};

const TYPES = Object.keys(KIND_OF_TYPE) as AccountType[];
export const typeOfKind = (kind: string): AccountType =>
  TYPES.find((type) => KIND_OF_TYPE[type] === kind) ?? 'banque';

/** Saisie préremplie avec un compte existant. Son solde se corrige ailleurs. */
export const accountDraftOf = (account: Account): AccountDraft => ({
  type: typeOfKind(account.kind),
  operator: operatorOfAccount(account.name) ?? 'other',
  name: account.name,
  numero: account.displayNumber ?? '',
  balance: '',
  tint: account.tint,
});

/** Opérateurs proposés pour ce type. */
export const operatorsFor = (type: AccountType) =>
  (Object.keys(OPERATORS) as Operator[]).filter(
    (op) => type !== 'especes' && 'bank' in OPERATORS[op] === (type === 'banque'),
  );

export const operatorLabel = (choice: OperatorChoice) =>
  choice === 'other' ? 'Autre, nom libre' : OPERATORS[choice].label;

/** Changer de type : l'opérateur d'avant n'y a plus sa place. */
export const withType = (draft: AccountDraft, type: AccountType): AccountDraft => {
  if (type === draft.type) return draft;
  const next = { ...draft, type, operator: null };
  if (type !== 'especes') return next;
  const name = isProposedName(draft) ? KIND_OF_TYPE.especes : draft.name;
  return { ...next, name, numero: '', tint: accountTint(KIND_OF_TYPE.especes) };
};

/** Nom vide ou proposé par l'application : il peut être remplacé sans rien faire perdre. */
const isProposedName = ({ name, operator }: AccountDraft) =>
  !name.trim() ||
  name === KIND_OF_TYPE.especes ||
  (!!operator && operator !== 'other' && name === OPERATORS[operator].label);

/** Choisir un opérateur propose son nom et sa couleur. */
export const withOperator = (draft: AccountDraft, operator: OperatorChoice): AccountDraft => {
  const label = operator === 'other' ? '' : OPERATORS[operator].label;
  return {
    ...draft,
    operator,
    name: isProposedName(draft) ? label : draft.name,
    tint: operator === 'other' ? NEW_ACCOUNT.tint : OPERATORS[operator].tint,
  };
};

const digitsAndLetters = (numero: string) => numero.replace(/[^\dA-Za-z]/g, '').toUpperCase();

/** Erreurs de saisie. `others` : tous les autres comptes, archivés compris. */
export const accountErrors = ({ name, numero, type }: AccountDraft, others: Account[]) => {
  const errors: { name?: string; numero?: string } = {};
  if (name.trim().length < MIN_NAME) errors.name = `Saisissez au moins ${MIN_NAME} caractères.`;
  const wanted = digitsAndLetters(numero);
  if (type !== 'especes' && wanted) {
    if (wanted.length < MIN_NUMBER) {
      errors.numero = `Saisissez au moins ${MIN_NUMBER} caractères, ou laissez vide.`;
    } else if (others.some((a) => a.displayNumber && digitsAndLetters(a.displayNumber) === wanted)) {
      errors.numero = 'Un autre compte utilise déjà ce numéro. Vérifiez-le.';
    }
  }
  return errors;
};

export const isAccountChanged = (before: AccountDraft, after: AccountDraft) =>
  (Object.keys(before) as (keyof AccountDraft)[]).some((key) => before[key] !== after[key]);
