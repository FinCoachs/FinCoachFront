import { StyleSheet, View } from 'react-native';
import { useMoney, usePrivacy } from '../context/PrivacyContext';
import { useTheme } from '../context/ThemeContext';
import { barTicks } from '../utils/balanceChart';
import { formatAxis } from '../utils/format';
import { Txt } from './Txt';

export type Bar = { label: string; value: number };

type Props = {
  /** Du plus ancien au mois en cours. */
  bars: Bar[];
  /** 0 : pas de plafond. */
  limit?: number;
};

const HEIGHT = 144;

/** Montant de chaque mois, avec la ligne du plafond. Il disparaît avec les montants. */
export const LimitBars = ({ bars, limit = 0 }: Props) => {
  const { colors } = useTheme();
  const { hidden } = usePrivacy();
  const { spoken, money } = useMoney();

  if (hidden) {
    return (
      <Txt type="small" color="textSecondary">
        Graphique masqué avec les montants.
      </Txt>
    );
  }

  const ticks = barTicks([limit, ...bars.map((b) => b.value)]);
  const heightOf = (value: number) => (value / ticks[0]) * HEIGHT;
  const colorOf = (value: number, i: number) => {
    if (limit && value > limit) return colors.danger;
    return i === bars.length - 1 ? colors.income : colors.textSecondary;
  };
  const reading = bars.map(({ label, value }) => `${label} ${spoken(value)}`).join(', ');

  return (
    <View>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={limit ? `${reading}, plafond ${spoken(limit)}` : reading}
      >
        <View style={styles.chart}>
          <View style={styles.axis}>
            {ticks.map((tick) => (
              <Txt
                key={tick}
                type="caption"
                color="textSecondary"
                tabular
                maxFontSizeMultiplier={1.2}
                style={[styles.tick, { bottom: heightOf(tick) - 8 }]}
              >
                {formatAxis(tick)}
              </Txt>
            ))}
          </View>
          <View style={styles.plot}>
            {ticks.map((tick) => (
              <View
                key={tick}
                style={[styles.line, { bottom: heightOf(tick), backgroundColor: colors.surfaceHigh }]}
              />
            ))}
            <View style={styles.bars}>
              {bars.map(({ label, value }, i) => (
                <View key={label} style={styles.column}>
                  <View
                    style={[styles.bar, { height: heightOf(value), backgroundColor: colorOf(value, i) }]}
                  />
                </View>
              ))}
            </View>
            {limit > 0 && (
              <View style={[styles.limit, { bottom: heightOf(limit) - 3, backgroundColor: colors.card }]}>
                <View style={[styles.limitLine, { backgroundColor: colors.text }]} />
              </View>
            )}
          </View>
        </View>
        <View style={styles.labels}>
          {bars.map(({ label }) => (
            <Txt
              key={label}
              type="caption"
              color="textSecondary"
              align="center"
              maxFontSizeMultiplier={1.2}
              style={styles.label}
            >
              {label}
            </Txt>
          ))}
        </View>
      </View>
      {limit > 0 && (
        <View style={styles.legend}>
          <View style={[styles.legendLine, { backgroundColor: colors.text }]} />
          <Txt type="small" color="textSecondary">
            Plafond, {money(limit)}
          </Txt>
        </View>
      )}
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
  bars: { flex: 1, flexDirection: 'row' },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: 24, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  // 2 de large, détouré de 2 par la couleur de la carte
  limit: { position: 'absolute', left: 0, right: 0, height: 6, paddingVertical: 2 },
  limitLine: { height: 2 },
  labels: { flexDirection: 'row', paddingTop: 12, paddingLeft: 48 },
  label: { flex: 1 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 12 },
  legendLine: { width: 16, height: 2 },
});
