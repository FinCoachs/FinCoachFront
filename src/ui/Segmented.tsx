import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Press } from './Press';
import { Txt } from './Txt';

type Props<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Nom lu du groupe. */
  label: string;
  disabled?: boolean;
};

export const Segmented = <T extends string>({
  options,
  value,
  onChange,
  label,
  disabled = false,
}: Props<T>) => {
  const { colors } = useTheme();
  const compact = options.length > 2;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.group, { backgroundColor: colors.surfaceHigh }]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        const plain = compact ? 'smallMedium' : 'body';
        const strong = compact ? 'smallStrong' : 'bodyStrong';
        return (
          <Press
            key={option.value}
            onPress={() => onChange(option.value)}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected, disabled }}
            style={[
              styles.segment,
              selected && { backgroundColor: colors.card, borderColor: colors.primary, borderWidth: 2 },
            ]}
          >
            <Txt
              type={selected ? strong : plain}
              color={selected ? 'text' : 'textSecondary'}
              align="center"
              numberOfLines={2}
            >
              {option.label}
            </Txt>
          </Press>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  group: { flexDirection: 'row', minHeight: 48, borderRadius: RADIUS.field },
  segment: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderRadius: RADIUS.field,
  },
});
