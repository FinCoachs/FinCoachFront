import * as WebBrowser from 'expo-web-browser';
import { LEGAL_TEXTS } from '../../constants/legal';
import { Card, Rows } from '../../ui/Card';
import { Section } from '../../ui/Screen';
import { SettingRow } from '../../ui/SettingRow';
import { capitalize } from '../../utils/format';

/** Textes publiés, lus sans quitter l'application. Rien tant qu'aucun n'est en ligne. */
export const LegalSection = () =>
  LEGAL_TEXTS.length > 0 && (
    <Section title="Textes">
      <Card>
        <Rows>
          {LEGAL_TEXTS.map(({ label, url }) => (
            <SettingRow
              key={url}
              icon="document-text"
              label={capitalize(label)}
              onPress={() => WebBrowser.openBrowserAsync(url)}
            />
          ))}
        </Rows>
      </Card>
    </Section>
  );
