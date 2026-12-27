import { StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

/** `pct` peut dépasser 100 : la barre reste pleine, la valeur annoncée est la vraie. */
export const ProgressBar = ({ pct, color, height = 6, label }) => {
  const { colors } = useTheme();
  const width = Math.min(Math.max(pct, 0), 100);
  return (
    <View
      style={[styles.track, { height, borderRadius: height / 2, backgroundColor: colors.surfaceContainerHigh }]}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ text: `${pct} %` }}
    >
      <View style={{ width: `${width}%`, height: '100%', borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
};

const styles = StyleSheet.create({ track: { overflow: 'hidden' } });
