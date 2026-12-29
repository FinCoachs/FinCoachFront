import { StyleSheet } from 'react-native';
import type { CategoryStyle } from '../constants/categories';
import { CategoryIcon } from './CategoryIcon';
import { CheckMark } from './Checkbox';
import { Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  /** Case à cocher au lieu d'un choix unique. */
  multiple?: boolean;
  /** Retire la flèche des choix qui ne mènent pas à un autre écran. */
  arrow?: boolean;
  category?: CategoryStyle;
  error?: boolean;
  disabled?: boolean;
};

export const ChoiceRow = ({
  label,
  onPress,
  selected = false,
  multiple = false,
  arrow = false,
  category,
  error = false,
  disabled = false,
}: Props) => (
  <Press
    onPress={onPress}
    disabled={disabled}
    accessibilityRole={multiple ? 'checkbox' : 'radio'}
    accessibilityLabel={label}
    accessibilityState={{ checked: selected, disabled }}
    style={styles.row}
  >
    {category && <CategoryIcon {...category} />}
    <Txt type={selected && !multiple ? 'bodyStrong' : 'body'} style={styles.label}>
      {label}
    </Txt>
    {multiple && <CheckMark checked={selected} error={error} />}
    {!multiple && selected && <Icon name="checkmark" color="primary" />}
    {!multiple && !selected && arrow && <Icon name="chevron-forward" color="textSecondary" />}
  </Press>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8 },
  label: { flex: 1, minWidth: 0 },
});
