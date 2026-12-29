import { StyleSheet, View } from 'react-native';
import type { ColorName } from '../constants/theme';
import { useMoney } from '../context/PrivacyContext';
import type { Budget } from '../types';
import { type BudgetState, budgetState } from '../utils/budget';
import { formatPercent } from '../utils/format';
import { BudgetBar } from './BudgetBar';
import { CategoryIcon } from './CategoryIcon';
import { type Glyph, Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

const LOOK: Record<BudgetState, { icon: Glyph | null; color: ColorName }> = {
  ok: { icon: null, color: 'textSecondary' },
  near: { icon: 'warning', color: 'warning' },
  over: { icon: 'alert-circle', color: 'danger' },
};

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

  const status = (
    <View style={styles.status}>
      {LOOK[state].icon && <Icon name={LOOK[state].icon} size={20} color={LOOK[state].color} />}
      <Txt type="smallMedium" color={LOOK[state].color} style={styles.shrink}>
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
