import { useWindowDimensions, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { formatAmount, formatMoney } from '../utils/format';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  value: number;
  /** Le pavé numérique est ouvert : le curseur est visible. */
  active: boolean;
  onPress: () => void;
  label?: string;
};

/** Montant saisi en grand, sur le pavé de l'écran. Jamais masqué : on vérifie ce qu'on tape. */
export const AmountInput = ({ value, active, onPress, label = 'Montant' }: Props) => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  return (
    <View style={styles.box}>
      <Txt type="smallMedium" color="textSecondary" aria-hidden>
        {label}
      </Txt>
      <Press
        onPress={onPress}
        accessibilityLabel={`${label}, ${formatMoney(value)}`}
        accessibilityHint="Affiche le pavé numérique"
        style={styles.row}
      >
        <View style={styles.number}>
          <Txt
            type="amountLarge"
            color={value ? 'text' : 'placeholder'}
            tabular
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{ maxWidth: width - 112 }}
          >
            {formatAmount(value)}
          </Txt>
          {active && <View style={[styles.caret, { backgroundColor: colors.primary }]} />}
        </View>
        <Txt type="heading" color="textSecondary">
          FCFA
        </Txt>
      </Press>
    </View>
  );
};

const styles = StyleSheet.create({
  box: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 8, minHeight: 48 },
  number: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  caret: { width: 2, height: 40, borderRadius: 1 },
});
