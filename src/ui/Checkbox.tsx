import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { FieldMessage } from './FieldMessage';
import { Icon } from './Icon';
import { Press } from './Press';

/** Case seule, sans zone d'appui : la ligne qui la contient la fournit. */
export const CheckMark = ({ checked, error = false }: { checked: boolean; error?: boolean }) => {
  const { colors } = useTheme();
  return (
    <View
      aria-hidden
      style={[
        styles.box,
        {
          backgroundColor: checked ? colors.surfaceHigh : colors.field,
          borderWidth: checked || error ? 2 : 1,
          borderColor: error ? colors.danger : checked ? colors.primary : colors.fieldBorder,
        },
      ]}
    >
      {checked && <Icon name="checkmark" size={20} color="primary" />}
    </View>
  );
};

type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Texte lu en entier ; `children` peut contenir des liens. */
  label: string;
  error?: string | null;
  children: ReactNode;
};

export const Checkbox = ({ checked, onChange, label, error, children }: Props) => (
  <View>
    <View style={styles.row}>
      <Press
        onPress={() => onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        accessibilityState={{ checked }}
        style={styles.touch}
      >
        <CheckMark checked={checked} error={!!error} />
      </Press>
      <View style={styles.text}>{children}</View>
    </View>
    <FieldMessage error={error} />
  </View>
);

const styles = StyleSheet.create({
  box: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.badge },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
  touch: { width: 48, height: 48, marginLeft: -12, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0, paddingVertical: 12 },
});
