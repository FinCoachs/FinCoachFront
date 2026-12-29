import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { FieldMessage } from './FieldMessage';
import { Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  label: string;
  value: string | null;
  placeholder?: string;
  onPress: () => void;
  /** Pastille ou icône à gauche de la valeur. */
  leading?: ReactNode;
  help?: string | null;
  /** Avertissement sous le champ : il n'empêche pas de continuer. */
  warning?: string | null;
  /** Choix à corriger : le contour passe en rouge. */
  error?: string | null;
  disabled?: boolean;
};

/** Champ qui ouvre un panneau de choix. */
export const SelectField = ({
  label,
  value,
  placeholder = 'Choisir',
  onPress,
  leading,
  help,
  warning,
  error,
  disabled = false,
}: Props) => {
  const { colors } = useTheme();
  const border = error ? 2 : 1;
  return (
    <View style={styles.field}>
      <Txt type="smallMedium" color="textSecondary" aria-hidden>
        {label}
      </Txt>
      <Press
        onPress={onPress}
        disabled={disabled}
        accessibilityLabel={`${label} : ${value ?? placeholder}`}
        accessibilityHint={error || warning || help || undefined}
        accessibilityState={{ disabled }}
        style={[
          styles.box,
          {
            backgroundColor: colors.field,
            borderWidth: border,
            borderColor: error ? colors.danger : disabled ? colors.surfaceHigh : colors.fieldBorder,
            paddingHorizontal: 16 - border,
          },
        ]}
      >
        {value !== null && leading}
        <Txt clip color={value === null ? 'placeholder' : 'text'} style={styles.value}>
          {value ?? placeholder}
        </Txt>
        <Icon name="chevron-down" size={20} color="textSecondary" />
      </Press>
      <FieldMessage error={error || warning} help={help} />
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: 8 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingVertical: 8,
    borderRadius: RADIUS.field,
  },
  value: { flex: 1 },
});
