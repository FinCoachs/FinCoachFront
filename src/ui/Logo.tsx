import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { FONTS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Txt } from './Txt';

type Props = {
  /** Hauteur du symbole. */
  size?: number;
  /** Symbole seul, sans le nom. */
  symbol?: boolean;
};

export const Logo = ({ size = 36, symbol = false }: Props) => {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="FinCoach"
      style={[styles.logo, { gap: Math.round(size * 0.2) }]}
    >
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Rect x={7} y={4} width={5} height={40} rx={2.5} fill={colors.text} />
        <Path d="M17 9h17a5.5 5.5 0 0 1 0 11H17a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z" fill={colors.primary} />
        <Path d="M17 25h9a5.5 5.5 0 0 1 0 11h-9a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z" fill={colors.primary} />
      </Svg>
      {!symbol && (
        <Txt
          maxFontSizeMultiplier={1}
          style={{
            fontSize: size * 0.75,
            lineHeight: size,
            letterSpacing: size * -0.0225,
            fontFamily: FONTS.bold,
          }}
        >
          FinCoach
        </Txt>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  logo: { flexDirection: 'row', alignItems: 'center' },
});
