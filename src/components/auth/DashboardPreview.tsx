import { StyleSheet, View } from 'react-native';
import { DEFAULT_CATEGORIES } from '../../constants/categories';
import { RADIUS, TINTS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import type { Budget } from '../../types';
import { BudgetRow } from '../../ui/BudgetRow';
import { Card, Rows } from '../../ui/Card';
import { Section } from '../../ui/Screen';
import { BalanceSummary } from '../dashboard/BalanceSummary';
import { RemainingCard } from '../dashboard/RemainingCard';

const example = (name: string, spent: number, plafond: number): Budget => {
  const { icon, tint, type } = DEFAULT_CATEGORIES.find((c) => c.name === name) ?? DEFAULT_CATEGORIES[0];
  const pct = Math.round((spent / plafond) * 100);
  return { id: name, libelle: name, icon, tint, type, color: TINTS[tint].dark, spent, plafond, pct };
};

const BUDGETS = [
  example('Alimentation', 54_000, 65_000),
  example('Transport', 21_500, 38_000),
  example('Loisirs', 8_000, 20_000),
];

const nothing = () => {};

/** Vrai tableau de bord, avec des montants d'exemple : il suit le thème et ne vieillit pas. */
export const DashboardPreview = ({ height }: { height: number }) => {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Aperçu du tableau de bord"
      style={[styles.frame, { height, borderColor: colors.surfaceHigh }]}
    >
      <View
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={styles.content}
      >
        <BalanceSummary
          balance={761_750}
          movements={{ income: 330_000, expense: 207_500 }}
          onPress={nothing}
        />
        <RemainingCard budgets={BUDGETS} onPress={nothing} />
        <Section title="À surveiller">
          <Card>
            <Rows>
              {BUDGETS.map((budget) => (
                <BudgetRow key={budget.id} budget={budget} onPress={nothing} />
              ))}
            </Rows>
          </Card>
        </Section>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', borderWidth: 1, borderRadius: RADIUS.card },
  content: { position: 'absolute', top: 0, left: 0, right: 0, gap: 24, padding: 16 },
});
