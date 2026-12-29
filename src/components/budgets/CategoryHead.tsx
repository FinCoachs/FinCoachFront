import { StyleSheet, View } from 'react-native';
import { useMoney } from '../../context/PrivacyContext';
import type { Category } from '../../types';
import { Amount } from '../../ui/Amount';
import { BUDGET_LOOK, BudgetBar } from '../../ui/BudgetBar';
import { Button } from '../../ui/Button';
import { CategoryIcon } from '../../ui/CategoryIcon';
import { Icon } from '../../ui/Icon';
import { Txt } from '../../ui/Txt';
import { budgetState, dailyAllowance, hasLimit } from '../../utils/budget';
import { isIncomeCategory } from '../../utils/categoryHistory';
import { daysInMonth, monthName } from '../../utils/date';
import { formatPercent } from '../../utils/format';

type Props = {
  category: Category;
  /** Dépensé ou reçu ce mois-ci. */
  total: number;
  onSetLimit: () => void;
};

/** Haut du détail d'une catégorie : ce qu'il reste, et le rythme à tenir. */
export const CategoryHead = ({ category, total, onSetLimit }: Props) => {
  const { money, amount } = useMoney();
  const now = new Date();
  const icon = <CategoryIcon icon={category.icon} tint={category.tint} />;

  if (!hasLimit(category)) {
    const income = isIncomeCategory(category);
    return (
      <View style={styles.head}>
        {icon}
        <View>
          <Txt type="small" color="textSecondary">
            {income ? 'Reçu' : 'Dépensé'} en {monthName(now)}
          </Txt>
          <Amount value={total} type="amount" />
        </View>
        {!income && (
          <>
            <Txt type="small" color="textSecondary">
              Aucun plafond pour cette catégorie.
            </Txt>
            <Button label="Fixer un plafond" variant="outline" small onPress={onSetLimit} />
          </>
        )}
      </View>
    );
  }

  const { plafond } = category;
  const left = plafond - total;
  const pct = Math.round((total / plafond) * 100);
  const state = budgetState(pct);
  const look = BUDGET_LOOK[state];
  const { days, perDay } = dailyAllowance(left, now);

  const pace = () => {
    if (left <= 0) return 'Le plafond est atteint pour ce mois.';
    if (perDay <= 0) return 'Le plafond est presque atteint pour ce mois.';
    if (days === 0) return 'Le mois se termine aujourd’hui.';
    return `Environ ${money(perDay)} par jour jusqu’au ${daysInMonth(now)}.`;
  };

  return (
    <View style={styles.head}>
      {icon}
      <View>
        <View style={styles.status}>
          {look.icon && <Icon name={look.icon} size={20} color={look.color} />}
          <Txt type="small" color={look.color}>
            {left < 0 ? 'Dépassé de' : 'Reste'}
          </Txt>
        </View>
        <Amount value={Math.abs(left)} type="amount" color={left < 0 ? 'danger' : 'text'} />
      </View>
      <View>
        <BudgetBar pct={pct} legend onBackground />
        <View style={styles.detail}>
          <Txt type="small" color="textSecondary">
            {amount(total)} sur {money(plafond)}
          </Txt>
          <Txt type="small" color="textSecondary">
            {formatPercent(pct)}
          </Txt>
        </View>
        <Txt type="small" style={styles.pace}>
          {pace()}
        </Txt>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  head: { gap: 12 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  detail: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: 8,
    paddingTop: 12,
  },
  pace: { paddingTop: 4 },
});
