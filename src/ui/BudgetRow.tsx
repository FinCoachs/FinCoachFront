import { StyleSheet, View } from 'react-native';
import { useMoney } from '../context/PrivacyContext';
import type { Budget } from '../types';
import { budgetState } from '../utils/budget';
import { formatPercent } from '../utils/format';
import { BUDGET_LOOK, BudgetBar } from './BudgetBar';
import { CategoryIcon } from './CategoryIcon';
import { Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  budget: Budget;
  onPress: () => void;
  /** Ajoute « 54 000 sur 65 000 FCFA » : écran Budgets. */
  detailed?: boolean;
  /** Faux pour un mois passé : pas de repère du jour. */
  current?: boolean;
};

export const BudgetRow = ({ budget, onPress, detailed = false, current = true }: Props) => {
  const { money, amount, spoken } = useMoney();
  const { libelle, spent, plafond, pct, icon, tint } = budget;
  const state = budgetState(pct);
  const verb = state === 'over' ? 'Dépassé de' : 'Reste';
  const left = Math.abs(plafond - spent);

  const look = BUDGET_LOOK[state];
  const status = (
    <View style={styles.status}>
      {look.icon && <Icon name={look.icon} size={20} color={look.color} />}
      <Txt type="smallMedium" color={look.color} style={styles.shrink}>
        {verb} {money(left)}
      </Txt>
    </View>
  );

  return (
    <Press
      onPress={onPress}
      accessibilityLabel={`${libelle}, ${formatPercent(pct)} du plafond, ${verb} ${spoken(left)}`}
      style={styles.row}
    >
      <View style={styles.top}>
        <CategoryIcon icon={icon} tint={tint} />
        <View style={styles.text}>
          <View style={styles.title}>
            <Txt clip>{libelle}</Txt>
            <Txt type="bodyStrong" tabular>
              {formatPercent(pct)}
            </Txt>
          </View>
          {detailed ? (
            <Txt type="small" color="textSecondary">
              {amount(spent)} sur {money(plafond)}
            </Txt>
          ) : (
            status
          )}
        </View>
      </View>
      <BudgetBar pct={pct} current={current} />
      {detailed && status}
    </Press>
  );
};

const styles = StyleSheet.create({
  row: { gap: 12, paddingVertical: 16 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, minWidth: 0 },
  title: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  shrink: { flexShrink: 1 },
});
