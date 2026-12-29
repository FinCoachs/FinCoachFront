import { StyleSheet, View } from 'react-native';
import { initialsOf } from '../constants/operators';
import { ON_TINT, RADIUS, TINTS, type Tint } from '../constants/theme';
import { Txt } from './Txt';

type Props = { name: string; tint: Tint; size?: 24 | 40 };

/** Pastille d'un compte : teinte vive dans les deux thèmes, initiales sombres. */
export const OperatorBadge = ({ name, tint, size = 24 }: Props) => (
  <View
    aria-hidden
    importantForAccessibility="no-hide-descendants"
    style={[styles.badge, { width: size, height: size, backgroundColor: TINTS[tint].dark }]}
  >
    <Txt type="caption" style={styles.text} maxFontSizeMultiplier={1}>
      {initialsOf(name)}
    </Txt>
  </View>
);

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.badge },
  text: { color: ON_TINT },
});
