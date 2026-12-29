import { StyleSheet, View } from 'react-native';
import type { ColorName, TypeName } from '../constants/theme';
import { usePrivacy } from '../context/PrivacyContext';
import { HIDDEN_AMOUNT, formatAmount, formatSigned } from '../utils/format';
import { Txt } from './Txt';

type Props = {
  value: number;
  type?: TypeName;
  color?: ColorName;
  /** Écrit le signe + ou −, toujours présent sur une dépense ou un revenu. */
  signed?: boolean;
  unit?: boolean;
  align?: 'left' | 'right';
};

/**
 * Montant seul sur sa ligne. Masqué, il garde sa place : la page ne bouge pas.
 * Dans une phrase, employer `useMoney`.
 */
export const Amount = ({
  value,
  type = 'bodyStrong',
  color = 'text',
  signed = false,
  unit = true,
  align = 'left',
}: Props) => {
  const { hidden } = usePrivacy();
  const large = type === 'amount' || type === 'amountLarge';
  const text = signed ? formatSigned(value) : formatAmount(value);
  return (
    <View style={styles.box}>
      <Txt
        type={type}
        color={color}
        align={align}
        tabular
        numberOfLines={1}
        adjustsFontSizeToFit
        style={hidden && styles.invisible}
        aria-hidden={hidden}
      >
        {text}
        {unit && (
          <Txt type={large ? 'heading' : type} color={color}>
            {'\u00a0FCFA'}
          </Txt>
        )}
      </Txt>
      {hidden && (
        <Txt
          type={type}
          color={color}
          align={align}
          accessibilityLabel="Montant masqué"
          style={[styles.mask, align === 'right' ? styles.right : styles.left]}
        >
          {HIDDEN_AMOUNT}
        </Txt>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  box: { maxWidth: '100%', flexShrink: 1 },
  invisible: { opacity: 0 },
  mask: { position: 'absolute', top: 0, letterSpacing: 0 },
  left: { left: 0 },
  right: { right: 0 },
});
