import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { logError } from './logger';

// Keystore Android / Keychain iOS. SecureStore n'existe pas sur le web, où le
// jeton reste dans le stockage du navigateur.
const KEY       = 'userToken';
const IS_SECURE = Platform.OS !== 'web';
const OPTIONS   = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

let cached: string | null | undefined; // undefined : pas encore lu ; null : aucun jeton

const readStored = async () => {
  if (!IS_SECURE) return AsyncStorage.getItem(KEY);

  const token = await SecureStore.getItemAsync(KEY, OPTIONS);
  if (token) return token;

  // Versions précédentes : jeton en clair dans AsyncStorage, à déplacer.
  const legacy = await AsyncStorage.getItem(KEY);
  if (legacy) {
    await SecureStore.setItemAsync(KEY, legacy, OPTIONS);
    await AsyncStorage.removeItem(KEY);
  }
  return legacy;
};

export const getToken = async () => {
  if (cached !== undefined) return cached;
  let stored: string | null = null;
  try {
    stored = await readStored();
  } catch (e) {
    logError('tokenStorage', e);
  }
  // setToken ou clearToken a pu s'exécuter pendant la lecture
  if (cached === undefined) cached = stored;
  return cached;
};

export const setToken = async (token: string) => {
  cached = token;
  if (IS_SECURE) await SecureStore.setItemAsync(KEY, token, OPTIONS);
  else await AsyncStorage.setItem(KEY, token);
};

export const clearToken = async () => {
  cached = null;
  try {
    if (IS_SECURE) await SecureStore.deleteItemAsync(KEY, OPTIONS);
    await AsyncStorage.removeItem(KEY);
  } catch (e) {
    logError('tokenStorage', e);
  }
};
