import { alertTime, daysInMonth, fullDay, monthLabel, recentDay, shortDay, weekdayLabel } from '../date';
import {
  formatAmount,
  formatAxis,
  formatMoney,
  formatPercent,
  formatSigned,
  maskNumber,
  waitLabel,
} from '../format';

/** Rend visibles les espaces insécables, que l'éditeur confond avec des espaces. */
const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');

describe('montants', () => {
  test.each([
    [0, '0'],
    [950, '950'],
    [1_250_000, '1 250 000'],
    [-5_000, '−5 000'],
    [1234.6, '1 235'],
    [NaN, '0'],
  ])('formatAmount(%d)', (n, expected) => expect(plain(formatAmount(n))).toBe(expected));

  test('un montant ne contient aucune espace ordinaire : il ne se coupe pas', () => {
    expect(formatMoney(1_250_000)).toBe('1\u202f250\u202f000\u00a0FCFA');
  });

  test('signe toujours écrit, sauf pour zéro', () => {
    expect([5_000, -5_000, 0, 0.2].map(formatSigned).map(plain)).toEqual(['+5 000', '−5 000', '0', '0']);
  });

  test('montant abrégé sur un axe', () => {
    expect([0, 500, 150_000, 1_200_000, 3_000_000_000, -20_000].map(formatAxis).map(plain)).toEqual([
      '0',
      '500',
      '150 k',
      '1,2 M',
      '3 Md',
      '−20 k',
    ]);
  });

  test('pourcentage et numéro de compte', () => {
    expect(plain(formatPercent(82.4))).toBe('82 %');
    expect(plain(maskNumber('2290197001234'))).toBe('•••• 1234');
  });
});

describe('dates', () => {
  const now = new Date(2026, 11, 14, 18, 40);

  test('du plus proche au plus lointain', () => {
    expect(recentDay(new Date(2026, 11, 14), now)).toBe('Aujourd’hui');
    expect(recentDay(new Date(2026, 11, 13), now)).toBe('Hier');
    expect(recentDay(new Date(2026, 11, 1), now)).toBe('1er décembre');
    expect(fullDay(new Date(2025, 11, 12), now)).toBe('12 décembre 2025');
    expect(weekdayLabel(now, now)).toBe('Lundi 14 décembre');
    expect(shortDay(now)).toBe('14 déc.');
    expect(monthLabel(now)).toBe('décembre 2026');
  });

  test('heure d’une alerte : relative jusqu’à 24 h', () => {
    expect(alertTime(new Date(2026, 11, 14, 18, 39, 30), now)).toBe('À l’instant');
    expect(alertTime(new Date(2026, 11, 14, 18, 10), now)).toBe('Il y a 30 min');
    expect(alertTime(new Date(2026, 11, 14, 15, 40), now)).toBe('Il y a 3 h');
    expect(alertTime(new Date(2026, 11, 11, 9), now)).toBe('11 décembre');
  });

  test('attente avant un nouvel essai', () => {
    expect([45, 60, 272, 605].map((s) => plain(waitLabel(s)))).toEqual([
      '45 s',
      '1 min 00 s',
      '4 min 32 s',
      '10 min 05 s',
    ]);
  });

  test('nombre de jours du mois, année bissextile comprise', () => {
    expect([new Date(2026, 1, 5), new Date(2028, 1, 5), now].map(daysInMonth)).toEqual([28, 29, 31]);
  });
});
