import {
  ActivityIndicator,
  type StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { IconName } from '../types';
import { createThemedStyles } from '../utils/themedStyles';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  size?: 'sm' | 'md';
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  iconPosition = 'left',
  size = 'md',
  loading = false,
  disabled = false,
  accessibilityHint,
  style,
}: Props) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const textColor = {
    primary: colors.onPrimary,
    secondary: colors.textPrimary,
    danger: colors.onDanger,
  }[variant];

  const iconNode = icon && <Ionicons name={icon} size={size === 'sm' ? 16 : 20} color={textColor} />;

  return (
    <TouchableOpacity
      style={[styles.button, styles[size], styles[variant], disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {iconPosition === 'left' && iconNode}
          <Text style={[styles.text, size === 'sm' && styles.textSm, { color: textColor }]}>{title}</Text>
          {iconPosition === 'right' && iconNode}
        </>
      )}
    </TouchableOpacity>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.sm },
    md: { minHeight: 52, borderRadius: 12, paddingHorizontal: SPACING.lg, paddingVertical: 12 },
    sm: { minHeight: 40, borderRadius: 10, paddingHorizontal: SPACING.md, paddingVertical: 8 },

    primary: {
      backgroundColor: colors.primary,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 5,
    },
    secondary: { backgroundColor: colors.inputBg, borderWidth: 1.5, borderColor: colors.border },
    danger: { backgroundColor: colors.danger },
    disabled: { opacity: 0.45, shadowOpacity: 0, elevation: 0 },

    text: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
    textSm: { fontSize: 14 },
  }),
);
