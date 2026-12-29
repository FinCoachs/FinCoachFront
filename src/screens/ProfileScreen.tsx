import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LegalButtons } from '../components/auth/LegalButtons';
import { APPEARANCE_NAMES, AppearanceSheet } from '../components/profile/AppearanceSheet';
import { PasswordForm } from '../components/profile/PasswordForm';
import { APP_VERSION } from '../config';
import { LEGAL_PAGES } from '../constants/legal';
import { useAuth, useUser } from '../context/AuthContext';
import { usePrivacy } from '../context/PrivacyContext';
import { useTheme } from '../context/ThemeContext';
import type { StackProps } from '../navigation/types';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Card, Rows } from '../ui/Card';
import { ConfirmSheet } from '../ui/ConfirmSheet';
import { Header } from '../ui/Header';
import { Body, Screen, Section } from '../ui/Screen';
import { SettingRow } from '../ui/SettingRow';
import { Sheet } from '../ui/Sheet';
import { Txt } from '../ui/Txt';

type Panel = 'password' | 'appearance' | 'signOut';

export const ProfileScreen = ({ navigation }: StackProps<'Profile'>) => {
  const { initial, signOut } = useAuth();
  const { fullName, email, photo } = useUser();
  const { appearance } = useTheme();
  const { hidden, toggleHidden } = usePrivacy();
  const [panel, setPanel] = useState<Panel | null>(null);
  const close = () => setPanel(null);

  return (
    <Screen>
      <Header title="Profil" onBack={() => navigation.goBack()} />
      <Body form>
        <View style={styles.person}>
          <Avatar initial={initial} photo={photo} />
          <View style={styles.names}>
            <Txt type="heading">{fullName || 'Mon profil'}</Txt>
            <Txt type="small" color="textSecondary">
              {email}
            </Txt>
          </View>
        </View>

        <Section title="Mon compte">
          <Card>
            <Rows>
              <SettingRow
                icon="person"
                label="Mes informations"
                onPress={() => navigation.navigate('ProfileInfo')}
              />
              <SettingRow
                icon="briefcase"
                label="Mon profil financier"
                onPress={() => navigation.navigate('FinancialProfile')}
              />
              <SettingRow icon="card" label="Mes comptes" onPress={() => navigation.navigate('Accounts')} />
            </Rows>
          </Card>
        </Section>

        <Section title="Réglages">
          <Card>
            <Rows>
              <SettingRow icon="lock-closed" label="Mot de passe" onPress={() => setPanel('password')} />
              <SettingRow
                icon="contrast"
                label="Apparence"
                value={APPEARANCE_NAMES[appearance]}
                onPress={() => setPanel('appearance')}
              />
              <SettingRow icon="eye-off" label="Masquer les montants" on={hidden} onPress={toggleHidden} />
            </Rows>
          </Card>
        </Section>

        <Section title="Assistance">
          {LEGAL_PAGES.length > 0 && <LegalButtons />}
          <Txt type="small" color="textSecondary">
            Version {APP_VERSION}
          </Txt>
        </Section>

        <Button label="Se déconnecter" variant="danger" onPress={() => setPanel('signOut')} />
      </Body>

      <Sheet visible={panel === 'password'} title="Mot de passe" onClose={close}>
        <PasswordForm />
      </Sheet>
      <AppearanceSheet visible={panel === 'appearance'} onClose={close} />
      <ConfirmSheet
        visible={panel === 'signOut'}
        title="Se déconnecter ?"
        text="Vos données restent enregistrées. Vous les retrouverez en vous reconnectant."
        keep="Rester connecté"
        onKeep={close}
        keepFirst
        confirm="Se déconnecter"
        onConfirm={signOut}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  person: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  names: { flex: 1, minWidth: 0 },
});
