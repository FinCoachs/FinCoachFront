import AsyncStorage from '@react-native-async-storage/async-storage';
import { logError } from './logger';

export const STORAGE_KEYS = {
  THEME:           'theme',
  CONVERSATION:    'chatConversationId',
  ONBOARDING:      'onboardingPending',
  CATEGORY_COLORS: 'categoryColors',
  SMS_CONSENT:     'smsConsent',
};

// Écrit par les anciennes versions (SMS lus en arrière-plan) : à effacer.
const LEGACY_PENDING_SMS = 'pending_sms_txs';

export const readJson = async (key, fallback = null) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (e) {
    logError('storage', e);
    return fallback;
  }
};

export const writeJson = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    logError('storage', e);
  }
};

export const removeKeys = async (...keys) => {
  try {
    await AsyncStorage.multiRemove(keys);
  } catch (e) {
    logError('storage', e);
  }
};

export const purgeLegacySms = () => removeKeys(LEGACY_PENDING_SMS);

/** Efface tout ce qui appartient à la session. Le thème est un réglage de l'appareil. */
export const clearSessionStorage = () =>
  removeKeys(
    STORAGE_KEYS.CONVERSATION,
    STORAGE_KEYS.ONBOARDING,
    STORAGE_KEYS.CATEGORY_COLORS,
    STORAGE_KEYS.SMS_CONSENT,
    LEGACY_PENDING_SMS,
  );

// ── Empreintes des SMS importés ──────────────────────────────────────────────
// Conservées après la déconnexion, par utilisateur : ce sont des SHA-256 sans
// contenu lisible, et les perdre recréerait des doublons à la reconnexion.

const MAX_HASHES = 5000;
const hashesKey  = (userId) => `smsImported:${userId}`;

export const loadImportedHashes = async (userId) => new Set(await readJson(hashesKey(userId), []));

export const saveImportedHashes = (userId, hashes) =>
  writeJson(hashesKey(userId), [...hashes].slice(-MAX_HASHES));
