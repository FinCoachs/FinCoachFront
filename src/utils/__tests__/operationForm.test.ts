import type { Account, Category, Transaction } from '../../types';
import {
  balanceAfter,
  budgetAfter,
  draftOf,
  byUsage,
  categoriesFor,
  defaultAccountId,
  isDraftChanged,
  suggested,
} from '../operationForm';

const DATE = new Date(2026, 11, 14);
const category = (id: string, type: Category['type'], plafond: number | null = null): Category => ({
  id,
  libelle: id,
  plafond,
  type,
  icon: 'grid',
  tint: 'mauve',
  color: '#111',
});
const tx = (o: Partial<Transaction>): Transaction => ({
  id: 't',
  name: '',
  source: '',
  compte_id: 'a1',
  description: '',
  viaSms: false,
  type: 'depense',
  montant: 1000,
  categorie_id: 'food',
  categorie: '',
  date: DATE,
  ...o,
});

const food = category('food', 'depense', 10_000);
const bus = category('bus', 'depense');
const pay = category('pay', 'revenu');
const other = category('other', null);

test('les catégories suivent le type ; un type inconnu reste proposé partout', () => {
  expect(categoriesFor([food, pay, other], 'depense')).toEqual([food, other]);
  expect(categoriesFor([food, pay, other], 'revenu')).toEqual([pay, other]);
});

test('les plus utilisées d’abord, et la choisie toujours visible', () => {
  const list = [food, bus, other];
  expect(byUsage(list, [tx({ categorie_id: 'bus' })], 'depense')[0]).toBe(bus);
  expect(byUsage(list, [tx({ categorie_id: 'bus', type: 'revenu' })], 'depense')).toEqual(list);

  const many = Array.from({ length: 10 }, (_, i) => category(`c${i}`, 'depense'));
  expect(suggested(many, 'c2').map((c) => c.id)).toEqual(['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6']);
  expect(suggested(many, 'c9').map((c) => c.id)).toEqual(['c9', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5']);
});

test('compte proposé : le dernier utilisé, s’il existe encore', () => {
  const accounts = [{ id: 'a1' }, { id: 'a2' }] as Account[];
  expect(defaultAccountId(accounts, [tx({ compte_id: 'supprimé' }), tx({ compte_id: 'a2' })])).toBe('a2');
  expect(defaultAccountId(accounts, [])).toBe('a1');
  expect(defaultAccountId([], [])).toBeNull();
});

describe('reste du budget après la saisie', () => {
  const draft = { type: 'depense' as const, categoryId: 'food', date: DATE };
  const past = [tx({ montant: 5000 }), tx({ montant: 9000, date: new Date(2026, 10, 30) })];

  test('dans le mois de l’opération', () => {
    expect(budgetAfter({ ...draft, montant: 2000 }, [food], past)).toMatchObject({ left: 3000, state: 'ok' });
    expect(budgetAfter({ ...draft, montant: 3000 }, [food], past)).toMatchObject({
      left: 2000,
      state: 'near',
    });
    const november = new Date(2026, 10, 2);
    expect(budgetAfter({ ...draft, montant: 2000, date: november }, [food], past)?.left).toBe(-1000);
  });

  test('un franc de trop suffit à dépasser, même si le pourcentage s’arrondit à 100', () => {
    expect(budgetAfter({ ...draft, montant: 5001 }, [food], past)).toMatchObject({ left: -1, state: 'over' });
  });

  test('rien à dire pour un revenu, une catégorie sans plafond ou un montant vide', () => {
    expect(budgetAfter({ ...draft, type: 'revenu', montant: 2000 }, [food], past)).toBeNull();
    expect(budgetAfter({ ...draft, categoryId: 'bus', montant: 2000 }, [bus], past)).toBeNull();
    expect(budgetAfter({ ...draft, montant: 0 }, [food], past)).toBeNull();
  });
});

test('rechoisir la même date ne compte pas comme une modification', () => {
  const draft = {
    type: 'depense' as const,
    digits: '',
    categoryId: null,
    accountId: null,
    date: DATE,
    description: '',
  };
  expect(isDraftChanged(draft, { ...draft, date: new Date(2026, 11, 14, 18) })).toBe(false);
  expect(isDraftChanged(draft, { ...draft, digits: '5' })).toBe(true);
});

describe('solde pendant une modification', () => {
  const account = { id: 'a1', balance: 10_000 } as Account;
  const edited = tx({ montant: 3000 });

  test('sans changement, le solde ne bouge pas', () => {
    expect(balanceAfter(account, { type: 'depense', montant: 3000 }, edited)).toBe(10_000);
  });

  test('l’ancien montant est repris avant de compter le nouveau', () => {
    expect(balanceAfter(account, { type: 'depense', montant: 5000 }, edited)).toBe(8000);
    expect(balanceAfter(account, { type: 'revenu', montant: 5000 }, edited)).toBe(18_000);
  });

  test('sur un autre compte, l’ancienne opération ne compte pas', () => {
    const other = { id: 'a2', balance: 500 } as Account;
    expect(balanceAfter(other, { type: 'depense', montant: 3000 }, edited)).toBe(-2500);
  });
});

test('une opération sans texte se modifie sans reprendre le nom de sa catégorie', () => {
  expect(draftOf(tx({ name: 'Alimentation', description: '' }))).toMatchObject({
    digits: '1000',
    description: '',
    categoryId: 'food',
    accountId: 'a1',
  });
});
