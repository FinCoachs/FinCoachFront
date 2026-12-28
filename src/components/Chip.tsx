import { type StyleProp, StyleSheet, Text, TouchableOpacity, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { IconName } from '../types';
import { createThemedStyles } from '../utils/themedStyles';

type Props = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  /** Couleur de la pastille. */
  dotColor?: string;
  icon?: IconName;
  role?: 'radio' | 'checkbox' | 'button';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Option sélectionnable. */
export const Chip = ({
  label,
  selected = false,
  onPress,
  dotColor,
  icon,
  role = 'radio',
  disabled = false,
  style,
}: Props) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.selected, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={role === 'button' ? { disabled } : { disabled, checked: selected }}
    >
      {dotColor && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
      {icon && <Ionicons name={icon} size={16} color={selected ? colors.primary : colors.textSecondary} />}
      <Text style={[styles.text, selected && styles.textSelected]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      minHeight: 38,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: BORDER_RADIUS.full,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.inputBg,
    },
    selected: { borderColor: colors.primary, backgroundColor: `${colors.primary}18` },
    dot: { width: 9, height: 9, borderRadius: 5 },
    text: { fontSize: 13, fontWeight: '500', color: colors.textSecondary, flexShrink: 1 },
    textSelected: { fontWeight: '700', color: colors.primary },
  }),
);
