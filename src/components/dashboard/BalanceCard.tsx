import { useMemo } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { BORDER_RADIUS, SPACING, getShadow } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { usePulse } from '../../hooks/usePulse';
import type { Transaction } from '../../types';
import { buildTrendPath, dailyRunningNet } from '../../utils/chart';
import { formatAmount } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';

const CHART_HEIGHT = 90;

const StatsButton = ({ onPress }: { onPress: () => void }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const pulse = usePulse(750);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 0.7] });
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel="Voir les statistiques"
    >
      <Animated.View style={[styles.statsButton, { transform: [{ scale }], opacity }]}>
        <Ionicons name="bar-chart" size={20} color={colors.onPrimary} />
      </Animated.View>
    </TouchableOpacity>
  );
};

const Stat = ({ label, value, color }: { label: string; value: string; color: string }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.stat} accessible>
      <View style={[styles.statDot, { backgroundColor: color }]} />
      <View>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
      </View>
    </View>
  );
};

type Props = {
  totalBalance: number;
  income: number;
  expense: number;
  transactions: Transaction[];
  onStatsPress: () => void;
};

export const BalanceCard = ({ totalBalance, income, expense, transactions, onStatsPress }: Props) => {
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors);
  const chartWidth = Math.max(useWindowDimensions().width - 2 * (SPACING.marginX + SPACING.stackLg + 1), 0);

  const path = useMemo(
    () => buildTrendPath(dailyRunningNet(transactions, 7), chartWidth, CHART_HEIGHT),
    [transactions, chartWidth],
  );

  return (
    <View style={[styles.card, getShadow(isDark).md]}>
      <View style={styles.top}>
        <View style={styles.flex} accessible>
          <Text style={styles.label}>Solde total</Text>
          <Text style={styles.amount} adjustsFontSizeToFit numberOfLines={1}>
            {formatAmount(totalBalance)} <Text style={styles.currency}>FCFA</Text>
          </Text>
        </View>
        <StatsButton onPress={onStatsPress} />
      </View>

      <View accessible accessibilityRole="image" accessibilityLabel="Évolution du solde sur 7 jours">
        <Svg width={chartWidth} height={CHART_HEIGHT}>
          <Defs>
            <LinearGradient id="balanceTrend" x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0%" stopColor={colors.primaryDark} stopOpacity="0.25" />
              <Stop offset="100%" stopColor={colors.primaryDark} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Path d={path.area} fill="url(#balanceTrend)" />
          <Path d={path.line} fill="none" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" />
        </Svg>
        <Text style={styles.caption}>Évolution sur 7 jours</Text>
      </View>

      <View style={styles.stats}>
        <Stat label="Revenus du mois" value={`+${formatAmount(income)}`} color={colors.income} />
        <Stat label="Dépenses du mois" value={`-${formatAmount(expense)}`} color={colors.expense} />
      </View>
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    card: {
      gap: SPACING.stackMd,
      padding: SPACING.stackLg,
      borderRadius: BORDER_RADIUS.xl,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    top: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    label: {
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: colors.textSecondary,
      marginBottom: 4,
    },
    amount: { fontSize: 34, fontWeight: '800', letterSpacing: -1, color: colors.textPrimary },
    currency: { fontSize: 16, fontWeight: '500', color: colors.textSecondary },
    caption: { fontSize: 11, color: colors.textSecondary, textAlign: 'right' },
    statsButton: {
      width: 46,
      height: 46,
      borderRadius: 23,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
    },
    stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    stat: { flex: 1, minWidth: 120, flexDirection: 'row', alignItems: 'center', gap: 8 },
    statDot: { width: 8, height: 8, borderRadius: 4 },
    statLabel: { fontSize: 11, color: colors.textSecondary },
    statValue: { fontSize: 14, fontWeight: '700' },
  }),
);
