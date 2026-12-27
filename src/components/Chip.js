import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { createThemedStyles } from '../utils/themedStyles';

/** Option sélectionnable. `dotColor` ajoute une pastille, `icon` un pictogramme Ionicons. */
export const Chip = ({ label, selected = false, onPress, dotColor, icon, role = 'radio', disabled = false, style }) => {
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
      <Text style={[styles.text, selected && styles.textSelected]} numberOfLines={1}>{label}</Text>
    </TouchableOpacity>
  );
};

const getStyles = createThemedStyles((colors) => StyleSheet.create({
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 38,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: BORDER_RADIUS.full,
    borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.inputBg,
  },
  selected:     { borderColor: colors.primary, backgroundColor: `${colors.primary}18` },
  dot:          { width: 9, height: 9, borderRadius: 5 },
  text:         { fontSize: 13, fontWeight: '500', color: colors.textSecondary, flexShrink: 1 },
  textSelected: { fontWeight: '700', color: colors.primary },
}));
