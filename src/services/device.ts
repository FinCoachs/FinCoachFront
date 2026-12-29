import { Platform } from 'react-native';
import * as Device from 'expo-device';

/** Modèle du téléphone, pour le reconnaître parmi les appareils connectés. */
export const deviceName = () =>
  Platform.OS === 'web' ? 'Navigateur web' : (Device.modelName ?? 'Téléphone');
