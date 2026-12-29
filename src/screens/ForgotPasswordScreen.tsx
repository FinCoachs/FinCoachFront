import { View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { CodeStep } from '../components/auth/CodeStep';
import { EmailField } from '../components/auth/EmailField';
import { usePasswordReset } from '../hooks/usePasswordReset';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Header } from '../ui/Header';
import { Body, Footer, Screen } from '../ui/Screen';
import { StepBar } from '../ui/StepBar';
import { Txt } from '../ui/Txt';
import { MIN_PASSWORD } from '../utils/validation';

export const ForgotPasswordScreen = ({ navigation, route }: StackProps<'ForgotPassword'>) => {
  const form = usePasswordReset(route.params?.email ?? '');
  const { step, errors, submit } = form;
  // Depuis le code, la flèche et la touche retour ramènent à l'adresse
  usePreventRemove(step === 2, form.changeAddress);

  return (
    <Screen
      footer={
        step !== 2 && (
          <Footer raised>
            <Button
              label={step === 1 ? 'Recevoir le code' : 'Enregistrer et se connecter'}
              onPress={submit}
              loading={form.saving}
            />
          </Footer>
        )
      }
    >
      <Header title="Mot de passe oublié" onBack={() => navigation.goBack()} />
      <Banner variant="error" text={form.error} />
      <Body form>
        <StepBar step={step} total={3} />
        {step === 1 && (
          <>
            <Txt color="textSecondary">
              Indiquez l’e-mail de votre compte. Vous recevrez un code à 6 chiffres.
            </Txt>
            <EmailField
              value={form.email}
              onChange={form.setEmail}
              error={errors.email}
              returnKeyType="send"
              onSubmitEditing={submit}
            />
          </>
        )}
        {step === 2 && (
          <>
            <View style={{ gap: 8 }}>
              <Txt type="bodyStrong">{form.email}</Txt>
              <Txt color="textSecondary">
                Si un compte existe pour cette adresse, un code vient d’être envoyé.
              </Txt>
            </View>
            <CodeStep step={form.code} onChangeAddress={form.changeAddress} />
          </>
        )}
        {step === 3 && (
          <Field
            label="Nouveau mot de passe"
            value={form.password}
            onChangeText={form.setPassword}
            error={errors.password}
            help={`${MIN_PASSWORD} caractères au moins. Vos autres appareils seront déconnectés.`}
            secret
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={submit}
          />
        )}
      </Body>
    </Screen>
  );
};
