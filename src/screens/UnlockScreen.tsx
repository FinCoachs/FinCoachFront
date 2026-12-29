import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useUnlock } from '../hooks/useUnlock';
import { Avatar } from '../ui/Avatar';
import { CodeField } from '../ui/CodeField';
import { ConfirmSheet } from '../ui/ConfirmSheet';
import { NumPad } from '../ui/NumPad';
import { Screen } from '../ui/Screen';
import { TextButton } from '../ui/TextButton';
import { Txt } from '../ui/Txt';
import type { Lock } from '../utils/lock';

const SENSOR = {
  fingerprint: { icon: 'finger-print', label: 'Utiliser l’empreinte' },
  face: { icon: 'scan', label: 'Utiliser le visage' },
} as const;

/** Posé sur l'application, qui garde dessous l'écran et la saisie en cours. */
export const UnlockScreen = ({ lock }: { lock: Lock }) => {
  const { firstName, initial, user, signOut } = useAuth();
  const form = useUnlock(lock);
  const [forgotten, setForgotten] = useState(false);

  // La touche retour quitte l'application au lieu d'agir sur l'écran caché dessous
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      BackHandler.exitApp();
      return true;
    });
    return () => sub.remove();
  }, []);

  return (
    <Screen>
      <View style={styles.top}>
        <View style={styles.person}>
          <Avatar initial={initial} photo={user?.photo} />
          <Txt type="title" accessibilityRole="header">
            {firstName}
          </Txt>
        </View>
        <View style={styles.code}>
          <CodeField value={form.code} error={form.error} disabled={form.blocked} masked />
          {!!form.hint && (
            <Txt type="small" color="textSecondary" align="center" tabular accessibilityLiveRegion="polite">
              {form.hint}
            </Txt>
          )}
        </View>
      </View>
      <View style={styles.pad}>
        <NumPad
          onKey={form.pressKey}
          extra={form.biometrics ? { ...SENSOR[form.biometrics], onPress: form.askSensor } : 'none'}
          disabled={form.blocked}
        />
        <View style={styles.forgot}>
          <TextButton label="Code oublié ?" onPress={() => setForgotten(true)} />
        </View>
      </View>
      <ConfirmSheet
        visible={forgotten}
        title="Se déconnecter ?"
        text="Le code ne peut pas être retrouvé. Reconnectez-vous avec votre e-mail ou Google pour en choisir un nouveau."
        keep="Annuler"
        onKeep={() => setForgotten(false)}
        gentle
        confirm="Se déconnecter"
        onConfirm={signOut}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  top: { flex: 1, justifyContent: 'center', gap: 32, paddingHorizontal: 16 },
  person: { alignItems: 'center', gap: 12 },
  code: { minHeight: 96, gap: 12 },
  pad: { gap: 16, paddingHorizontal: 16, paddingBottom: 24 },
  forgot: { alignItems: 'center' },
});
