import { StyleSheet, View } from 'react-native';
import type { ColorName } from '../constants/theme';
import { type Glyph, Icon } from './Icon';
import { Txt } from './Txt';

type Props = { icon?: Glyph; color?: ColorName; children: string };

/** Explication courte dans la page, avec son icône. */
export const Note = ({ icon = 'information-circle', color = 'transfer', children }: Props) => (
  <View style={styles.note}>
    <Icon name={icon} size={20} color={color} />
    <Txt type="small" color="textSecondary" style={styles.text}>
      {children}
    </Txt>
  </View>
);

const styles = StyleSheet.create({
  note: { flexDirection: 'row', gap: 12 },
  text: { flex: 1, minWidth: 0 },
});
