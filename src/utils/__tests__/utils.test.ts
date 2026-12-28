import { DARK_COLORS, LIGHT_COLORS } from '../../constants/theme';
import type { Transaction } from '../../types';
import { parseAmount, parseAmountInput } from '../amount';
import { computeMonthlyBudgets, computeMonthTotals } from '../budget';
import { dayLabel, getPeriodRanges, parseApiDate, toApiDate } from '../date';
import { createThemedStyles } from '../themedStyles';

test.each([
  ['5 000,00', 5000],
  ['5.000', 5000],
  ['5,000', 5000],
  ['5000', 5000],
  ['1 250 000', 1250000],
  ['5,000.00', 5000],
  ['1.000.000,50', 1000000],
  ['750', 750],
  ['', 0],
  [undefined, 0],
  ['abc', 0],
])('parseAmount(%s) = %i', (input, expected) => expect(parseAmount(input)).toBe(expected));

test('parseAmountInput ne garde que des entiers', () => {
  expect(parseAmountInput('25 000 F')).toBe(25000);
  expect(parseAmountInput('')).toBe(0);
});

describe('dates', () => {
  test('aller-retour API sans décalage de jour, même juste après minuit', () => {
    const justAfterMidnight = new Date(2026, 5, 10, 0, 15);
    expect(toApiDate(justAfterMidnight)).toBe('2026-06-10');
    expect(toApiDate(parseApiDate('2026-06-10'))).toBe('2026-06-10');
    expect(toApiDate(parseApiDate('2026-06-10T00:00:00.000000Z'))).toBe('2026-06-10');
  });

  test('libellés relatifs', () => {
    const now = new Date(2026, 0, 1, 9);
    expect(dayLabel(new Date(2026, 0, 1), undefined, now)).toBe("Aujourd'hui");
    expect(dayLabel(new Date(2025, 11, 31, 23), undefined, now)).toBe('Hier');
  });

  test('périodes contiguës, y compris un 31', () => {
    const now = new Date(2026, 4, 31, 12);
    const { current, previous } = getPeriodRanges('3 mois', now);
    expect(toApiDate(current.start)).toBe('2026-03-01');
    expect(toApiDate(previous.start)).toBe('2025-12-01');
    expect(toApiDate(previous.end)).toBe('2026-02-28');
    expect(toApiDate(getPeriodRanges('Mois', now).previous.start)).toBe('2026-04-01');
    expect(toApiDate(getPeriodRanges('Semaine', now).previous.end)).toBe('2026-05-24');
  });
});

describe('budgets', () => {
  const now = new Date(2026, 5, 15);
  const tx = (o: Partial<Transaction> = {}): Transaction => ({
    id: 't1',
    name: 'Marché',
    source: 'MTN',
    compte_id: 'a1',
    viaSms: false,
    type: 'depense',
    montant: 1000,
    categorie_id: 'a',
    categorie: 'Courses',
    date: new Date(2026, 5, 2),
    ...o,
  });

  test('ne compte que les dépenses du mois, par identifiant', () => {
    const txs = [
      tx(),
      tx({ montant: 500 }),
      tx({ date: new Date(2026, 4, 30) }),
      tx({ date: new Date(2025, 5, 2) }),
      tx({ type: 'revenu' }),
      tx({ categorie_id: 'b' }), // même libellé, autre catégorie
    ];
    const cats = [
      { id: 'a', libelle: 'Courses', plafond: 1000, color: '#111' },
      { id: 'c', libelle: 'Libre', plafond: 0, color: '#222' },
    ];
    expect(computeMonthlyBudgets(cats, txs, now)).toEqual([
      expect.objectContaining({ id: 'a', spent: 1500, pct: 150 }),
    ]);
    expect(computeMonthTotals(txs, now)).toEqual({ income: 1000, expense: 2500 });
  });
});

test('createThemedStyles ne recalcule pas pour une même palette', () => {
  const factory = jest.fn((colors: typeof DARK_COLORS) => ({ color: colors.primary }));
  const get = createThemedStyles(factory);
  expect(get(LIGHT_COLORS)).toBe(get(LIGHT_COLORS));
  get(DARK_COLORS);
  expect(factory).toHaveBeenCalledTimes(2);
});
