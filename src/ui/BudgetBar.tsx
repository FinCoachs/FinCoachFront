import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { type ColorName, DURATION, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { type BudgetState, budgetState, monthElapsedPct } from '../utils/budget';
import type { Glyph } from './Icon';
import { Txt } from './Txt';

/** Icône et couleur du texte qui accompagne la barre : la couleur n'est jamais seule à parler. */
export const BUDGET_LOOK: Record<BudgetState, { icon: Glyph | null; color: ColorName }> = {
  ok: { icon: null, color: 'textSecondary' },
  near: { icon: 'warning', color: 'warning' },
  over: { icon: 'alert-circle', color: 'danger' },
};

const BAR_COLOR: Record<BudgetState, ColorName> = {
  ok: 'income',
  near: 'warning',
  over: 'danger',
};

type Props = {
  pct: number;
  /** Repère du jour : seulement pour le mois en cours. */
  current?: boolean;
  /** Écrit « Aujourd’hui » sous le repère. */
  legend?: boolean;
  /** Posée sur le fond de l'écran et non sur une carte. */
  onBackground?: boolean;
};

const LEGEND_WIDTH = 96;

/** Part du plafond dépensée, avec le jour du mois en repère. */
export const BudgetBar = ({ pct, current = true, legend = false, onBackground = false }: Props) => {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const [grow] = useState(() => new Animated.Value(0));
  const state = budgetState(pct);
  const day = monthElapsedPct();
  // Une fois le plafond dépassé, le jour du mois n'apprend plus rien
  const marker = current && state !== 'over';

  useEffect(() => {
    Animated.timing(grow, {
      toValue: 1,
      duration: reduceMotion ? 0 : DURATION.move,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [grow, reduceMotion]);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${pct} % du plafond consommé${marker ? `, ${day} % du mois écoulé` : ''}`}
    >
      <View style={[styles.track, { backgroundColor: colors.track }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              width: `${Math.min(pct, 100)}%`,
              backgroundColor: colors[BAR_COLOR[state]],
              transform: [{ scaleX: grow }],
            },
          ]}
        />
        {marker && (
          <View
            style={[
              styles.marker,
              { left: `${day}%`, backgroundColor: onBackground ? colors.background : colors.card },
            ]}
          >
            <View style={[styles.markerLine, { backgroundColor: colors.text }]} />
          </View>
        )}
      </View>
      {marker && legend && (
        <View style={styles.legend}>
          <Txt
            type="caption"
            color="textSecondary"
            align="center"
            style={[styles.today, { left: `${day}%` }]}
          >
            Aujourd’hui
          </Txt>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: RADIUS.full },
  fill: { height: 8, borderRadius: RADIUS.full, transformOrigin: 'left' },
  // 2 de large, détouré de 2 par la couleur de la carte
  marker: {
    position: 'absolute',
    top: -6,
    width: 6,
    height: 20,
    marginLeft: -3,
    padding: 2,
    borderRadius: 3,
  },
  markerLine: { flex: 1, borderRadius: 1 },
  legend: { height: 24 },
  today: { position: 'absolute', top: 8, width: LEGEND_WIDTH, marginLeft: -LEGEND_WIDTH / 2 },
});
