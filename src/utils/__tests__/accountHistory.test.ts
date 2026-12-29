import type { Transaction } from '../../types';
import { accountMonth, balanceHistory, operationsOf } from '../accountHistory';
import { chartScale, linePath } from '../balanceChart';

const NOW = new Date(2026, 11, 14);
const tx = (o: Partial<Transaction>) =>
  ({ type: 'depense', montant: 1000, compte_id: 'momo', date: NOW, ...o }) as Transaction;

const withdrawal = tx({
  type: 'transfert',
  montant: 20_000,
  fees: 200,
  toAccount: { id: 'cash', name: 'Espèces' },
  date: new Date(2026, 11, 13),
});
const list = [
  tx({}),
  withdrawal,
  tx({ type: 'revenu', montant: 50_000, date: new Date(2026, 10, 30) }),
  tx({ type: 'correction', montant: -300, date: new Date(2026, 11, 12) }),
  tx({ compte_id: 'autre' }),
];

test('un compte montre aussi les transferts qu’il a reçus', () => {
  expect(operationsOf(list, 'cash')).toEqual([withdrawal]);
  expect(operationsOf(list, 'momo')).toHaveLength(4);
});

test('la courbe remonte du solde actuel vers les jours passés', () => {
  const own = operationsOf(list, 'momo');
  // 11, 12, 13 et 14 décembre
  expect(balanceHistory(10_000, own, 'momo', 4, NOW)).toEqual([31_500, 31_200, 11_000, 10_000]);
  expect(balanceHistory(20_000, [withdrawal], 'cash', 3, NOW)).toEqual([0, 20_000, 20_000]);
  expect(balanceHistory(10_000, own, 'momo', 30, NOW)).toHaveLength(30);
});

test('entrées et sorties du mois, frais et corrections compris', () => {
  expect(accountMonth(operationsOf(list, 'momo'), 'momo', NOW)).toEqual({ received: 0, spent: 21_500 });
  expect(accountMonth([withdrawal], 'cash', NOW)).toEqual({ received: 20_000, spent: 0 });
});

describe('axe de la courbe', () => {
  test.each([
    [[12_000, 88_000]],
    [[-8000, 41_200]],
    [[0, 0]],
    [[500_000, 500_000]],
    [[731_050, 926_750]],
    [[1, 9_999_999_999]],
  ])('contient tous les points : %p', (points) => {
    const { min, max, ticks } = chartScale(points);
    expect(min).toBeLessThanOrEqual(Math.min(...points));
    expect(max).toBeGreaterThanOrEqual(Math.max(...points));
    expect(max).toBeGreaterThan(min);
    expect(ticks).toHaveLength(3);
  });

  test('graduations rondes', () => {
    expect(chartScale([12_000, 88_000]).ticks).toEqual([100_000, 50_000, 0]);
  });

  test('le tracé va du bord gauche au bord droit', () => {
    expect(linePath([0, 50, 100], { min: 0, max: 100 })).toBe('M0.00 100.00L50.00 50.00L100.00 0.00');
  });
});
