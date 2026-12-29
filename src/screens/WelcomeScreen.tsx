import { StyleSheet, View } from 'react-native';
import { DashboardPreview } from '../components/auth/DashboardPreview';
import { LegalButtons } from '../components/auth/LegalButtons';
import { useAuth } from '../context/AuthContext';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Logo } from '../ui/Logo';
import { Body, Footer, Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';

export const WelcomeScreen = ({ navigation }: StackProps<'Welcome'>) => {
  const { notice } = useAuth();
  const signup = () => navigation.navigate('Signup');
  const login = () => navigation.navigate('Login');
  // Session expirée : la personne a déjà un compte
  const known = !!notice;

  return (
    <Screen
      footer={
        <Footer>
          <Button
            label={known ? 'J’ai déjà un compte' : 'Créer un compte'}
            onPress={known ? login : signup}
          />
          <Button
            label={known ? 'Créer un compte' : 'J’ai déjà un compte'}
            onPress={known ? signup : login}
            variant="outline"
          />
          <LegalButtons />
        </Footer>
      }
    >
      <Banner text={notice} />
      <Body form>
        <View style={styles.logo}>
          <Logo />
        </View>
        <DashboardPreview height={known ? 242 : 322} />
        <View style={styles.texts}>
          <Txt type="title" align="center" accessibilityRole="header">
            Votre argent, enfin sous contrôle.
          </Txt>
          <Txt color="textSecondary" align="center">
            Banque et Mobile Money réunis dans un seul coach intelligent.
          </Txt>
        </View>
      </Body>
    </Screen>
  );
};

const styles = StyleSheet.create({
  logo: { alignItems: 'center' },
  texts: { gap: 8 },
});
