import { StyleSheet, View } from 'react-native';
import { useMoney } from '../../context/PrivacyContext';
import type { Budget } from '../../types';
import { Amount } from '../../ui/Amount';
import { BudgetBar } from '../../ui/BudgetBar';
import { Card } from '../../ui/Card';
import { Icon } from '../../ui/Icon';
import { Press } from '../../ui/Press';
import { Skeleton } from '../../ui/Skeleton';
import { Txt } from '../../ui/Txt';
import { budgetTotals, spendingPace } from '../../utils/budget';
import { formatPercent } from '../../utils/format';

type Props = { budgets: Budget[]; onPress: () => void };

/** « Reste à dépenser » : total des plafonds moins ce qui est déjà dépensé. */
export const RemainingCard = ({ budgets, onPress }: Props) => {
  const { money, amount, spoken } = useMoney();
  const { limit, spent, left, pct } = budgetTotals(budgets);
  const pace = spendingPace(pct);
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={`Reste à dépenser, ${spoken(left)} sur ${spoken(limit)}. ${pace}`}
      accessibilityHint="Ouvre les budgets"
    >
      <Card style={styles.card}>
        <View style={styles.label}>
          <Txt type="small" color="textSecondary">
            Reste à dépenser
          </Txt>
          <Icon name="chevron-forward" size={20} color="textSecondary" />
        </View>
        <View style={styles.amount}>
          <Amount value={left} type="amount" color={left < 0 ? 'danger' : 'text'} />
        </View>
        <BudgetBar pct={pct} legend />
        <View style={styles.detail}>
          <Txt type="small" color="textSecondary">
            {amount(spent)} sur {money(limit)}
          </Txt>
          <Txt type="small" color="textSecondary">
            {formatPercent(pct)}
          </Txt>
        </View>
        <Txt type="small" style={styles.pace}>
          {pace}
        </Txt>
      </Card>
    </Press>
  );
};

export const RemainingSkeleton = () => (
  <Card style={[styles.card, styles.skeleton]}>
    <Skeleton width={120} />
    <Skeleton width={160} height={32} />
    <Skeleton height={8} />
    <Skeleton width="72%" />
  </Card>
);

const styles = StyleSheet.create({
  card: { paddingVertical: 16 },
  skeleton: { gap: 12 },
  label: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  amount: { paddingTop: 4, paddingBottom: 16 },
  detail: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 8,
    paddingTop: 12,
  },
  pace: { paddingTop: 4 },
});
