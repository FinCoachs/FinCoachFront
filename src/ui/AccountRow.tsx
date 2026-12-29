import { StyleSheet, View } from 'react-native';
import { useMoney } from '../context/PrivacyContext';
import type { Account } from '../types';
import { maskNumber } from '../utils/format';
import { Amount } from './Amount';
import { Icon } from './Icon';
import { OperatorBadge } from './OperatorBadge';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  account: Account;
  onPress: () => void;
  /** Ligne d'un panneau de choix : une coche marque le compte retenu. */
  choice?: boolean;
  selected?: boolean;
  disabled?: boolean;
};

export const AccountRow = ({
  account,
  onPress,
  choice = false,
  selected = false,
  disabled = false,
}: Props) => {
  const { spoken } = useMoney();
  const { name, balance, tint, kind, displayNumber } = account;
  const detail = displayNumber ? maskNumber(displayNumber) : kind;
  const color = disabled ? 'textSecondary' : balance < 0 ? 'danger' : 'text';
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={choice ? 'radio' : 'button'}
      accessibilityLabel={`${name}, ${kind}, ${spoken(balance)}`}
      accessibilityState={choice ? { checked: selected, disabled } : { disabled }}
      style={styles.row}
    >
      <OperatorBadge name={name} tint={tint} size={40} />
      <View style={styles.text}>
        <Txt clip>{name}</Txt>
        <Txt type="small" color="textSecondary" clip>
          {detail}
        </Txt>
      </View>
      <View style={styles.amount}>
        <Amount value={balance} color={color} align="right" />
      </View>
      {choice && <View style={styles.check}>{selected && <Icon name="checkmark" color="primary" />}</View>}
    </Press>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 8 },
  text: { flex: 1, minWidth: 0 },
  amount: { flexShrink: 0 },
  check: { width: 24 },
});
