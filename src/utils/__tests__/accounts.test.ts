import type { Account } from '../../types';
import { groupAccounts, moveItem, sortByOrder, sumBalances } from '../accounts';

const account = (id: string, kind: string, balance: number) => ({ id, kind, balance }) as Account;
const momo = account('momo', 'Mobile Money', 84_500);
const moov = account('moov', 'Mobile Money', 23_750);
const cash = account('cash', 'Espèces', 41_200);

test('groupes dans un ordre fixe, avec sous-totaux et sans groupe vide', () => {
  expect(groupAccounts([cash, momo, moov])).toEqual([
    { title: 'Mobile Money', accounts: [momo, moov], total: 108_250 },
    { title: 'Espèces', accounts: [cash], total: 41_200 },
  ]);
  expect(groupAccounts([])).toEqual([]);
  expect(sumBalances([momo, cash])).toBe(125_700);
});

test('ordre choisi ; un nouveau compte reste à la fin', () => {
  expect(sortByOrder([momo, moov, cash], ['cash', 'moov'])).toEqual([cash, moov, momo]);
  expect(sortByOrder([momo, moov], [])).toEqual([momo, moov]);
  expect(sortByOrder([momo], ['supprimé', 'momo'])).toEqual([momo]);
});

test('déplacer une ligne vers le bas ou vers le haut', () => {
  expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
  expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
});
