import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BORDER_RADIUS, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { createThemedStyles } from '../../utils/themedStyles';
import { IconButton } from '../IconButton';
import { Screen } from '../Screen';

export const Logo = () => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <Text style={styles.logo} accessibilityLabel="FinCoach">
      Fin<Text style={{ color: colors.primary }}>Coach</Text>
    </Text>
  );
};

type Props = { title: string; subtitle: string; onBack: () => void; children: ReactNode };

/** Mise en page de Connexion et Inscription. */
export const AuthLayout = ({ title, subtitle, onBack, children }: Props) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.glow} />
      <IconButton icon="chevron-back" size={20} label="Retour" onPress={onBack} style={styles.back} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.heading}>
            <Logo />
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    glow: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: 280,
      height: 280,
      backgroundColor: `${colors.primary}10`,
      borderRadius: BORDER_RADIUS.full,
    },
    back: { marginLeft: SPACING.marginX, marginTop: SPACING.sm },
    content: {
      flexGrow: 1,
      paddingHorizontal: SPACING.marginX,
      paddingBottom: SPACING.xl,
      gap: SPACING.stackLg,
    },
    heading: { alignItems: 'center', gap: 6, marginTop: SPACING.sm },
    logo: { fontSize: 32, fontWeight: '700', color: colors.textPrimary, marginBottom: SPACING.stackSm },
    title: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
    subtitle: { fontSize: 14, lineHeight: 20, color: colors.textSecondary, textAlign: 'center' },
  }),
);
