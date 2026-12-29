import { StyleSheet, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Body, Footer, Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';

/** Rien ne reste sur le téléphone quand cet écran s'affiche. */
export const AccountDeletedScreen = () => {
  const { backToWelcome } = useAuth();
  return (
    <Screen
      footer={
        <Footer raised>
          <Button label="Revenir à l’accueil" onPress={backToWelcome} />
        </Footer>
      }
    >
      <Body center>
        <View style={styles.message} accessibilityLiveRegion="polite">
          <Icon name="checkmark-circle" color="textSecondary" />
          <Txt type="title" align="center" accessibilityRole="header">
            Votre compte est supprimé.
          </Txt>
        </View>
      </Body>
    </Screen>
  );
};

const styles = StyleSheet.create({ message: { alignItems: 'center', gap: 16 } });
