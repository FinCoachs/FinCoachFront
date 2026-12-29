import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Txt } from './Txt';

type Props = { step: number; total: number };

/** « Étape 2 sur 3 », avec un segment par étape. */
export const StepBar = ({ step, total }: Props) => {
  const { colors } = useTheme();
  const text = `Étape ${step} sur ${total}`;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={text} style={styles.bar}>
      <View style={styles.segments}>
        {Array.from({ length: total }, (_, i) => (
          <View
            key={i}
            style={[styles.segment, { backgroundColor: i < step ? colors.income : colors.track }]}
          />
        ))}
      </View>
      <Txt type="caption" color="textSecondary">
        {text}
      </Txt>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: { gap: 8 },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 8, borderRadius: RADIUS.full },
});
