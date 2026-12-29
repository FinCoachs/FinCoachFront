import { StyleSheet, View } from 'react-native';
import { useMoney } from '../context/PrivacyContext';
import type { Account } from '../types';
import { maskNumber } from '../utils/format';
import { Amount } from './Amount';
import { Icon } from './Icon';
import { OperatorBadge } from './OperatorBadge';
import { Press, type PressProps } from './Press';
import { Txt } from './Txt';

type Props = {
  account: Account;
  onPress?: () => void;
  /** Ligne d'un panneau de choix : une coche marque le compte retenu. */
  choice?: boolean;
  selected?: boolean;
  /** Ligne à glisser : une poignée à droite, et les gestes de `SortableRows`. */
  sorting?: Partial<PressProps>;
};

export const AccountRow = ({ account, onPress, choice = false, selected = false, sorting }: Props) => {
  const { spoken } = useMoney();
  const { name, balance, tint, kind, displayNumber, archived } = account;
  const color = archived ? 'textSecondary' : balance < 0 ? 'danger' : 'text';
  return (
    <Press
      onPress={onPress}
      accessibilityRole={choice ? 'radio' : 'button'}
      accessibilityLabel={[name, kind, archived && 'archivé', spoken(balance)].filter(Boolean).join(', ')}
      accessibilityHint={sorting && 'Maintenez puis glissez pour changer l’ordre'}
      accessibilityState={choice ? { checked: selected } : undefined}
      {...sorting}
      style={styles.row}
    >
      <OperatorBadge name={name} tint={tint} size={40} />
      <View style={styles.text}>
        <Txt clip>{name}</Txt>
        <Txt type="small" color="textSecondary" clip>
          {displayNumber ? maskNumber(displayNumber) : kind}
        </Txt>
      </View>
      <View style={styles.amount}>
        <Amount value={balance} color={color} align="right" />
      </View>
      {choice && <View style={styles.check}>{selected && <Icon name="checkmark" color="primary" />}</View>}
      {sorting && <Icon name="reorder-three" color="textSecondary" />}
    </Press>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 8 },
  text: { flex: 1, minWidth: 0 },
  amount: { flexShrink: 0 },
  check: { width: 24 },
});
