import { useRef } from 'react';
import { StyleSheet, type TextInput, View } from 'react-native';
import { LeaveSheet } from '../components/LeaveSheet';
import { GoogleSignIn } from '../components/auth/GoogleSignIn';
import { TermsCheckbox } from '../components/auth/TermsCheckbox';
import { useGoogleAuth } from '../hooks/useGoogleAuth';
import { useLeaveGuard } from '../hooks/useLeaveGuard';
import { useSignup } from '../hooks/useSignup';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Header } from '../ui/Header';
import { Body, Footer, Screen } from '../ui/Screen';
import { TextButton } from '../ui/TextButton';
import { MIN_PASSWORD } from '../utils/validation';

export const SignupScreen = ({ navigation }: StackProps<'Signup'>) => {
  const form = useSignup();
  const google = useGoogleAuth();
  const { values, patch, errors, saving } = form;
  const guard = useLeaveGuard(form.typed && !saving && !google.loading);
  const email = useRef<TextInput>(null);
  const password = useRef<TextInput>(null);
  const login = () => navigation.replace('Login');

  return (
    <Screen
      footer={
        <Footer raised>
          <Button label="Créer mon compte" onPress={form.submit} loading={saving} disabled={google.loading} />
          <Button label="Se connecter" onPress={login} variant="text" disabled={saving} />
        </Footer>
      }
    >
      <Header title="Créer un compte" onBack={() => navigation.goBack()} />
      <Banner variant="error" text={form.error} action="Réessayer" onAction={form.submit} busy={saving} />
      <Banner variant="error" text={google.error} />
      <Body form>
        <GoogleSignIn google={google} disabled={saving} />
        <Field
          label="Nom complet"
          placeholder="Prénom et nom"
          value={values.fullName}
          onChangeText={(fullName) => patch({ fullName })}
          error={errors.fullName}
          maxLength={60}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => email.current?.focus()}
        />
        <View>
          <Field
            ref={email}
            label="E-mail"
            placeholder="nom@exemple.com"
            value={values.email}
            onChangeText={(text) => patch({ email: text.trim() })}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => password.current?.focus()}
          />
          {form.taken && (
            <View style={styles.links}>
              <TextButton label="Se connecter" onPress={login} />
            </View>
          )}
        </View>
        <Field
          ref={password}
          label="Mot de passe"
          value={values.password}
          onChangeText={(text) => patch({ password: text })}
          error={errors.password}
          help={`${MIN_PASSWORD} caractères au moins.`}
          secret
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={form.submit}
        />
        <TermsCheckbox
          checked={values.acceptTerms}
          onChange={(acceptTerms) => patch({ acceptTerms })}
          error={errors.acceptTerms}
        />
      </Body>
      <LeaveSheet
        guard={guard}
        title="Quitter l’inscription ?"
        text="Votre saisie sera perdue."
        keep="Continuer l’inscription"
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  // Alignés sur le texte de l'erreur, après son icône
  links: { flexDirection: 'row', flexWrap: 'wrap', paddingLeft: 16 },
});
