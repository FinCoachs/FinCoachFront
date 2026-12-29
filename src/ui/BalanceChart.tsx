import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useMoney, usePrivacy } from '../context/PrivacyContext';
import { useTheme } from '../context/ThemeContext';
import { chartScale, linePath } from '../utils/balanceChart';
import { formatAxis } from '../utils/format';
import { Txt } from './Txt';

type Props = { points: number[]; start: string; end: string };

const HEIGHT = 160;

/** Courbe d'un solde. Elle disparaît avec les montants : sa forme en dit autant qu'eux. */
export const BalanceChart = ({ points, start, end }: Props) => {
  const { colors } = useTheme();
  const { hidden } = usePrivacy();
  const { spoken } = useMoney();

  if (hidden) {
    return (
      <Txt type="small" color="textSecondary">
        Courbe masquée avec les montants.
      </Txt>
    );
  }

  const scale = chartScale(points);
  const last = points[points.length - 1];
  const topOf = (value: number) => ((scale.max - value) / (scale.max - scale.min)) * HEIGHT;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Solde de ${spoken(points[0])} le ${start} à ${spoken(last)} le ${end}`}
    >
      <View style={styles.chart}>
        <View style={styles.axis}>
          {scale.ticks.map((tick) => (
            <Txt
              key={tick}
              type="caption"
              color="textSecondary"
              tabular
              maxFontSizeMultiplier={1.2}
              style={[styles.tick, { top: topOf(tick) - 8 }]}
            >
              {formatAxis(tick)}
            </Txt>
          ))}
        </View>
        <View style={styles.plot}>
          {scale.ticks.map((tick) => (
            <View
              key={tick}
              style={[styles.line, { top: topOf(tick), backgroundColor: colors.surfaceHigh }]}
            />
          ))}
          <Svg width="100%" height={HEIGHT} viewBox="0 0 100 100" preserveAspectRatio="none">
            <Path
              d={linePath(points, scale)}
              fill="none"
              stroke={colors.primary}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </Svg>
          <View
            style={[
              styles.dot,
              { top: topOf(last) - 6, backgroundColor: colors.primary, borderColor: colors.card },
            ]}
          />
        </View>
      </View>
      <View style={styles.dates}>
        <Txt type="caption" color="textSecondary">
          {start}
        </Txt>
        <Txt type="caption" color="textSecondary">
          {end}
        </Txt>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // La demi-hauteur d'une graduation dépasse en haut et en bas
  chart: { flexDirection: 'row', height: HEIGHT, marginTop: 8 },
  axis: { width: 48 },
  tick: { position: 'absolute', left: 0 },
  plot: { flex: 1, minWidth: 0 },
  line: { position: 'absolute', left: 0, right: 0, height: 1 },
  dot: { position: 'absolute', right: -6, width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  dates: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, paddingLeft: 48 },
});
