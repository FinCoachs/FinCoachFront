import { type StyleProp, Text, type TextStyle } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { PRIVACY_URL, TERMS_URL } from '../config';
import { useTheme } from '../context/ThemeContext';

const LINKS = [
  { label: "conditions d'utilisation",      url: TERMS_URL },
  { label: 'politique de confidentialité', url: PRIVACY_URL },
].filter((link): link is { label: string; url: string } => !!link.url);

/** Vrai dès qu'au moins une page légale est publiée (voir src/config.ts). */
export const hasLegalPages = LINKS.length > 0;

/** « <prefix>les conditions d'utilisation et la politique de confidentialité ». */
export const LegalLinks = ({ prefix = '', style }: { prefix?: string; style?: StyleProp<TextStyle> }) => {
  const { colors } = useTheme();
  if (!hasLegalPages) return null;
  return (
    <Text style={[{ fontSize: 13, lineHeight: 20, color: colors.textSecondary }, style]}>
      {prefix}
      {LINKS.map(({ label, url }, i) => (
        <Text key={url}>
          {i > 0 && ' · '}
          <Text
            style={{ color: colors.primary, textDecorationLine: 'underline' }}
            onPress={() => WebBrowser.openBrowserAsync(url)}
            accessibilityRole="link"
          >
            {label}
          </Text>
        </Text>
      ))}
    </Text>
  );
};
