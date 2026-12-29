import { StyleSheet, View } from 'react-native';
import { type Glyph, Icon } from './Icon';
import { Txt } from './Txt';

type Props = { icon: Glyph; label: string; value: string };

/** Ligne de détail : ce que c'est à gauche, la valeur à droite. */
export const InfoRow = ({ icon, label, value }: Props) => (
  <View style={styles.row} accessible accessibilityLabel={`${label} : ${value}`}>
    <Icon name={icon} color="textSecondary" />
    <Txt type="small" color="textSecondary">
      {label}
    </Txt>
    <Txt align="right" textBreakStrategy="balanced" style={styles.value}>
      {value}
    </Txt>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8 },
  value: { flex: 1, minWidth: 0 },
});
