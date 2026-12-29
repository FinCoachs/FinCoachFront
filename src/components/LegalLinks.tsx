import { type StyleProp, Text, type TextStyle } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { LEGAL_PAGES } from '../constants/legal';
import { useTheme } from '../context/ThemeContext';

/** Vrai dès qu'au moins une page légale est publiée (voir src/config.ts). */
export const hasLegalPages = LEGAL_PAGES.length > 0;

/** « <prefix>les conditions d'utilisation et la politique de confidentialité ». */
export const LegalLinks = ({ prefix = '', style }: { prefix?: string; style?: StyleProp<TextStyle> }) => {
  const { colors } = useTheme();
  if (!hasLegalPages) return null;
  return (
    <Text style={[{ fontSize: 13, lineHeight: 20, color: colors.textSecondary }, style]}>
      {prefix}
      {LEGAL_PAGES.map(({ label, url }, i) => (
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
