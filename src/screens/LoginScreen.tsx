import { useRef, useState } from 'react';
import { StyleSheet, Text, type TextInput, View } from 'react-native';
import { AuthLayout, Button, FormError, GoogleButton, Input } from '../components';
import { SPACING } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useForm } from '../hooks/useForm';
import type { StackProps } from '../navigation/types';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { authApi } from '../services/resources';
import { validateLogin } from '../utils/validation';

export const LoginScreen = ({ navigation }: StackProps<'Login'>) => {
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const { values, bind, check } = useForm({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const passwordRef = useRef<TextInput>(null);

  const handleLogin = async () => {
    if (loading || !check(validateLogin(values))) return;
    setLoading(true);
    setError('');
    try {
      // En cas de succès, l'état de la session change et cet écran est démonté
      await signIn(await authApi.login(values.email.trim(), values.password));
    } catch (e) {
      logError('login', e);
      setError(getErrorMessage(e, 'Connexion impossible. Réessayez dans un instant.'));
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Bon retour parmi nous"
      subtitle="Connectez-vous pour suivre vos finances"
      onBack={() => navigation.goBack()}
    >
      <View style={styles.form}>
        <Input
          label="E-mail"
          placeholder="jean.dupont@email.com"
          icon="mail-outline"
          keyboardType="email-address"
          autoComplete="email"
          textContentType="username"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
          {...bind('email')}
        />
        <Input
          ref={passwordRef}
          label="Mot de passe"
          placeholder="••••••••"
          icon="lock-closed-outline"
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={handleLogin}
          {...bind('password')}
        />
        <FormError>{error}</FormError>
        <Button title="Se connecter" onPress={handleLogin} loading={loading} />
      </View>

      <GoogleButton />

      <Text style={[styles.footer, { color: colors.textSecondary }]}>
        Nouveau sur FinCoach ?{' '}
        <Text
          style={{ color: colors.primary, fontWeight: '700' }}
          onPress={() => navigation.replace('Signup')}
          accessibilityRole="link"
        >
          Créer un compte
        </Text>
      </Text>
    </AuthLayout>
  );
};

const styles = StyleSheet.create({
  form:   { gap: SPACING.stackMd },
  footer: { fontSize: 14, textAlign: 'center' },
});
