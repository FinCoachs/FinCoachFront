import { ActivityIndicator, StyleSheet } from 'react-native';
import { Button, EmptyState, Logo, Screen } from '../components';
import { SPACING } from '../constants/theme';
import { AUTH_STATUS, useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

/** Affiché pendant la vérification de la session, ou si le serveur ne répond pas. */
export const StartupScreen = () => {
  const { colors } = useTheme();
  const { status, restore, signOut } = useAuth();

  return (
    <Screen style={styles.screen}>
      <Logo />
      {status === AUTH_STATUS.UNREACHABLE ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Serveur injoignable"
          hint="Vérifiez votre connexion. Vous restez connecté : vos données ne sont pas perdues."
        >
          <Button title="Réessayer" icon="refresh" onPress={restore} style={styles.button} />
          <Button title="Se déconnecter" variant="secondary" onPress={signOut} style={styles.button} />
        </EmptyState>
      ) : (
        <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Chargement" />
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  screen: { alignItems: 'center', justifyContent: 'center', gap: SPACING.lg },
  button: { minWidth: 220 },
});
