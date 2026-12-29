import type { Transaction } from '../../types';
import { BACKSPACE, applyNumPadKey } from '../amount';
import { buildTrendPath, dailyRunningNet, donutSegment } from '../chart';
import { monthGrid } from '../date';
import { buildReport, percentChange } from '../reports';
import { PERIOD, filterByPeriod, filterTransactions, groupByDay } from '../transactions';
import { validateLogin, validateSignup } from '../validation';

const NOW = new Date(2026, 5, 15, 10);
const tx = (o: Partial<Transaction> = {}): Transaction => ({
  id: 't1',
  type: 'depense',
  montant: 1000,
  name: 'Marché',
  categorie: 'Repas',
  categorie_id: 'c1',
  compte_id: 'a1',
  source: 'MTN',
  description: '',
  viaSms: false,
  date: new Date(2026, 5, 15),
  ...o,
});

describe('pavé numérique', () => {
  test('sans zéro en tête, longueur bornée', () => {
    expect(['0', '00', '5', '00', '0'].reduce(applyNumPadKey, '')).toBe('5000');
    expect(applyNumPadKey('50', BACKSPACE)).toBe('5');
    expect(applyNumPadKey('1234567890', '00')).toBe('1234567890');
  });
});

describe('calendrier', () => {
  test('commence le lundi', () => {
    expect(monthGrid(new Date(2026, 5, 1)).filter((d) => !d)).toHaveLength(0); // 1er juin 2026 : lundi
    const february = monthGrid(new Date(2026, 1, 1)); // 1er février 2026 : dimanche
    expect(february.filter((d) => !d)).toHaveLength(6);
    expect(february.filter(Boolean)).toHaveLength(28);
  });
});

describe('graphiques', () => {
  test('solde net cumulé par jour', () => {
    const list = [tx({ type: 'revenu', montant: 5000, date: new Date(2026, 5, 13) }), tx({ montant: 2000 })];
    expect(dailyRunningNet(list, 3, NOW)).toEqual([5000, 5000, 3000]);
  });
  test('aucun NaN sur une série constante, un anneau complet reste visible', () => {
    expect(buildTrendPath([0, 0, 0], 300, 90).line).not.toMatch(/NaN/);
    expect(donutSegment(0, 360, { center: 80, outer: 78, inner: 52 })).not.toMatch(/NaN/);
  });
});

describe('rapports', () => {
  const categories = [
    { id: 'c1', libelle: 'Repas', color: '#111' },
    { id: 'c2', libelle: 'Transport', color: '#222' },
  ];
  test('compare au mois précédent et regroupe par identifiant de catégorie', () => {
    const report = buildReport(
      [
        tx({ montant: 3000 }),
        tx({ montant: 1000, categorie_id: 'c2', categorie: 'Transport' }),
        tx({ montant: 2000, date: new Date(2026, 4, 31) }),
        tx({ type: 'revenu', montant: 9000 }),
      ],
      categories,
      'Mois',
      NOW,
    );
    expect(report.current).toEqual({ expense: 4000, income: 9000 });
    expect(report.previous).toEqual({ expense: 2000, income: 0 });
    expect(report.slices.map((s) => [s.label, s.pct])).toEqual([
      ['Repas', 75],
      ['Transport', 25],
    ]);
  });
  test('pas de pourcentage inventé sans période précédente', () => {
    expect(percentChange(5000, 0)).toBeNull();
    expect(percentChange(1500, 1000)).toBe(50);
  });
});

describe('liste des transactions', () => {
  const list = [
    tx({ id: 't1' }),
    tx({ id: 't2', type: 'revenu', montant: 4000 }),
    tx({ id: 't3', date: new Date(2026, 5, 9) }),
    tx({ id: 't4', date: new Date(2026, 5, 8) }),
  ];
  test('période', () => {
    expect(filterByPeriod(list, { mode: PERIOD.WEEK, month: 5, year: 2026 }, NOW).map((t) => t.id)).toEqual([
      't1',
      't2',
      't3',
    ]);
    expect(filterByPeriod(list, { mode: PERIOD.MONTH, month: 4, year: 2026 }, NOW)).toEqual([]);
  });
  test('recherche sans accents, type et catégorie', () => {
    expect(filterTransactions(list, { search: 'marche' })).toHaveLength(4);
    expect(filterTransactions(list, { search: '', type: 'revenu' }).map((t) => t.id)).toEqual(['t2']);
    expect(filterTransactions(list, { search: '', categoryId: 'c9' })).toEqual([]);
  });
  test('groupes par jour avec total', () => {
    const sections = groupByDay(list);
    expect(sections.map((s) => [s.data.length, s.total])).toEqual([
      [2, 3000],
      [1, -1000],
      [1, -1000],
    ]);
  });
});

describe('formulaires', () => {
  const valid = {
    fullName: 'Awa',
    email: 'a@b.co',
    password: 'motdepasse',
    confirmation: 'motdepasse',
    acceptTerms: false,
  };
  test('connexion', () => {
    expect(Object.keys(validateLogin({ email: 'a@b', password: '' }))).toEqual(['email', 'password']);
    expect(validateLogin({ email: ' a@b.co ', password: 'x' })).toEqual({});
  });
  test('inscription', () => {
    expect(validateSignup(valid, { termsRequired: false })).toEqual({});
    expect(Object.keys(validateSignup(valid, { termsRequired: true }))).toEqual(['acceptTerms']);
    expect(
      Object.keys(validateSignup({ ...valid, confirmation: 'autre' }, { termsRequired: false })),
    ).toEqual(['confirmation']);
  });
});
