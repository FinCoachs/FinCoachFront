import { useRef } from 'react';
import type { TextInput } from 'react-native';
import { EmailField } from '../components/auth/EmailField';
import { GoogleSignIn } from '../components/auth/GoogleSignIn';
import { useGoogleAuth } from '../hooks/useGoogleAuth';
import { useLogin } from '../hooks/useLogin';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Header } from '../ui/Header';
import { Body, Footer, Screen } from '../ui/Screen';

export const LoginScreen = ({ navigation }: StackProps<'Login'>) => {
  const form = useLogin();
  const google = useGoogleAuth();
  const { values, patch, errors, saving } = form;
  const password = useRef<TextInput>(null);
  const error = form.error || google.error;

  return (
    <Screen
      footer={
        <Footer raised>
          <Button
            label="Se connecter"
            onPress={form.submit}
            loading={saving}
            disabled={form.blocked || google.loading}
          />
          <Button
            label="Créer un compte"
            onPress={() => navigation.replace('Signup')}
            variant="text"
            disabled={saving}
          />
        </Footer>
      }
    >
      <Header title="Bon retour parmi nous" onBack={() => navigation.goBack()} />
      {error ? (
        <Banner variant="error" text={error} />
      ) : (
        form.doubtful && google.available && <Banner text="Vous vous êtes peut-être inscrit avec Google." />
      )}
      <Body form>
        <GoogleSignIn google={google} disabled={saving} />
        <EmailField
          value={values.email}
          onChange={(email) => patch({ email })}
          error={errors.email}
          invalid={form.refused}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => password.current?.focus()}
        />
        <Field
          ref={password}
          label="Mot de passe"
          value={values.password}
          onChangeText={(text) => patch({ password: text })}
          error={errors.password}
          secret
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={form.submit}
        />
      </Body>
    </Screen>
  );
};
