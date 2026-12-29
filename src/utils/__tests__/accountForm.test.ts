import type { Account } from '../../types';
import {
  NEW_ACCOUNT,
  accountDraftOf,
  accountErrors,
  operatorsFor,
  withOperator,
  withType,
} from '../accountForm';

const account = (o: Partial<Account>) =>
  ({
    id: 'a',
    name: 'MTN MoMo',
    kind: 'Mobile Money',
    tint: 'jaune',
    displayNumber: '0196004511',
    ...o,
  }) as Account;

test('opérateurs selon le type', () => {
  expect(operatorsFor('mobile_money')).toEqual(['mtn', 'moov', 'celtiis']);
  expect(operatorsFor('banque')).toContain('ecobank');
  expect(operatorsFor('banque')).not.toContain('mtn');
  expect(operatorsFor('especes')).toEqual([]);
});

test('un opérateur propose son nom et sa couleur, sans écraser un nom saisi', () => {
  const mtn = withOperator(NEW_ACCOUNT, 'mtn');
  expect(mtn).toMatchObject({ name: 'MTN MoMo', tint: 'jaune' });
  expect(withOperator(mtn, 'moov')).toMatchObject({ name: 'Moov Money', tint: 'bleu' });
  expect(withOperator({ ...mtn, name: 'MTN de ma fille' }, 'moov').name).toBe('MTN de ma fille');
  expect(withOperator(mtn, 'other').name).toBe('');
});

test('changer de type retire l’opérateur ; les espèces n’ont pas de numéro', () => {
  const mtn = { ...withOperator(NEW_ACCOUNT, 'mtn'), numero: '0196004511' };
  expect(withType(mtn, 'banque')).toMatchObject({ operator: null, numero: '0196004511' });
  expect(withType(mtn, 'especes')).toMatchObject({ name: 'Espèces', numero: '', tint: 'sauge' });
  expect(withType(mtn, 'mobile_money')).toBe(mtn);
});

test('erreurs : nom court, numéro court ou déjà pris', () => {
  const draft = { ...NEW_ACCOUNT, name: 'Ma', numero: '0140' };
  expect(Object.keys(accountErrors(draft, []))).toEqual(['name', 'numero']);
  expect(accountErrors({ ...draft, name: 'Moov', numero: '' }, [])).toEqual({});
  expect(accountErrors({ ...draft, name: 'Moov', numero: '01 96 00 45 11' }, [account({})]).numero).toMatch(
    /Un autre compte/,
  );
});

test('compte existant : opérateur retrouvé, numéro automatique caché', () => {
  expect(accountDraftOf(account({ displayNumber: null }))).toMatchObject({
    type: 'mobile_money',
    operator: 'mtn',
    numero: '',
  });
  expect(accountDraftOf(account({ name: 'Tontine', kind: 'Banque' }))).toMatchObject({
    type: 'banque',
    operator: 'other',
  });
});
