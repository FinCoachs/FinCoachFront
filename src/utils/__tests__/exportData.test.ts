import type { Account, Category, Transaction } from '../../types';
import { toCsv, toHtml } from '../exportData';

const data = {
  accounts: [{ name: 'MTN; perso', kind: 'Mobile Money', displayNumber: null, balance: 125000 }] as Account[],
  categories: [
    { libelle: 'Transport', plafond: 40000 },
    { libelle: 'Loyer', plafond: null },
  ] as Category[],
  transactions: [
    {
      date: new Date(2026, 11, 4),
      type: 'depense',
      montant: 2500,
      fees: 0,
      description: '=HYPERLINK("http://x")',
      categorie: 'Transport',
      source: 'MTN; perso',
    },
    {
      date: new Date(2026, 11, 3),
      type: 'transfert',
      montant: 10000,
      fees: 100,
      description: 'Vers <Moov>',
      categorie: '',
      source: 'MTN; perso',
      toAccount: { id: '2', name: 'Moov' },
    },
  ] as Transaction[],
};

test('le CSV garde les textes entiers et aucune formule', () => {
  const lines = toCsv(data).split('\r\n');
  expect(lines[0]).toBe('\uFEFFComptes');
  expect(lines).toContain('"MTN; perso";Mobile Money;;125000');
  expect(lines).toContain('Loyer;Aucun');
  expect(lines).toContain('04/12/2026;Dépense;2500;0;"\'=HYPERLINK(""http://x"")";Transport;"MTN; perso";');
  expect(lines).toContain('03/12/2026;Transfert;10000;100;Vers <Moov>;;"MTN; perso";Moov');
});

test('le document à imprimer échappe les textes saisis', () => {
  const page = toHtml(data, new Date(2026, 11, 14));
  expect(page).toContain('Exportées le 14 décembre 2026.');
  expect(page).toContain('<td>Vers &lt;Moov&gt;</td>');
  expect(page).not.toContain('<Moov>');
});
