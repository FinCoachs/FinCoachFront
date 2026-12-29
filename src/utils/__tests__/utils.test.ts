import { DARK_COLORS, LIGHT_COLORS } from '../../constants/theme';
import { parseAmount, parseAmountInput } from '../amount';
import { dayLabel, getPeriodRanges, parseApiDate, toApiDate } from '../date';
import { accountTint, initialsOf } from '../../constants/operators';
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

test('createThemedStyles ne recalcule pas pour une même palette', () => {
  const factory = jest.fn((colors: typeof DARK_COLORS) => ({ color: colors.primary }));
  const get = createThemedStyles(factory);
  expect(get(LIGHT_COLORS)).toBe(get(LIGHT_COLORS));
  get(DARK_COLORS);
  expect(factory).toHaveBeenCalledTimes(2);
});

test.each([
  ['MTN MoMo', 'jaune', 'MT'],
  ['Moov Money', 'bleu', 'MO'],
  ['Celtiis Cash', 'sarcelle', 'CE'],
  ['BOA Bénin', 'vert', 'BO'],
  ['BOA', 'vert', 'BO'],
  ['BOA épargne', 'vert', 'BO'],
  ['Espèces', 'sauge', 'ES'],
  ['Épargne scolarité', 'mauve', 'EP'],
])('pastille du compte « %s »', (name, tint, initials) => {
  expect([accountTint(name), initialsOf(name)]).toEqual([tint, initials]);
});
