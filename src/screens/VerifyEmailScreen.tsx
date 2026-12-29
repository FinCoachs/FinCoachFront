import { useState } from 'react';
import { AddressSheet } from '../components/auth/AddressSheet';
import { CodeStep } from '../components/auth/CodeStep';
import { useAuth } from '../context/AuthContext';
import { useVerifyEmail } from '../hooks/useVerifyEmail';
import { Header } from '../ui/Header';
import { Body, Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';

export const VerifyEmailScreen = () => {
  const { signOut } = useAuth();
  const form = useVerifyEmail();
  const [editing, setEditing] = useState(false);

  const edit = () => {
    form.clearAddressError();
    setEditing(true);
  };
  const save = async (email: string) => {
    if (await form.changeAddress(email)) setEditing(false);
  };

  return (
    <Screen>
      <Header title="Vérifiez votre e-mail" onBack={form.verified ? undefined : edit} />
      <Body form>
        <Txt color="textSecondary">
          Saisissez le code à 6 chiffres envoyé à <Txt type="bodyStrong">{form.email}</Txt>
        </Txt>
        <CodeStep
          step={form.step}
          done={form.verified ? 'Adresse vérifiée' : undefined}
          onChangeAddress={edit}
        />
      </Body>
      <AddressSheet
        visible={editing}
        email={form.email}
        saving={form.saving}
        error={form.addressError}
        onType={form.clearAddressError}
        onSave={save}
        onSignOut={signOut}
        onClose={() => setEditing(false)}
      />
    </Screen>
  );
};
