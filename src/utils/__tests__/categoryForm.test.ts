import type { Category, Transaction } from '../../types';
import {
  averageSpending,
  categoryDraftOf,
  categoryErrors,
  categoryFieldsOf,
  isCategoryChanged,
  moveTargets,
  newCategory,
} from '../categoryForm';

const NOW = new Date(2026, 11, 14, 10);
const category = (id: string, libelle: string, o: Partial<Category> = {}) =>
  ({
    id,
    libelle,
    type: 'depense',
    plafond: null,
    icon: 'bus',
    tint: 'bleu',
    color: '#111',
    ...o,
  }) as Category;
const tx = (categorie_id: string, montant: number, month: number) =>
  ({ id: 't', type: 'depense', montant, categorie_id, date: new Date(2026, month, 5) }) as Transaction;

test('nom déjà pris, sans tenir compte des accents ni des majuscules', () => {
  const draft = { ...newCategory('depense'), name: ' sante ' };
  expect(categoryErrors(draft, [category('s', 'Santé')]).name).toMatch(/porte déjà ce nom/);
  expect(categoryErrors(draft, [category('t', 'Transport')])).toEqual({});
});

test('plafond : vide accepté, zéro refusé, absent d’un revenu', () => {
  const draft = { ...newCategory('depense'), name: 'Cadeaux', limit: '0' };
  expect(categoryErrors(draft, []).limit).toMatch(/supérieur à 0/);
  expect(categoryErrors({ ...draft, limit: '' }, [])).toEqual({});
  expect(categoryErrors({ ...draft, type: 'revenu' }, [])).toEqual({});
  expect(categoryFieldsOf({ ...draft, limit: '5000' }).plafond).toBe(5000);
  expect(categoryFieldsOf({ ...draft, limit: '5000', type: 'revenu' }).plafond).toBeNull();
});

test('modification détectée champ par champ', () => {
  const draft = categoryDraftOf(category('t', 'Transport', { plafond: 38_000 }));
  expect(draft.limit).toBe('38000');
  expect(isCategoryChanged(draft, { ...draft })).toBe(false);
  expect(isCategoryChanged(draft, { ...draft, icon: 'gift' })).toBe(true);
});

test('moyenne des mois complets, depuis la première dépense', () => {
  const bus = category('t', 'Transport');
  expect(averageSpending(bus, [tx('t', 30_000, 9), tx('t', 40_100, 10), tx('t', 99_000, 11)], NOW)).toBe(
    35_100,
  );
  expect(averageSpending(bus, [tx('t', 99_000, 11)], NOW)).toBeNull();
  expect(averageSpending(bus, [tx('t', 30_000, 9)], NOW)).toBe(15_000);
});

test('déplacer vers une catégorie du même type, les plus utilisées d’abord', () => {
  const list = [
    category('t', 'Transport'),
    category('a', 'Alimentation'),
    category('l', 'Loisirs'),
    category('s', 'Salaire', { type: 'revenu' }),
  ];
  expect(moveTargets(list[0], list, [tx('l', 500, 11)]).map((c) => c.id)).toEqual(['l', 'a']);
});
