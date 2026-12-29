import * as WebBrowser from 'expo-web-browser';
import { StyleSheet, View } from 'react-native';
import { LEGAL_PAGES } from '../../constants/legal';
import { Press } from '../../ui/Press';
import { Txt } from '../../ui/Txt';
import { capitalize } from '../../utils/format';

/** Textes légaux publiés, lus dans l'application. Rien tant qu'aucun n'est en ligne. */
export const LegalButtons = () => (
  <View style={styles.row}>
    {LEGAL_PAGES.map(({ label, url }) => (
      <Press
        key={url}
        onPress={() => WebBrowser.openBrowserAsync(url)}
        accessibilityRole="link"
        accessibilityLabel={capitalize(label)}
        style={styles.link}
      >
        <Txt type="caption" color="textSecondary" style={styles.text}>
          {capitalize(label)}
        </Txt>
      </Press>
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 16 },
  link: { minHeight: 48, justifyContent: 'center' },
  text: { textDecorationLine: 'underline' },
});
