import { Platform } from 'react-native';
import { logError } from './logger';

export type Biometrics = 'fingerprint' | 'face';

// Chargés à la demande : une version installée avant l'ajout de ces modules
// reçoit aussi les mises à jour du code, et ne doit pas planter au démarrage.
/* eslint-disable @typescript-eslint/no-require-imports */
const localAuth = () => require('expo-local-authentication') as typeof import('expo-local-authentication');
const screenCapture = () => require('expo-screen-capture') as typeof import('expo-screen-capture');
/* eslint-enable @typescript-eslint/no-require-imports */

/** Empreinte ou visage enregistré sur le téléphone, sinon null. */
export const getBiometrics = async (): Promise<Biometrics | null> => {
  if (Platform.OS === 'web') return null;
  try {
    const auth = localAuth();
    if (!(await auth.isEnrolledAsync())) return null;
    const types = await auth.supportedAuthenticationTypesAsync();
    return types.includes(auth.AuthenticationType.FINGERPRINT) ? 'fingerprint' : 'face';
  } catch (e) {
    logError('biometrics', e);
    return null;
  }
};

/** `cancelled` : la personne a fermé la demande, ce n'est pas un refus. */
export const askBiometrics = async (): Promise<'accepted' | 'refused' | 'cancelled'> => {
  try {
    const result = await localAuth().authenticateAsync({
      promptMessage: 'Déverrouiller FinCoach',
      cancelLabel: 'Saisir le code',
      // Le code de l'application prend le relais, pas celui du téléphone
      disableDeviceFallback: true,
      fallbackLabel: '',
      requireConfirmation: false,
      biometricsSecurityLevel: 'strong',
    });
    if (result.success) return 'accepted';
    return ['user_cancel', 'app_cancel', 'system_cancel'].includes(result.error) ? 'cancelled' : 'refused';
  } catch (e) {
    logError('biometrics', e);
    return 'refused';
  }
};

/**
 * Android : contenu masqué dans la liste des applications récentes. Le même
 * réglage du système empêche aussi les captures d'écran.
 */
export const protectScreen = async (on: boolean) => {
  if (Platform.OS !== 'android') return;
  try {
    const { allowScreenCaptureAsync, preventScreenCaptureAsync } = screenCapture();
    await (on ? preventScreenCaptureAsync('lock') : allowScreenCaptureAsync('lock'));
  } catch (e) {
    logError('screen', e);
  }
};
