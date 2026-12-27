import {
  computeInitialBalance, findAccountForOperator, findImportedHashes, isAutoAccountNumber, makeAutoAccountNumber,
} from '../smsImport';

const tx = (o) => ({ hash: 'h1', type: 'depense', montant: 1000, name: 'MTN MoMo – PAUL', date: new Date(2026, 5, 2, 14), ...o });

describe('findImportedHashes', () => {
  test('empreinte connue de l’appareil', () => {
    expect([...findImportedHashes([tx()], new Set(['h1']), [])]).toEqual(['h1']);
  });

  test('retrouve sur le serveur après réinstallation, en respectant les quantités', () => {
    const list   = [tx(), tx({ hash: 'h2', date: new Date(2026, 5, 2, 18) })];
    const server = [tx({ viaSms: true, date: new Date(2026, 5, 2) })];
    expect(findImportedHashes(list, new Set(), server).size).toBe(1);
    expect(findImportedHashes(list, new Set(), [...server, ...server]).size).toBe(2);
    expect([...findImportedHashes(list, new Set(['h1']), server)]).toEqual(['h1']);
  });

  test('reconnaît un import fait par une ancienne version, sans marque SMS', () => {
    expect(findImportedHashes([tx()], new Set(), [tx({ viaSms: false })]).size).toBe(1);
  });

  test('ne confond pas avec une saisie manuelle', () => {
    expect(findImportedHashes([tx()], new Set(), [tx({ name: 'PAUL' })]).size).toBe(0);
  });
});

describe('findAccountForOperator', () => {
  const accounts = [
    { id: 1, name: 'Coris Bank' }, { id: 2, name: 'Mon MTN perso' }, { id: 3, name: 'BOA Bénin' },
    { id: 4, name: 'Renommé', numero: 'AUTO-MOOV-ABCDEF' },
  ];
  test.each([['atlantic', undefined], ['coris', 1], ['mtn', 2], ['boa', 3], ['moov', 4], ['uba', undefined]])(
    '%s', (op, id) => expect(findAccountForOperator(accounts, op)?.id).toBe(id),
  );
});

test('numéro automatique conforme au backend (8 caractères minimum)', () => {
  const n = makeAutoAccountNumber('mtn', '1b4e28ba-2fa1-11d2-883f-0016d3cca427');
  expect(n).toBe('AUTO-MTN-1B4E28BA2FA1');
  expect(isAutoAccountNumber(n)).toBe(true);
  expect(isAutoAccountNumber(null)).toBe(false);
});

describe('computeInitialBalance', () => {
  test('le solde final est celui du dernier SMS', () => {
    const txs = [
      tx({ montant: 1000, balance: 9000, date: new Date(2026, 5, 1) }),
      tx({ type: 'revenu', montant: 5000, balance: 14000, date: new Date(2026, 5, 2) }),
      tx({ montant: 200, balance: null, date: new Date(2026, 5, 3) }),
    ];
    expect(computeInitialBalance(txs)).toBe(10000);
  });
  test('zéro sans solde connu, jamais négatif', () => {
    expect(computeInitialBalance([tx({ balance: null })])).toBe(0);
    expect(computeInitialBalance([tx({ type: 'revenu', montant: 500, balance: 100 })])).toBe(0);
  });
});
