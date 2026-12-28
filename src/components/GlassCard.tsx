import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { BORDER_RADIUS, SPACING, getShadow } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

export const GlassCard = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => {
  const { colors, isDark } = useTheme();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.cardBg, borderColor: colors.glassBorder },
        getShadow(isDark).md,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: BORDER_RADIUS.lg, borderWidth: 1, padding: SPACING.marginX, gap: SPACING.stackMd },
});
