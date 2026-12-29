import { useState } from 'react';
import { DevicesSection } from '../components/security/DevicesSection';
import { LockSection } from '../components/security/LockSection';
import { PasswordChangeSheet } from '../components/security/PasswordChangeSheet';
import { useUser } from '../context/AuthContext';
import type { StackProps } from '../navigation/types';
import { Card } from '../ui/Card';
import { Header } from '../ui/Header';
import { Body, Screen, Section } from '../ui/Screen';
import { SettingRow } from '../ui/SettingRow';

export const SecurityScreen = ({ navigation }: StackProps<'Security'>) => {
  const { hasPassword } = useUser();
  const [changing, setChanging] = useState(false);
  const google = hasPassword === false;
  const label = google ? 'Définir un mot de passe' : 'Modifier le mot de passe';

  return (
    <Screen>
      <Header title="Sécurité" onBack={() => navigation.goBack()} />
      <Body form>
        <Section title="Mot de passe">
          <Card>
            <SettingRow
              icon="key"
              label={label}
              detail={google ? 'Vous vous connectez avec Google.' : undefined}
              onPress={() => setChanging(true)}
            />
          </Card>
        </Section>
        <LockSection />
        <DevicesSection />
      </Body>
      <PasswordChangeSheet visible={changing} title={label} onClose={() => setChanging(false)} />
    </Screen>
  );
};
