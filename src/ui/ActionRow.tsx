import { StyleSheet, View } from 'react-native';
import type { ColorName } from '../constants/theme';
import { CategoryIcon } from './CategoryIcon';
import type { Glyph } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = { icon: Glyph; color?: ColorName; label: string; detail: string; onPress: () => void };

/** Action avec son icône et une ligne d'explication. */
export const ActionRow = ({ icon, color = 'text', label, detail, onPress }: Props) => (
  <Press onPress={onPress} accessibilityLabel={label} accessibilityHint={detail} style={styles.row}>
    <CategoryIcon icon={icon} color={color} />
    <View style={styles.text}>
      <Txt>{label}</Txt>
      <Txt type="small" color="textSecondary">
        {detail}
      </Txt>
    </View>
  </Press>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 12 },
  text: { flex: 1, minWidth: 0 },
});
