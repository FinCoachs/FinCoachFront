import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Id } from '../types';
import { logError } from './logger';

export const STORAGE_KEYS = {
  THEME: 'theme',
  HIDE_AMOUNTS: 'hideAmounts',
  CONVERSATION: 'chatConversationId',
  ONBOARDING: 'onboardingPending',
  /** Comptes de départ créés à 0, faute de connaître les soldes. */
  BALANCES_UNKNOWN: 'balancesUnknown',
  /** Anciennes versions : couleur seule. */
  CATEGORY_COLORS: 'categoryColors',
  CATEGORY_STYLES: 'categoryStyles',
  ACCOUNT_EXTRAS: 'accountExtras',
  CONSENTS: 'consents',
  /** Anciennes versions : date de l'accord pour les SMS. */
  SMS_CONSENT: 'smsConsent',
  VERIFIED_OPERATIONS: 'verifiedOperations',
  READ_ALERTS: 'readAlerts',
};

// Écrit par les anciennes versions (SMS lus en arrière-plan) : à effacer.
const LEGACY_PENDING_SMS = 'pending_sms_txs';

export const readJson = async <T>(key: string, fallback: T): Promise<T> => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (e) {
    logError('storage', e);
    return fallback;
  }
};

export const writeJson = async (key: string, value: unknown) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    logError('storage', e);
  }
};

export const removeKeys = async (...keys: string[]) => {
  try {
    await AsyncStorage.multiRemove(keys);
  } catch (e) {
    logError('storage', e);
  }
};

export const purgeLegacySms = () => removeKeys(LEGACY_PENDING_SMS);

/** Efface tout ce qui appartient à la session. Le thème et le masquage des montants sont des réglages de l'appareil. */
export const clearSessionStorage = () =>
  removeKeys(
    STORAGE_KEYS.CONVERSATION,
    STORAGE_KEYS.ONBOARDING,
    STORAGE_KEYS.BALANCES_UNKNOWN,
    STORAGE_KEYS.CATEGORY_COLORS,
    STORAGE_KEYS.CATEGORY_STYLES,
    STORAGE_KEYS.ACCOUNT_EXTRAS,
    STORAGE_KEYS.CONSENTS,
    STORAGE_KEYS.SMS_CONSENT,
    STORAGE_KEYS.VERIFIED_OPERATIONS,
    STORAGE_KEYS.READ_ALERTS,
    LEGACY_PENDING_SMS,
  );

// ── Empreintes des SMS importés ──────────────────────────────────────────────
// Conservées après la déconnexion, par utilisateur : ce sont des SHA-256 sans
// contenu lisible, et les perdre recréerait des doublons à la reconnexion.

const MAX_HASHES = 5000;
const hashesKey = (userId: Id) => `smsImported:${userId}`;

export const loadImportedHashes = async (userId: Id) =>
  new Set(await readJson<string[]>(hashesKey(userId), []));

export const forgetImportedHashes = (userId: Id) => removeKeys(hashesKey(userId));

export const saveImportedHashes = (userId: Id, hashes: Set<string>) =>
  writeJson(hashesKey(userId), [...hashes].slice(-MAX_HASHES));
