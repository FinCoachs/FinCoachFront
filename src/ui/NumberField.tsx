import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { formatAmount, formatMoney } from '../utils/format';
import { FieldMessage } from './FieldMessage';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  label: string;
  value: number;
  /** Le pavé numérique écrit dans ce champ. */
  active: boolean;
  onPress: () => void;
  help?: string;
  error?: string | null;
};

/** Montant secondaire (frais, plafond, solde), saisi avec le pavé de l'écran. */
export const NumberField = ({ label, value, active, onPress, help, error }: Props) => {
  const { colors } = useTheme();
  const border = active || error ? 2 : 1;
  return (
    <View style={styles.field}>
      <Txt type="smallMedium" color="textSecondary" aria-hidden>
        {label}
      </Txt>
      <Press
        onPress={onPress}
        accessibilityLabel={`${label}, ${formatMoney(value)}`}
        accessibilityHint={error || help || 'Affiche le pavé numérique'}
        style={[
          styles.box,
          {
            backgroundColor: colors.field,
            borderWidth: border,
            borderColor: error ? colors.danger : active ? colors.primary : colors.fieldBorder,
            paddingHorizontal: 16 - border,
          },
        ]}
      >
        <Txt color={value ? 'text' : 'placeholder'} tabular>
          {formatAmount(value)}
        </Txt>
        {active && <View style={[styles.caret, { backgroundColor: colors.primary }]} />}
        <Txt color="textSecondary" align="right" style={styles.unit}>
          FCFA
        </Txt>
      </Press>
      <FieldMessage error={error} help={help} />
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: 8 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 56, borderRadius: RADIUS.field },
  caret: { width: 2, height: 20, borderRadius: 1 },
  unit: { flex: 1 },
});
