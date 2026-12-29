import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { readCodeError } from '../emailCode';

jest.mock('../../services/tokenStorage', () => ({ getToken: jest.fn() }));

const refusal = (status: number, data: object) => {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: '', headers: {}, config } as AxiosResponse;
  return new AxiosError('refus', undefined, config, undefined, response);
};
const wrong = { errors: { code: ['Code incorrect.'] } };

describe('code reçu par e-mail', () => {
  test('code faux : essais restants', () => {
    expect(readCodeError(refusal(422, { ...wrong, essais_restants: 2 }))).toEqual({
      message: 'Code incorrect. Il reste 2\u00a0essais.',
      spent: false,
    });
    expect(readCodeError(refusal(422, { ...wrong, essais_restants: 1 })).message).toContain('1\u00a0essai.');
    expect(readCodeError(refusal(422, wrong)).message).toBe('Code incorrect.');
  });
  test('plus d’essais ou code expiré : il en faut un autre', () => {
    expect(readCodeError(refusal(422, { ...wrong, essais_restants: 0 })).spent).toBe(true);
    const expired = readCodeError(refusal(422, { ...wrong, essais_restants: 2, expire: true }));
    expect(expired).toMatchObject({ spent: true, message: expect.stringContaining('expiré') });
  });
  test('panne : le code n’est pas accusé', () => {
    expect(readCodeError(refusal(500, {}))).toEqual({
      message: 'Le service ne répond pas. Réessayez dans un instant.',
      spent: false,
    });
  });
});
