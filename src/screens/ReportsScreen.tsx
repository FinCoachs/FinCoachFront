import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import { AppHeader, Chip, EmptyState, ErrorBanner, ProgressBar, Screen } from '../components';
import { BORDER_RADIUS, SPACING } from '../constants/theme';
import { useCategories } from '../context/CategoriesContext';
import { useTheme } from '../context/ThemeContext';
import { useTransactions } from '../context/TransactionsContext';
import type { StackProps } from '../navigation/types';
import type { IconName } from '../types';
import { donutSegment } from '../utils/chart';
import type { Period } from '../utils/date';
import { formatAmount } from '../utils/format';
import { type ReportSlice, buildReport, percentChange } from '../utils/reports';
import { createThemedStyles } from '../utils/themedStyles';

const PERIODS: { id: Period; label: string; compare: string }[] = [
  { id: 'Semaine', label: '7 derniers jours', compare: 'Comparé aux 7 jours précédents' },
  { id: 'Mois', label: 'Ce mois-ci', compare: 'Comparé au mois précédent entier' },
  { id: '3 mois', label: '3 derniers mois', compare: 'Comparé aux 3 mois précédents' },
];

const DONUT = { center: 80, outer: 78, inner: 52 };

const Donut = ({ slices, total }: { slices: ReportSlice[]; total: number }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const starts = slices.map((_, i) => slices.slice(0, i).reduce((sum, s) => sum + s.value, 0));
  const toDegrees = (value: number) => (value / total) * 360;
  const [top] = slices;
  return (
    <View
      style={styles.donut}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${top.label} représente ${top.pct} % des dépenses`}
    >
      <Svg width={DONUT.center * 2} height={DONUT.center * 2}>
        {slices.map((s, i) => (
          <Path
            key={s.id}
            d={donutSegment(toDegrees(starts[i]), toDegrees(starts[i] + s.value), DONUT)}
            fill={s.color ?? colors.primary}
          />
        ))}
      </Svg>
      <View style={styles.donutCenter}>
        <Text style={styles.donutPct}>{top.pct}%</Text>
        <Text style={styles.caption} numberOfLines={1}>
          {top.label}
        </Text>
      </View>
    </View>
  );
};

type CompareCardProps = {
  label: string;
  icon: IconName;
  current: number;
  previous: number;
  color: string;
  increaseIsGood: boolean;
};

const CompareCard = ({ label, icon, current, previous, color, increaseIsGood }: CompareCardProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const change = percentChange(current, previous);
  const isGood = !change || change > 0 === increaseIsGood;
  const tint = isGood ? colors.income : colors.expense;
  return (
    <View style={styles.compare} accessible>
      <View style={styles.compareTop}>
        <Ionicons name={icon} size={18} color={color} />
        <Text style={styles.caption}>{label}</Text>
      </View>
      <Text style={[styles.compareAmount, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {formatAmount(current)}
      </Text>
      <Text style={styles.caption}>FCFA</Text>
      {change === null ? (
        <Text style={styles.caption}>Pas de comparaison</Text>
      ) : (
        <View style={styles.change}>
          {change !== 0 && <Ionicons name={change > 0 ? 'arrow-up' : 'arrow-down'} size={13} color={tint} />}
          <Text style={[styles.changeText, { color: tint }]}>
            {change === 0 ? 'Stable' : `${Math.abs(change)}%`}
          </Text>
        </View>
      )}
    </View>
  );
};

export const ReportsScreen = ({ navigation }: StackProps<'Reports'>) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const { transactions, loading, error, reload, isHistoryTruncated } = useTransactions();
  const { categories } = useCategories();
  const [period, setPeriod] = useState(PERIODS[1]);

  const { current, previous, slices } = useMemo(
    () => buildReport(transactions, categories, period.id),
    [transactions, categories, period],
  );
  const isEmpty = current.expense === 0 && current.income === 0;

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader title="Statistiques" subtitle={period.label} onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.periods} accessibilityRole="radiogroup">
          {PERIODS.map((p) => (
            <Chip key={p.id} label={p.id} selected={p.id === period.id} onPress={() => setPeriod(p)} />
          ))}
        </View>

        <ErrorBanner message={error} onRetry={() => reload({ force: true })} loading={loading} />
        {isHistoryTruncated && (
          <Text style={styles.notice}>
            Votre historique est trop long pour être chargé en entier : les périodes anciennes peuvent être
            incomplètes.
          </Text>
        )}

        <View style={styles.compareRow}>
          <CompareCard
            label="Dépenses"
            icon="arrow-up-circle-outline"
            current={current.expense}
            previous={previous.expense}
            color={colors.expense}
            increaseIsGood={false}
          />
          <CompareCard
            label="Revenus"
            icon="arrow-down-circle-outline"
            current={current.income}
            previous={previous.income}
            color={colors.income}
            increaseIsGood
          />
        </View>
        <Text style={[styles.caption, styles.centered]}>{period.compare}</Text>

        {slices.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.title} accessibilityRole="header">
              Répartition des dépenses
            </Text>
            <Donut slices={slices} total={current.expense} />
            {slices.map((s) => (
              <View key={s.id} style={styles.category} accessible>
                <View style={styles.categoryTop}>
                  <View style={[styles.dot, { backgroundColor: s.color ?? colors.primary }]} />
                  <Text style={styles.categoryName} numberOfLines={1}>
                    {s.label}
                  </Text>
                  <Text style={styles.caption}>
                    {formatAmount(s.value)} FCFA · {s.pct}%
                  </Text>
                </View>
                <ProgressBar pct={s.pct} color={s.color ?? colors.primary} label={s.label} />
              </View>
            ))}
          </View>
        )}

        {isEmpty && !error && (
          <EmptyState
            icon="bar-chart-outline"
            title={loading ? 'Chargement…' : 'Aucune donnée sur cette période'}
            hint={loading ? undefined : 'Ajoutez ou importez des transactions pour voir vos statistiques.'}
          />
        )}
      </ScrollView>
    </Screen>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    content: { padding: SPACING.marginX, gap: SPACING.stackMd },
    periods: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    notice: { fontSize: 13, lineHeight: 18, color: colors.warning },
    caption: { fontSize: 12, color: colors.textSecondary },
    centered: { textAlign: 'center' },

    card: {
      gap: SPACING.stackMd,
      padding: SPACING.stackLg,
      borderRadius: BORDER_RADIUS.xl,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    title: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },

    donut: { alignSelf: 'center' },
    donutCenter: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 34,
    },
    donutPct: { fontSize: 22, fontWeight: '800', color: colors.textPrimary },

    category: { gap: 6 },
    categoryTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    categoryName: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    dot: { width: 10, height: 10, borderRadius: 5 },

    compareRow: { flexDirection: 'row', gap: 12 },
    compare: {
      flex: 1,
      gap: 4,
      padding: SPACING.stackMd,
      borderRadius: BORDER_RADIUS.lg,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    compareTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    compareAmount: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
    change: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    changeText: { fontSize: 13, fontWeight: '700' },
  }),
);
