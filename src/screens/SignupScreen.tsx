import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AuthLayout,
  Button,
  FormError,
  GlassCard,
  GoogleButton,
  Input,
  LegalLinks,
  hasLegalPages,
} from '../components';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useForm } from '../hooks/useForm';
import type { StackProps } from '../navigation/types';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { authApi } from '../services/resources';
import { createThemedStyles } from '../utils/themedStyles';
import { validateSignup } from '../utils/validation';

export const SignupScreen = ({ navigation }: StackProps<'Signup'>) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { signIn } = useAuth();
  const { values, errors, bind, setField, check } = useForm({
    fullName: '',
    email: '',
    password: '',
    confirmation: '',
    acceptTerms: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Le compte est créé dès cette étape : le mot de passe ne quitte jamais cet écran.
  const handleSignup = async () => {
    if (loading || !check(validateSignup(values, { termsRequired: hasLegalPages }))) return;
    setLoading(true);
    setError('');
    try {
      const session = await authApi.register({
        name: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        password_confirmation: values.confirmation,
      });
      await signIn(session, { onboarding: true });
    } catch (e) {
      logError('signup', e);
      setError(getErrorMessage(e, 'Impossible de créer le compte. Réessayez dans un instant.'));
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Rejoignez FinCoach"
      subtitle="Prenez le contrôle de votre argent dès aujourd'hui"
      onBack={() => navigation.goBack()}
    >
      <GlassCard>
        <Input
          label="Nom complet"
          placeholder="Ex : Jean Dupont"
          icon="person-outline"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          {...bind('fullName')}
        />
        <Input
          label="E-mail"
          placeholder="jean.dupont@email.com"
          icon="mail-outline"
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          {...bind('email')}
        />
        <Input
          label="Mot de passe"
          placeholder="8 caractères minimum"
          icon="lock-closed-outline"
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          {...bind('password')}
        />
        <Input
          label="Confirmer le mot de passe"
          placeholder="••••••••"
          icon="lock-closed-outline"
          secureTextEntry
          autoComplete="new-password"
          textContentType="newPassword"
          {...bind('confirmation')}
        />

        {hasLegalPages && (
          <View>
            <View style={styles.terms}>
              <TouchableOpacity
                style={[
                  styles.checkbox,
                  values.acceptTerms && styles.checked,
                  errors.acceptTerms && styles.invalid,
                ]}
                onPress={() => setField('acceptTerms', !values.acceptTerms)}
                hitSlop={12}
                activeOpacity={0.8}
                accessibilityRole="checkbox"
                accessibilityLabel="J'accepte les documents légaux"
                accessibilityState={{ checked: values.acceptTerms }}
              >
                {values.acceptTerms && <Ionicons name="checkmark" size={16} color={colors.onPrimary} />}
              </TouchableOpacity>
              <LegalLinks prefix="J'accepte : " style={styles.termsText} />
            </View>
            <FormError>{errors.acceptTerms}</FormError>
          </View>
        )}

        <FormError>{error}</FormError>
        <Button
          title="Continuer"
          icon="arrow-forward"
          iconPosition="right"
          onPress={handleSignup}
          loading={loading}
        />
        <GoogleButton />
      </GlassCard>

      <Text style={styles.footer}>
        Déjà un compte ?{' '}
        <Text style={styles.link} onPress={() => navigation.replace('Login')} accessibilityRole="link">
          Se connecter
        </Text>
      </Text>
    </AuthLayout>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    terms: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 7,
      borderWidth: 2,
      borderColor: colors.textSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checked: { backgroundColor: colors.primary, borderColor: colors.primary },
    invalid: { borderColor: colors.danger },
    termsText: { flex: 1 },
    footer: { fontSize: 14, color: colors.textSecondary, textAlign: 'center' },
    link: { color: colors.primary, fontWeight: '700' },
  }),
);
