import { type DimensionValue, StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Card, Rows } from './Card';

type BlockProps = { width?: DimensionValue; height?: number; radius?: number };

/** Forme grise à la place d'un contenu qui charge. Rien pour le lecteur d'écran. */
export const Skeleton = ({ width = '100%', height = 16, radius = RADIUS.badge }: BlockProps) => {
  const { colors } = useTheme();
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height, borderRadius: radius, backgroundColor: colors.surfaceHigh }}
    />
  );
};

/** Place d'une ligne d'opération. */
const RowSkeleton = () => (
  <View style={styles.row}>
    <Skeleton width={40} height={40} radius={RADIUS.field} />
    <View style={styles.lines}>
      <Skeleton width="60%" />
      <Skeleton width="80%" height={12} />
    </View>
    <Skeleton width={72} />
  </View>
);

/** Place d'un budget. */
const BudgetSkeleton = () => (
  <View style={styles.budget}>
    <View style={styles.budgetTop}>
      <Skeleton width={40} height={40} radius={RADIUS.field} />
      <View style={styles.lines}>
        <Skeleton width="48%" />
        <Skeleton width="64%" height={12} />
      </View>
    </View>
    <Skeleton height={8} radius={RADIUS.full} />
  </View>
);

/** Carte de `count` lignes en cours de chargement. */
export const ListSkeleton = ({ count = 5, budget = false }: { count?: number; budget?: boolean }) => (
  <Card>
    <Rows>
      {Array.from({ length: count }, (_, i) =>
        budget ? <BudgetSkeleton key={i} /> : <RowSkeleton key={i} />,
      )}
    </Rows>
  </Card>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 72 },
  lines: { flex: 1, gap: 8 },
  budget: { gap: 12, paddingVertical: 16 },
  budgetTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
