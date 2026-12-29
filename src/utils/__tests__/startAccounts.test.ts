import { START_ACCOUNTS, balanceError, nameError, partialMessage } from '../startAccounts';

describe('comptes de départ', () => {
  test('neuf choix, chacun avec sa teinte', () => {
    expect(START_ACCOUNTS.map((a) => a.name)).toEqual([
      'MTN MoMo',
      'Moov Money',
      'Celtiis Cash',
      'BOA Bénin',
      'Ecobank',
      'UBA',
      'NSIA Banque',
      'Espèces',
      'Autre',
    ]);
    expect(new Set(START_ACCOUNTS.map((a) => a.id)).size).toBe(9);
  });
  test('solde oublié, mais zéro accepté', () => {
    expect(balanceError('')).toContain('ou 0');
    expect(balanceError('0')).toBeUndefined();
  });
  test('nom libre : trois caractères, comme le demande le serveur', () => {
    expect([nameError(' ab '), nameError('tontine')]).toEqual([
      'Donnez un nom d’au moins 3 caractères.',
      undefined,
    ]);
  });
  test('création partielle', () => {
    expect(partialMessage(['Moov Money'])).toBe(
      'Moov Money n’a pas pu être créé. Les autres comptes sont prêts.',
    );
    expect(partialMessage(['UBA', 'Ecobank'])).toContain('UBA, Ecobank n’ont pas pu être créés.');
  });
});
