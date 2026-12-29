import { Children, type ReactNode, isValidElement } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { GUTTER, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

type Props = { children: ReactNode; style?: StyleProp<ViewStyle> };

/** Surface d'un groupe : jamais de contour, une ombre légère en thème clair. */
export const Card = ({ children, style }: Props) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, boxShadow: colors.cardShadow }, style]}>
      {children}
    </View>
  );
};

/** Lignes d'un même groupe, séparées par un filet. */
export const Rows = ({ children }: { children: ReactNode }) => {
  const { colors } = useTheme();
  return Children.toArray(children).map((row, i) => (
    <View
      key={isValidElement(row) ? row.key : i}
      style={i > 0 && { borderTopWidth: 1, borderTopColor: colors.surfaceHigh }}
    >
      {row}
    </View>
  ));
};

const styles = StyleSheet.create({
  card: { paddingHorizontal: GUTTER, borderRadius: RADIUS.card },
});
