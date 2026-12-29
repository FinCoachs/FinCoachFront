import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { type Glyph, Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  /** Filtre actif, retiré par un appui. */
  removable?: boolean;
  icon?: Glyph;
  disabled?: boolean;
};

/** 36 de haut à l'œil, 48 au doigt. */
export const FilterChip = ({
  label,
  onPress,
  selected = false,
  removable = false,
  icon,
  disabled = false,
}: Props) => {
  const { colors } = useTheme();
  const border = selected ? 2 : removable ? 0 : 1;
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={removable ? `Retirer le filtre ${label}` : label}
      accessibilityState={{ selected, disabled }}
      aria-pressed={removable ? undefined : selected}
      style={styles.touch}
    >
      <View
        style={[
          styles.chip,
          {
            backgroundColor: selected || removable ? colors.surfaceHigh : 'transparent',
            borderWidth: border,
            borderColor: selected ? colors.primary : colors.fieldBorder,
            paddingHorizontal: 12 - border,
          },
        ]}
      >
        {selected && <Icon name="checkmark" size={20} />}
        {icon && !selected && <Icon name={icon} size={20} />}
        <Txt type="smallMedium" color={disabled ? 'textSecondary' : 'text'}>
          {label}
        </Txt>
        {removable && <Icon name="close" size={20} />}
      </View>
    </Press>
  );
};

const styles = StyleSheet.create({
  touch: { minHeight: 48, justifyContent: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 36, borderRadius: RADIUS.full },
});
