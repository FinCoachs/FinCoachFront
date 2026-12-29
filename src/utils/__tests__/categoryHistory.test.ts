import type { Category, Transaction } from '../../types';
import { barTicks } from '../balanceChart';
import { monthlyTotals, operationsIn } from '../categoryHistory';

const NOW = new Date(2026, 11, 14, 10);
const tx = (o: Partial<Transaction>) =>
  ({
    id: 't',
    type: 'depense',
    montant: 1000,
    categorie_id: 'a',
    date: new Date(2026, 11, 5),
    ...o,
  }) as Transaction;
const category = (o: Partial<Category>) =>
  ({ id: 'a', libelle: 'Courses', type: 'depense', ...o }) as Category;

test('les frais d’un transfert vont dans leur catégorie', () => {
  const transfer = tx({ id: 'v', type: 'transfert', categorie_id: null, montant: 20_000, fees: 200 });
  const free = tx({ id: 'w', type: 'transfert', categorie_id: null, montant: 5_000, fees: 0 });
  const list = [tx({}), transfer, free];
  const fees = category({ id: 'f', libelle: 'Frais bancaires et Mobile Money' });
  expect(operationsIn(category({}), list).map((t) => t.id)).toEqual(['t']);
  expect(operationsIn(fees, list).map((t) => t.id)).toEqual(['v']);
  expect(monthlyTotals(fees, operationsIn(fees, list), 1, NOW)[0].total).toBe(200);
});

test('totaux des derniers mois, d’une année à l’autre', () => {
  const list = [tx({}), tx({ montant: 500 }), tx({ montant: 700, date: new Date(2026, 9, 31) })];
  expect(monthlyTotals(category({}), list, 3, NOW).map((m) => m.total)).toEqual([700, 0, 1500]);
  const [first] = monthlyTotals(category({}), [], 6, new Date(2026, 1, 28));
  expect([first.month.getFullYear(), first.month.getMonth()]).toEqual([2025, 8]);
});

test('une catégorie de revenus compte ce qui est reçu', () => {
  const list = [tx({}), tx({ type: 'revenu', montant: 9_000 })];
  expect(monthlyTotals(category({ type: 'revenu' }), list, 1, NOW)[0].total).toBe(9_000);
});

test('graduations rondes qui contiennent la plus haute barre', () => {
  expect(barTicks([71_000, 65_000])).toEqual([80_000, 40_000, 0]);
  expect(barTicks([60_000])).toEqual([60_000, 30_000, 0]);
  expect(barTicks([0, 0])).toEqual([1_000, 500, 0]);
});
