import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import type { Lock } from '../utils/lock';
import { logError } from './logger';

// Même coffre que le jeton de session : Keystore Android, Keychain iOS
const KEY = 'appLock';
const IS_SECURE = Platform.OS !== 'web';
const OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

export const hashCode = (code: string, salt: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${code}`);

export const readLock = async (): Promise<Lock | null> => {
  try {
    const raw = IS_SECURE ? await SecureStore.getItemAsync(KEY, OPTIONS) : await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Lock) : null;
  } catch (e) {
    logError('lock', e);
    return null;
  }
};

export const writeLock = async (lock: Lock) => {
  const raw = JSON.stringify(lock);
  if (IS_SECURE) await SecureStore.setItemAsync(KEY, raw, OPTIONS);
  else await AsyncStorage.setItem(KEY, raw);
};

/** Le code appartient à la session : il disparaît avec elle. */
export const clearLock = async () => {
  try {
    if (IS_SECURE) await SecureStore.deleteItemAsync(KEY, OPTIONS);
    else await AsyncStorage.removeItem(KEY);
  } catch (e) {
    logError('lock', e);
  }
};
