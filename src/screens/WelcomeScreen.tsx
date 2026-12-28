import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, LegalLinks, Logo, Screen } from '../components';
import { BORDER_RADIUS, SPACING, getShadow } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { StackProps } from '../navigation/types';
import { createThemedStyles } from '../utils/themedStyles';

export const WelcomeScreen = ({ navigation }: StackProps<'Welcome'>) => {
  const { colors, isDark } = useTheme();
  const { notice } = useAuth();
  const styles = getStyles(colors);

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.circleGreen} />
      <View style={styles.circleGold} />
      <ScrollView contentContainerStyle={styles.content}>
        <Logo />
        <View style={[styles.banner, getShadow(isDark).lg]}>
          <Image source={require('../../assets/images/welcome-banner.jpg')} style={styles.bannerImage} />
        </View>

        <View style={styles.texts}>
          <Text style={styles.title} accessibilityRole="header">
            Votre argent, enfin sous contrôle.
          </Text>
          <Text style={styles.subtitle}>Banque et Mobile Money réunis dans un seul coach intelligent.</Text>
        </View>

        <View style={styles.actions}>
          {!!notice && (
            <Text style={styles.notice} accessibilityRole="alert">
              {notice}
            </Text>
          )}
          <Button title="Créer un compte" onPress={() => navigation.navigate('Signup')} />
          <Button
            title="J'ai déjà un compte"
            variant="secondary"
            onPress={() => navigation.navigate('Login')}
          />
          <LegalLinks style={styles.legal} />
        </View>
      </ScrollView>
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    circleGreen: {
      position: 'absolute',
      top: -50,
      left: -50,
      width: 300,
      height: 300,
      borderRadius: BORDER_RADIUS.full,
      backgroundColor: `${colors.primary}1F`,
    },
    circleGold: {
      position: 'absolute',
      top: 40,
      right: -30,
      width: 250,
      height: 250,
      borderRadius: BORDER_RADIUS.full,
      backgroundColor: `${colors.secondary}1A`,
    },
    content: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: SPACING.stackLg,
      paddingHorizontal: SPACING.marginX,
      paddingVertical: SPACING.lg,
    },
    banner: {
      width: '85%',
      maxWidth: 380,
      aspectRatio: 1.6,
      borderRadius: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.glassBorder,
      backgroundColor: colors.cardBg,
    },
    bannerImage: { width: '100%', height: '100%', resizeMode: 'cover' },

    texts: { alignItems: 'center', gap: SPACING.stackSm },
    title: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: '700',
      color: colors.textPrimary,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.textSecondary,
      textAlign: 'center',
      maxWidth: 300,
    },

    actions: { alignSelf: 'stretch', gap: SPACING.stackMd },
    notice: { fontSize: 14, color: colors.warning, textAlign: 'center' },
    legal: { textAlign: 'center' },
  }),
);
