import * as Sentry from '@sentry/react-native';
import { AxiosError } from 'axios';
import { sanitizeEvent } from '../crashReporter';
import { ExpectedError } from '../errors';
import { logError } from '../logger';

jest.mock('@sentry/react-native', () => ({ captureException: jest.fn(), init: jest.fn() }));
jest.mock('expo-updates', () => ({ channel: null }));

test('un rapport ne contient ni utilisateur, ni requête, ni fil d’Ariane', () => {
  const event = sanitizeEvent({
    type: undefined,
    message: 'plantage',
    release: '1.0.0',
    user: { id: 'u-1', email: 'awa@test.dev' },
    request: { url: 'https://api/transactions', headers: { Authorization: 'Bearer secret' } },
    breadcrumbs: [{ message: 'Solde 325 000 FCFA' }],
    extra: { solde: 325_000 },
    server_name: 'Téléphone d’Awa',
  });
  expect(event).toEqual({ type: undefined, message: 'plantage', release: '1.0.0' });
});

describe('logError en production', () => {
  const globals = globalThis as unknown as { __DEV__: boolean };
  beforeAll(() => {
    globals.__DEV__ = false;
  });
  afterAll(() => {
    globals.__DEV__ = true;
  });
  beforeEach(() => jest.mocked(Sentry.captureException).mockClear());

  it('signale un défaut de l’application', () => {
    const error = new TypeError('x is undefined');
    logError('sms', error);
    expect(Sentry.captureException).toHaveBeenCalledWith(error, { tags: { scope: 'sms' } });
  });

  it('ignore les pannes du réseau et les refus de l’utilisateur', () => {
    logError('login', new AxiosError('Network Error'));
    logError('sms', new ExpectedError('Accès refusé'));
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });
});
