import type { Account, Transaction } from '../../types';
import { defaultSides, transferBalances, transferDraftOf } from '../transferForm';

const account = (id: string, balance: number, kind = 'Mobile Money') => ({ id, balance, kind }) as Account;
const momo = account('momo', 50_000);
const bank = account('bank', 200_000, 'Banque');
const cash = account('cash', 10_000, 'Espèces');

const edited = {
  type: 'transfert',
  montant: 20_000,
  fees: 200,
  compte_id: 'momo',
  toAccount: { id: 'cash', name: 'Espèces' },
  date: new Date(2026, 11, 13),
  description: '',
} as Transaction;

test('le départ paie le montant et les frais, l’arrivée reçoit le montant seul', () => {
  expect(transferBalances({ from: momo, to: cash, montant: 20_000, fees: 200 })).toEqual({
    from: 29_800,
    to: 30_000,
    same: false,
    short: false,
  });
});

test('solde insuffisant : signalé, frais compris, seulement avec un montant', () => {
  expect(transferBalances({ from: cash, to: momo, montant: 10_000, fees: 0 }).short).toBe(false);
  expect(transferBalances({ from: cash, to: momo, montant: 10_000, fees: 1 }).short).toBe(true);
  expect(transferBalances({ from: account('x', -5), to: momo, montant: 0, fees: 0 }).short).toBe(false);
});

test('même compte des deux côtés : les soldes ne bougent pas', () => {
  expect(transferBalances({ from: momo, to: momo, montant: 5000, fees: 100 })).toMatchObject({
    from: 50_000,
    to: 50_000,
    same: true,
  });
});

test('modifier un transfert sans rien changer laisse les deux soldes tels quels', () => {
  expect(transferBalances({ from: momo, to: cash, montant: 20_000, fees: 200 }, edited)).toMatchObject({
    from: 50_000,
    to: 10_000,
  });
  expect(transferDraftOf(edited)).toMatchObject({ fromId: 'momo', toId: 'cash', feesDigits: '200' });
});

test('comptes proposés : le dernier utilisé, puis les espèces', () => {
  const last = [{ compte_id: 'bank' }] as Transaction[];
  expect(defaultSides([momo, bank, cash], last)).toEqual({ fromId: 'bank', toId: 'cash' });
  expect(defaultSides([momo, bank, cash], last, 'cash')).toEqual({ fromId: 'cash', toId: 'momo' });
  expect(defaultSides([momo], [])).toEqual({ fromId: 'momo', toId: null });
});
