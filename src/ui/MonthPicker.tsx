import { StyleSheet, View } from 'react-native';
import { monthLabel, startOfMonth } from '../utils/date';
import { capitalize } from '../utils/format';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

type Props = {
  /** Premier jour du mois affiché. */
  month: Date;
  onChange: (month: Date) => void;
  /** Premier mois disponible ; sans limite s'il est absent. */
  first?: Date;
  /** Permet de dépasser le mois en cours. */
  future?: boolean;
};

/** Mois précédent et suivant, jusqu'au mois en cours. */
export const MonthPicker = ({ month, onChange, first, future = false }: Props) => (
  <View style={styles.row}>
    <IconButton
      icon="chevron-back"
      label="Mois précédent"
      onPress={() => onChange(startOfMonth(month, -1))}
      disabled={!!first && month <= startOfMonth(first)}
    />
    <Txt type="bodyStrong" accessibilityLiveRegion="polite">
      {capitalize(monthLabel(month))}
    </Txt>
    <IconButton
      icon="chevron-forward"
      label="Mois suivant"
      onPress={() => onChange(startOfMonth(month, 1))}
      disabled={!future && month >= startOfMonth(new Date())}
    />
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
