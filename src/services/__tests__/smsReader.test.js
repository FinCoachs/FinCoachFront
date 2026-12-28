import SmsReader from '../../../modules/sms-reader';
import { readSmsTransactions } from '../smsReader';

jest.mock('../../../modules/sms-reader', () => ({
  __esModule: true,
  default: { listInboxAsync: jest.fn() },
}));
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  digestStringAsync: async (_algorithm, text) => `empreinte:${text}`,
}));

const sms = (address, body, date) => ({ address, body, date });

describe('readSmsTransactions', () => {
  it('ne demande au téléphone que les expéditeurs reconnus, normalisés', async () => {
    SmsReader.listInboxAsync.mockResolvedValueOnce([]);
    await readSmsTransactions();
    const [senders] = SmsReader.listInboxAsync.mock.calls[0];
    expect(senders).toContain('MTNMOMO');
    expect(senders.every((s) => /^[A-Z0-9]+$/.test(s))).toBe(true);
  });

  it('trie du plus récent au plus ancien, sans doublon ni texte du SMS', async () => {
    const received = 'Vous avez recu 5 000 FCFA de JEAN. Ref: ABC123';
    SmsReader.listInboxAsync.mockResolvedValueOnce([
      sms('MTN MoMo', received, 1_000),
      sms('MTN MoMo', received, 2_000), // renvoyé par l'opérateur : même référence
      sms('Moov Money', 'Paiement de 700 FCFA chez CANAL', 3_000),
      sms('MTN MoMo', 'Votre code de confirmation est 123456 pour 5 000 FCFA', 4_000),
    ]);
    const txs = await readSmsTransactions();
    expect(txs.map((t) => [t.type, t.montant])).toEqual([['depense', 700], ['revenu', 5000]]);
    txs.forEach((t) => expect(t).not.toHaveProperty('dedupKey'));
  });

  it("remplace l'erreur native par un message lisible", async () => {
    SmsReader.listInboxAsync.mockRejectedValueOnce(new Error('Call to function rejected'));
    await expect(readSmsTransactions()).rejects.toThrow('Impossible de lire les SMS');
  });
});
