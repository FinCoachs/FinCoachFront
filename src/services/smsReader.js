import { PermissionsAndroid, Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import { detectOperator } from '../constants/operators';
import { parseSms } from './smsParser';

const MAX_SMS    = 1000;
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
const BATCH_SIZE = 40;

export const canReadSms = Platform.OS === 'android';

export const requestSmsPermission = async () => {
  if (!canReadSms) return false;
  const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_SMS);
  return result === PermissionsAndroid.RESULTS.GRANTED;
};

const listInbox = () =>
  new Promise((resolve, reject) => {
    // Chargé à la demande : le module natif n'existe que dans un build Android
    const module     = require('react-native-get-sms-android');
    const SmsAndroid = module.default ?? module;
    if (!SmsAndroid?.list) {
      reject(new Error("La lecture des SMS n'est pas disponible dans cette version de l'application."));
      return;
    }
    SmsAndroid.list(
      JSON.stringify({ box: 'inbox', maxCount: MAX_SMS, indexFrom: 0, minDate: Date.now() - MAX_AGE_MS }),
      () => reject(new Error('Impossible de lire les SMS de cet appareil.')),
      (_count, list) => resolve(JSON.parse(list)),
    );
  });

const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Opérations trouvées dans les SMS, de la plus récente à la plus ancienne.
 * L'analyse se fait par lots pour ne pas figer l'interface, et le texte du SMS
 * est remplacé par une empreinte dès la lecture.
 */
export const readSmsTransactions = async () => {
  const relevant = (await listInbox()).filter((m) => detectOperator(m.address));
  const byHash = new Map();

  for (let i = 0; i < relevant.length; i += BATCH_SIZE) {
    const parsed = relevant.slice(i, i + BATCH_SIZE).map(parseSms).filter(Boolean);
    const hashed = await Promise.all(parsed.map(async ({ dedupKey, ...tx }) => ({
      ...tx,
      hash: await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, dedupKey),
    })));
    hashed.forEach((tx) => { if (!byHash.has(tx.hash)) byHash.set(tx.hash, tx); });
    await nextTick();
  }
  return [...byHash.values()].sort((a, b) => b.date - a.date);
};
