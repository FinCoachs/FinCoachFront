import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { useGoogleAuth } from '../../hooks/useGoogleAuth';
import { createThemedStyles } from '../../utils/themedStyles';
import { FormError } from '../Feedback';

/** Séparateur « ou » + bouton Google. N'affiche rien là où Google n'est pas configuré. */
export const GoogleButton = () => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { signInWithGoogle, loading, error, available } = useGoogleAuth();

  if (!available) return null;
  return (
    <View style={styles.wrap}>
      <View style={styles.divider}>
        <View style={styles.line} />
        <Text style={styles.or}>ou</Text>
        <View style={styles.line} />
      </View>
      <TouchableOpacity
        style={styles.button}
        onPress={signInWithGoogle}
        disabled={loading}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Continuer avec Google"
        accessibilityState={{ busy: loading, disabled: loading }}
      >
        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Image source={require('../../../assets/logoext/image.png')} style={styles.logo} />
        )}
        <Text style={styles.text}>Continuer avec Google</Text>
      </TouchableOpacity>
      <FormError>{error}</FormError>
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    wrap: { gap: SPACING.stackMd },
    divider: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
    line: { flex: 1, height: 1, backgroundColor: colors.divider },
    or: { fontSize: 13, color: colors.textSecondary },
    button: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      borderRadius: BORDER_RADIUS.md,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    logo: { width: 22, height: 22, resizeMode: 'contain' },
    text: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  }),
);
