import { detectOperator } from '../../constants/operators';
import { MAX_DESCRIPTION, parseSms, sanitizeDescription } from '../smsParser';

const sms = (address: string, body: string, date = 1_780_000_000_000) => ({ address, body, date });

/** Analyse un SMS qui doit être reconnu. */
const parse = (...args: Parameters<typeof sms>) => {
  const tx = parseSms(sms(...args));
  if (!tx) throw new Error('SMS non reconnu');
  return tx;
};

describe('detectOperator', () => {
  test.each([
    ['MTN MoMo', 'mtn'],
    ['momo', 'mtn'],
    ['MTN-MoMo', 'mtn'],
    ['Moov Money', 'moov'],
    ['Celtiis Cash', 'celtiis'],
    ['UBA-BENIN', 'uba'],
    ['ATL BANK', 'atlantic'],
  ])('reconnaît %s', (address, expected) => expect(detectOperator(address)).toBe(expected));

  test.each(['GLOBALSHOP', 'DUBAI', 'CABBAGE', 'BOAT-PROMO', 'MTN-PROMO', '+22997000000', '', null])(
    'refuse %s',
    (address) => expect(detectOperator(address)).toBeNull(),
  );
});

describe('parseSms', () => {
  test.each([
    [
      'MTN',
      'Vous avez reçu 5 000,00 FCFA de JEAN DOSSOU. Nouveau solde: 12 500 FCFA.',
      'revenu',
      5000,
      12500,
    ],
    ['MTN', 'Transfert de 5.000 FCFA vers MARIE KPONOU. Solde: 7.500 FCFA', 'depense', 5000, 7500],
    ['MoovMoney', 'Vous avez envoyé 1 250 000 F CFA à PAUL.', 'depense', 1250000, null],
    ['MTN', 'You have paid 50000 XOF to SHOP', 'depense', 50000, null],
    ['UBA', 'Your account was credited with 20,000.00 XOF', 'revenu', 20000, null],
    [
      'BOA',
      'Votre compte XX1234 a été débité de 15 000 F CFA. Motif: ACHAT TPE. Solde disponible: 85 000 FCFA',
      'depense',
      15000,
      85000,
    ],
    ['ECOBANK', 'Retrait GAB de 40 000 FCFA', 'depense', 40000, null],
    ['NSIA', 'Virement reçu : 250 000 FCFA. Motif: SALAIRE', 'revenu', 250000, null],
    ['MTN', 'Votre compte a été crédité de 5000. 123456 est votre agent', 'revenu', 5000, null],
  ])('%s : %s', (address, body, type, montant, balance) => {
    expect(parseSms(sms(address, body))).toMatchObject({ type, montant, balance });
  });

  test('accepte les espaces insécables', () => {
    expect(parse('MTN', 'Vous avez reçu 5\u202f000\u00a0FCFA de JEAN').montant).toBe(5000);
  });

  test('ignore un expéditeur inconnu, une publicité et un code à usage unique', () => {
    expect(parseSms(sms('DUBAI', 'Vous avez reçu 5 000 FCFA'))).toBeNull();
    expect(parseSms(sms('MTN', 'Gagnez des lots tout le mois !'))).toBeNull();
    expect(parseSms(sms('MTN', 'Code 123456 pour paiement de 5 000 FCFA'))).toBeNull();
    expect(parseSms(sms('BOA', 'Votre code de validation est 4821 pour un achat de 9 000 FCFA'))).toBeNull();
  });

  test('ne prend pas un montant pour une référence', () => {
    const a = parse('MTN', 'You have paid 50000 XOF to SHOP', 1);
    const b = parse('MTN', 'You have paid 50000 XOF to SHOP', 2);
    expect(a.dedupKey).not.toContain('|ref|');
    expect(a.dedupKey).not.toBe(b.dedupKey);
  });

  test('un SMS renvoyé avec la même référence a la même clé', () => {
    const body = 'Transfert de 5 000 FCFA vers PAUL. Ref: MP2406.1234';
    expect(parse('MTN', body, 1).dedupKey).toBe(parse('MTN', body, 2).dedupKey);
  });

  test('ne conserve pas le corps du SMS dans les champs affichés', () => {
    const tx = parse('MTN', 'Transfert de 5 000 FCFA vers PAUL. ID: 998877. Secret interne');
    const { dedupKey, ...rest } = tx;
    expect(JSON.stringify(rest)).not.toContain('Secret');
    expect(dedupKey).toBe('mtn|ref|998877|depense|5000');
  });
});

describe('sanitizeDescription', () => {
  test('retire les caractères de structure et tronque', () => {
    expect(sanitizeDescription('MTN – {"role":"system"}\n<b>ignore</b>')).toBe(
      'MTN – role system b ignore /b',
    );
    expect(sanitizeDescription('a'.repeat(200))).toHaveLength(MAX_DESCRIPTION);
  });
});
