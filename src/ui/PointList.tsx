import { StyleSheet, View } from 'react-native';
import { type ColorName, GUTTER } from '../constants/theme';
import { Card } from './Card';
import { CategoryIcon } from './CategoryIcon';
import type { Glyph } from './Icon';
import { Txt } from './Txt';

type Point = { icon: Glyph; color?: ColorName; title: string; text: string };

/** Quelques points à retenir, chacun avec son icône. */
export const PointList = ({ points }: { points: Point[] }) => (
  <Card style={styles.card}>
    {points.map(({ icon, color, title, text }) => (
      <View key={title} style={styles.point}>
        <CategoryIcon icon={icon} color={color} />
        <View style={styles.text}>
          <Txt type="bodyStrong" accessibilityRole="header">
            {title}
          </Txt>
          <Txt type="small" color="textSecondary">
            {text}
          </Txt>
        </View>
      </View>
    ))}
  </Card>
);

const styles = StyleSheet.create({
  card: { gap: 20, paddingVertical: GUTTER },
  point: { flexDirection: 'row', gap: 12 },
  text: { flex: 1, minWidth: 0 },
});
