import { usePreventRemove } from '@react-navigation/native';
import { LeaveSheet } from '../components/LeaveSheet';
import { CodeStep } from '../components/auth/CodeStep';
import { EmailField } from '../components/auth/EmailField';
import { PasswordSheet } from '../components/profile/PasswordSheet';
import { useLeaveGuard } from '../hooks/useLeaveGuard';
import { useProfileInfo } from '../hooks/useProfileInfo';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Header } from '../ui/Header';
import { Body, Footer, Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';

export const ProfileInfoScreen = ({ navigation }: StackProps<'ProfileInfo'>) => {
  const form = useProfileInfo();
  const coding = form.emailStep === 'code';
  const guard = useLeaveGuard(form.changed && !coding);
  // Depuis le code, la flèche et la touche retour ramènent au formulaire
  usePreventRemove(coding, form.backToForm);

  if (coding) {
    return (
      <Screen>
        <Header title="Vérifiez votre e-mail" onBack={form.backToForm} />
        <Body form>
          <Txt color="textSecondary">
            Saisissez le code à 6 chiffres envoyé à <Txt type="bodyStrong">{form.email}</Txt>
          </Txt>
          <CodeStep step={form.code} onChangeAddress={form.backToForm} />
        </Body>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <Footer raised>
          <Button label="Enregistrer" onPress={form.save} disabled={!form.changed} loading={form.saving} />
        </Footer>
      }
    >
      <Header title="Mes informations" close onBack={() => navigation.goBack()} />
      <Banner variant="error" text={form.error} action="Réessayer" onAction={form.save} busy={form.saving} />
      <Body form>
        <Field
          label="Nom complet"
          placeholder="Prénom et nom"
          value={form.name}
          onChangeText={form.setName}
          error={form.errors.name}
          maxLength={60}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
        />
        <EmailField
          value={form.email}
          onChange={form.setEmail}
          error={form.errors.email}
          help={form.emailHelp}
        />
      </Body>
      <PasswordSheet
        visible={form.emailStep === 'password'}
        text={`Un code sera ensuite envoyé à ${form.email}.`}
        action="Envoyer le code"
        saving={form.saving}
        error={form.passwordError}
        onType={form.clearPasswordError}
        onSubmit={form.askCode}
        onClose={form.backToForm}
      />
      <LeaveSheet guard={guard} />
    </Screen>
  );
};
