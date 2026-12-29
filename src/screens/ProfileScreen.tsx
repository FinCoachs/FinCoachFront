import { type ReactNode, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AlertsButton,
  AppHeader,
  Button,
  ConfirmBox,
  LegalLinks,
  Screen,
  hasLegalPages,
} from '../components';
import { AccountsList } from '../components/profile/AccountsList';
import { EditProfileForm } from '../components/profile/EditProfileForm';
import { PasswordForm } from '../components/profile/PasswordForm';
import { BORDER_RADIUS, SPACING } from '../constants/theme';
import { useAuth, useUser } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { StackProps } from '../navigation/types';
import { createThemedStyles } from '../utils/themedStyles';

type Panel = 'edit' | 'password' | 'logout';

const Card = ({ title, children }: { title: string; children: ReactNode }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
};

export const ProfileScreen = ({ navigation }: StackProps<'Profile'>) => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { initial, signOut } = useAuth();
  const user = useUser();
  const styles = getStyles(colors);

  const [panel, setPanel] = useState<Panel | null>(null);
  const toggle = (name: Panel) => setPanel((current) => (current === name ? null : name));

  return (
    <Screen>
      <AppHeader title="Profil" onBack={navigation.goBack}>
        <AlertsButton navigation={navigation} />
      </AppHeader>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
            <Text style={styles.name}>{user.fullName || 'Mon profil'}</Text>
            <Text style={styles.email}>{user.email}</Text>
            <Button
              title={panel === 'edit' ? 'Annuler' : 'Modifier le profil'}
              size="sm"
              variant="secondary"
              onPress={() => toggle('edit')}
            />
          </View>
          {panel === 'edit' && (
            <View style={[styles.card, styles.form]}>
              <EditProfileForm onDone={() => setPanel(null)} />
            </View>
          )}

          <Card title="Vos comptes">
            <AccountsList />
          </Card>

          <Card title="Paramètres">
            <View style={styles.setting}>
              <Ionicons name="moon-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.settingLabel}>Mode sombre</Text>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ true: colors.primary, false: colors.surfaceContainerHigh }}
                accessibilityLabel="Mode sombre"
              />
            </View>
            <TouchableOpacity
              style={[styles.setting, styles.separator]}
              onPress={() => toggle('password')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ expanded: panel === 'password' }}
            >
              <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.settingLabel}>Changer le mot de passe</Text>
              <Ionicons
                name={panel === 'password' ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
            {panel === 'password' && (
              <View style={styles.form}>
                <PasswordForm />
              </View>
            )}
          </Card>

          {hasLegalPages && <LegalLinks prefix="Consulter : " style={styles.legal} />}

          {panel === 'logout' ? (
            <View style={styles.card}>
              <ConfirmBox
                message="Se déconnecter de FinCoach sur cet appareil ?"
                confirmLabel="Se déconnecter"
                onConfirm={signOut}
                onCancel={() => setPanel(null)}
              />
            </View>
          ) : (
            <Button
              title="Se déconnecter"
              icon="log-out-outline"
              variant="secondary"
              onPress={() => setPanel('logout')}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { paddingHorizontal: SPACING.marginX, paddingVertical: SPACING.stackLg, gap: SPACING.stackLg },

    hero: { alignItems: 'center', gap: 6 },
    avatar: {
      width: 84,
      height: 84,
      borderRadius: 42,
      borderWidth: 2,
      marginBottom: 6,
      alignItems: 'center',
      justifyContent: 'center',
      borderColor: `${colors.primary}40`,
      backgroundColor: `${colors.primary}20`,
    },
    avatarText: { fontSize: 32, fontWeight: '800', color: colors.primary },
    name: { fontSize: 20, fontWeight: '600', color: colors.textPrimary },
    email: { fontSize: 13, color: colors.textSecondary, marginBottom: 6 },

    section: { gap: SPACING.stackSm },
    sectionTitle: {
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 1,
      textTransform: 'uppercase',
      color: colors.textSecondary,
    },
    card: {
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      overflow: 'hidden',
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    form: { padding: SPACING.md, gap: SPACING.stackMd },

    setting: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      minHeight: 54,
      paddingHorizontal: SPACING.md,
    },
    settingLabel: { flex: 1, fontSize: 15, color: colors.textPrimary },
    separator: { borderTopWidth: 1, borderTopColor: colors.divider },
    legal: { textAlign: 'center' },
  }),
);
