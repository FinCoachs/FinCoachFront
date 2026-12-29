import { StyleSheet } from 'react-native';
import type { AccountType } from '../../constants/accounts';
import { OPERATORS } from '../../constants/operators';
import { Rows } from '../../ui/Card';
import { Icon } from '../../ui/Icon';
import { OperatorBadge } from '../../ui/OperatorBadge';
import { Press } from '../../ui/Press';
import { Sheet } from '../../ui/Sheet';
import { Txt } from '../../ui/Txt';
import { NEW_ACCOUNT, type OperatorChoice, operatorLabel, operatorsFor } from '../../utils/accountForm';

type Props = {
  visible: boolean;
  type: AccountType;
  value: OperatorChoice | null;
  onChange: (operator: OperatorChoice) => void;
  onClose: () => void;
};

/** Panneau « Choisir un opérateur », avec les opérateurs de ce type de compte. */
export const OperatorSheet = ({ visible, type, value, onChange, onClose }: Props) => {
  const choices: OperatorChoice[] = [...operatorsFor(type), 'other'];
  return (
    <Sheet visible={visible} title="Choisir un opérateur" onClose={onClose}>
      <Rows>
        {choices.map((choice) => (
          <Press
            key={choice}
            onPress={() => {
              onChange(choice);
              onClose();
            }}
            accessibilityRole="radio"
            accessibilityLabel={operatorLabel(choice)}
            accessibilityState={{ checked: choice === value }}
            style={styles.row}
          >
            <OperatorBadge
              name={operatorLabel(choice)}
              tint={choice === 'other' ? NEW_ACCOUNT.tint : OPERATORS[choice].tint}
              size={40}
            />
            <Txt style={styles.label}>{operatorLabel(choice)}</Txt>
            {choice === value && <Icon name="checkmark" color="primary" />}
          </Press>
        ))}
      </Rows>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8 },
  label: { flex: 1, minWidth: 0 },
});
