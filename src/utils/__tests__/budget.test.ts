import { type EntryType, accountEffect, signedAmount } from '../../constants/transactions';
import type { Category, Transaction } from '../../types';
import {
  budgetState,
  budgetOverview,
  budgetToWatch,
  budgetTotals,
  computeMonthTotals,
  computeMonthlyBudgets,
  dailyAllowance,
  daysLeftLabel,
  monthElapsedPct,
  spendingPace,
} from '../budget';
import { categoryLook } from '../categoryStyle';

const NOW = new Date(2026, 11, 14, 10);

const tx = (o: Partial<Transaction> = {}): Transaction => ({
  id: 't1',
  name: 'Marché',
  source: 'MTN MoMo',
  compte_id: 'mtn',
  description: '',
  viaSms: false,
  type: 'depense',
  montant: 1000,
  categorie_id: 'a',
  categorie: 'Courses',
  date: new Date(2026, 11, 2),
  ...o,
});
const category = (id: string, libelle: string, plafond: number | null, type: EntryType = 'depense') =>
  ({ id, libelle, plafond, type, icon: 'grid', tint: 'mauve', color: '#111' }) as Category;

const transfer = tx({
  type: 'transfert',
  montant: 20_000,
  fees: 200,
  categorie_id: null,
  categorie: '',
  toAccount: { id: 'cash', name: 'Espèces' },
});

describe('dépenses par catégorie', () => {
  test('ne compte que les dépenses du mois, par identifiant', () => {
    const txs = [
      tx(),
      tx({ montant: 500 }),
      tx({ date: new Date(2026, 10, 30) }),
      tx({ date: new Date(2025, 11, 2) }),
      tx({ type: 'revenu' }),
      tx({ categorie_id: 'b' }), // même libellé, autre catégorie
    ];
    expect(
      computeMonthlyBudgets([category('a', 'Courses', 1000), category('c', 'Libre', 0)], txs, NOW),
    ).toEqual([expect.objectContaining({ id: 'a', spent: 1500, pct: 150 })]);
    expect(computeMonthTotals(txs, NOW)).toEqual({ income: 1000, expense: 2500 });
  });

  test('un transfert ne compte ni en dépense ni en revenu, sauf ses frais', () => {
    expect(computeMonthTotals([transfer], NOW)).toEqual({ income: 0, expense: 200 });
    const fees = category('f', 'Frais bancaires et Mobile Money', 1000);
    expect(computeMonthlyBudgets([fees], [transfer], NOW)[0].spent).toBe(200);
  });

  test('une correction de solde reste hors des statistiques', () => {
    const correction = tx({ type: 'correction', montant: -3000 });
    expect(signedAmount(correction)).toBe(0);
    expect(accountEffect(correction, 'mtn')).toBe(-3000);
  });

  test('effet d’un transfert sur chaque compte', () => {
    expect(['mtn', 'cash', 'boa'].map((id) => accountEffect(transfer, id))).toEqual([-20_200, 20_000, 0]);
  });
});

describe('budgets d’un mois', () => {
  const categories = [
    category('t', 'Transport', 40_000),
    category('a', 'Alimentation', 10_000),
    category('l', 'Logement', null),
    category('s', 'Santé', 0),
    category('v', 'Salaire', null, 'revenu'),
  ];
  const txs = [
    tx({ categorie_id: 'a', montant: 9_000 }),
    tx({ categorie_id: 's', montant: 2_000 }),
    tx({ categorie_id: 'v', type: 'revenu', montant: 150_000 }),
    tx({ categorie_id: 'l', montant: 80_000, date: new Date(2026, 10, 3) }),
  ];

  test('les plus avancés d’abord, puis sans plafond et revenus par montant', () => {
    const { budgets, unlimited, income } = budgetOverview(categories, txs, NOW);
    expect(budgets.map((b) => [b.id, b.pct])).toEqual([
      ['a', 90],
      ['t', 0],
    ]);
    expect(unlimited.map((r) => [r.category.id, r.total])).toEqual([
      ['s', 2_000],
      ['l', 0],
    ]);
    expect(income.map((r) => r.total)).toEqual([150_000]);
  });

  test('un mois passé a ses propres dépenses', () => {
    const { budgets, unlimited } = budgetOverview(categories, txs, new Date(2026, 10, 1));
    expect(budgets.every((b) => b.spent === 0)).toBe(true);
    expect(unlimited[0]).toMatchObject({ category: { id: 'l' }, total: 80_000 });
  });

  test('jours restants', () => {
    expect(daysLeftLabel(NOW)).toBe('17\u00a0jours restants');
    expect(daysLeftLabel(new Date(2026, 11, 30))).toBe('1\u00a0jour restant');
    expect(daysLeftLabel(new Date(2026, 11, 31))).toBe('Dernier jour du mois');
  });
});

describe('reste à dépenser', () => {
  const budgets = computeMonthlyBudgets(
    [category('t', 'Transport', 38_000), category('a', 'Alimentation', 65_000)],
    [tx({ categorie_id: 't', montant: 42_200 }), tx({ categorie_id: 'a', montant: 54_000 })],
    NOW,
  );

  test('seuils : 80 % proche, au-delà de 100 % dépassé', () => {
    expect([79, 80, 100, 101].map(budgetState)).toEqual(['ok', 'near', 'near', 'over']);
  });

  test('plafonds moins dépenses des catégories plafonnées', () => {
    expect(budgetTotals(budgets)).toEqual({ limit: 103_000, spent: 96_200, left: 6_800, pct: 93 });
    expect(budgetTotals([])).toEqual({ limit: 0, spent: 0, left: 0, pct: 0 });
  });

  test('rythme comparé au jour du mois', () => {
    expect(monthElapsedPct(NOW)).toBe(45);
    expect(spendingPace(44, NOW)).toMatch(/moins vite/);
    expect(spendingPace(46, NOW)).toMatch(/plus vite/);
    expect(spendingPace(101, NOW)).toMatch(/dépassés/);
  });

  test('conseil : le budget entamé, pas celui déjà dépassé', () => {
    expect(budgetToWatch(budgets)?.libelle).toBe('Alimentation');
    expect(budgetToWatch(budgets.slice(0, 1))?.libelle).toBe('Transport');
    expect(budgetToWatch([])).toBeNull();
  });

  test('par jour, arrondi à 50, sans division par zéro le dernier jour', () => {
    expect(dailyAllowance(11_000, NOW)).toEqual({ days: 17, perDay: 650 });
    expect(dailyAllowance(11_000, new Date(2026, 11, 31))).toEqual({ days: 0, perDay: 11_000 });
  });
});

describe('apparence d’une catégorie', () => {
  test('le choix enregistré passe avant le modèle du même nom', () => {
    expect(categoryLook('alimentation')).toEqual({ icon: 'restaurant', tint: 'ambre', type: 'depense' });
    expect(categoryLook('Alimentation', { tint: 'rose' })).toMatchObject({
      icon: 'restaurant',
      tint: 'rose',
    });
  });
  test('un nom inconnu reçoit une teinte selon sa place, et aucun type inventé', () => {
    expect(categoryLook('Poterie', {}, 1)).toEqual({ icon: 'grid', tint: 'ambre', type: null });
  });
});
