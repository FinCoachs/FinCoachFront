import { PermissionsAndroid, Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import SmsReader from '../../modules/sms-reader';
import { KNOWN_SENDERS } from '../constants/operators';
import type { SmsTransaction } from '../types';
import { logError } from './logger';
import { type ParsedSms, parseSms } from './smsParser';

const MAX_SMS    = 1000; // messages d'opérateurs reconnus, les plus récents d'abord
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
const BATCH_SIZE = 40;

export const canReadSms = Platform.OS === 'android';

export const requestSmsPermission = async () => {
  if (!canReadSms) return false;
  const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_SMS);
  return result === PermissionsAndroid.RESULTS.GRANTED;
};

const listInbox = async () => {
  if (!SmsReader) {
    throw new Error("La lecture des SMS n'est pas disponible dans cette version de l'application.");
  }
  try {
    return await SmsReader.listInboxAsync(KNOWN_SENDERS, Date.now() - MAX_AGE_MS, MAX_SMS);
  } catch (e) {
    logError('sms', e);
    throw new Error('Impossible de lire les SMS de cet appareil.', { cause: e });
  }
};

const nextTick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Opérations trouvées dans les SMS, de la plus récente à la plus ancienne.
 * L'analyse se fait par lots pour ne pas figer l'interface, et le texte du SMS
 * est remplacé par une empreinte dès la lecture.
 */
export const readSmsTransactions = async () => {
  const messages = await listInbox();
  const byHash = new Map<string, SmsTransaction>();

  for (let i = 0; i < messages.length; i += BATCH_SIZE) {
    const parsed = messages.slice(i, i + BATCH_SIZE).map(parseSms).filter((tx): tx is ParsedSms => tx !== null);
    const hashed = await Promise.all(parsed.map(async ({ dedupKey, ...tx }) => ({
      ...tx,
      hash: await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, dedupKey),
    })));
    hashed.forEach((tx) => { if (!byHash.has(tx.hash)) byHash.set(tx.hash, tx); });
    await nextTick();
  }
  return [...byHash.values()].sort((a, b) => b.date.getTime() - a.date.getTime());
};
