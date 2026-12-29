import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AUTH_STATUS, useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Logo } from '../ui/Logo';
import { Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';

/** Au-delà, l'attente s'explique : l'hébergement du serveur met du temps à démarrer. */
const SLOW_AFTER = 5_000;

/** Affiché pendant la vérification de la session, ou si le serveur ne répond pas. */
export const StartupScreen = () => {
  const { colors } = useTheme();
  const { status, restore, signOut } = useAuth();
  const [slow, setSlow] = useState(false);
  const unreachable = status === AUTH_STATUS.UNREACHABLE;

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER);
    return () => clearTimeout(timer);
  }, []);

  const retry = () => {
    setSlow(true);
    restore();
  };

  return (
    <Screen>
      <View style={styles.logo}>
        <Logo size={96} symbol />
      </View>
      <View style={styles.bottom} accessibilityLiveRegion="polite">
        {!unreachable && slow && (
          <View style={styles.message}>
            <ActivityIndicator color={colors.textSecondary} accessibilityLabel="Chargement" />
            <Txt type="small" color="textSecondary" align="center">
              Connexion au serveur. Le premier lancement peut prendre une minute.
            </Txt>
          </View>
        )}
        {unreachable && (
          <>
            <View style={styles.message}>
              <Icon name="cloud-offline" color="textSecondary" />
              <Txt type="heading" accessibilityRole="header" align="center">
                Serveur injoignable.
              </Txt>
              <Txt type="small" color="textSecondary" align="center">
                Vous restez connecté : vos données ne sont pas perdues.
              </Txt>
            </View>
            <View style={styles.buttons}>
              <Button label="Réessayer" onPress={retry} />
              <Button label="Se déconnecter" variant="outline" onPress={signOut} />
            </View>
          </>
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  // Centré sur l'écran entier, comme l'image de lancement : le logo ne bouge pas
  logo: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  bottom: { flex: 1, justifyContent: 'flex-end', gap: 24, paddingHorizontal: 16, paddingBottom: 40 },
  message: { alignItems: 'center', gap: 8 },
  buttons: { gap: 8 },
});
