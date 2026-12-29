import { StyleSheet, View } from 'react-native';
import { useMoney } from '../../context/PrivacyContext';
import type { Budget } from '../../types';
import { Amount } from '../../ui/Amount';
import { BudgetBar } from '../../ui/BudgetBar';
import { Skeleton } from '../../ui/Skeleton';
import { Txt } from '../../ui/Txt';
import { budgetTotals, daysLeftLabel } from '../../utils/budget';

type Props = {
  budgets: Budget[];
  /** Faux pour un mois passé. */
  current: boolean;
};

/** Total des plafonds du mois, moins ce qui est dépensé. */
export const BudgetSummary = ({ budgets, current }: Props) => {
  const { money, amount } = useMoney();
  const { limit, spent, left, pct } = budgetTotals(budgets);
  const title = current ? 'Reste à dépenser' : 'Non dépensé';
  return (
    <View>
      <Txt type="small" color="textSecondary">
        {left < 0 ? 'Plafonds dépassés de' : title}
      </Txt>
      <View style={styles.amount}>
        <Amount value={Math.abs(left)} type="amount" color={left < 0 ? 'danger' : 'text'} />
      </View>
      <BudgetBar pct={pct} current={current} legend onBackground />
      <View style={styles.detail}>
        <Txt type="small" color="textSecondary">
          {amount(spent)} sur {money(limit)}
        </Txt>
        <Txt type="small" color="textSecondary">
          {current ? daysLeftLabel() : 'Mois terminé'}
        </Txt>
      </View>
    </View>
  );
};

export const BudgetSummarySkeleton = () => (
  <View style={styles.skeleton}>
    <Skeleton width={120} />
    <Skeleton width={180} height={32} />
    <Skeleton height={8} />
    <Skeleton width="64%" />
  </View>
);

const styles = StyleSheet.create({
  amount: { paddingTop: 4, paddingBottom: 16 },
  detail: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 8,
    paddingTop: 12,
  },
  skeleton: { gap: 12 },
});
