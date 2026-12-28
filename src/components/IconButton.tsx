import { type StyleProp, StyleSheet, Text, TouchableOpacity, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import type { IconName } from '../types';
import { createThemedStyles } from '../utils/themedStyles';

const HIT_SLOP = { top: 6, bottom: 6, left: 6, right: 6 };

type Props = {
  icon: IconName;
  /** Obligatoire : c'est ce que lit TalkBack. */
  label: string;
  onPress: () => void;
  size?: number;
  color?: string;
  badge?: number;
  disabled?: boolean;
  /** Sans fond ni bordure. */
  plain?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Bouton réduit à une icône. */
export const IconButton = ({
  icon,
  label,
  onPress,
  size = 18,
  color,
  badge = 0,
  disabled = false,
  plain = false,
  style,
}: Props) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <TouchableOpacity
      style={[styles.button, !plain && styles.filled, disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <Ionicons name={icon} size={size} color={color ?? colors.textSecondary} />
      {badge > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    button: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    filled: { backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.borderLight },
    disabled: { opacity: 0.45 },
    badge: {
      position: 'absolute',
      top: -4,
      right: -4,
      minWidth: 17,
      height: 17,
      borderRadius: 9,
      paddingHorizontal: 4,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.danger,
    },
    badgeText: { color: colors.onDanger, fontSize: 9, fontWeight: '800' },
  }),
);
