import { StyleSheet, View } from 'react-native';
import { useMoney } from '../../context/PrivacyContext';
import type { Budget } from '../../types';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { CategoryIcon } from '../../ui/CategoryIcon';
import { Txt } from '../../ui/Txt';
import { dailyAllowance } from '../../utils/budget';
import { plural } from '../../utils/format';

type Props = { budget: Budget; onPress: () => void };

/** Un seul conseil, sur le budget à garder en tête, avec son action. */
export const AdviceCard = ({ budget, onPress }: Props) => {
  const { money } = useMoney();
  const left = budget.plafond - budget.spent;
  const { days, perDay } = dailyAllowance(left);

  const advice = () => {
    if (left <= 0) {
      const ending = days > 0 ? ` Il reste ${plural(days, 'jour')}.` : '';
      return `le plafond est dépassé de ${money(-left)}.${ending}`;
    }
    if (days === 0) return `il reste ${money(left)} pour aujourd’hui.`;
    return `il reste ${money(left)} pour ${plural(days, 'jour')}, soit environ ${money(perDay)} par jour.`;
  };

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <CategoryIcon icon="bulb" color="warning" />
        <Txt style={styles.text}>
          {budget.libelle}
          {'\u00a0: '}
          {advice()}
        </Txt>
      </View>
      <Button label="Voir le budget" variant="outline" small onPress={onPress} />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { gap: 16, paddingVertical: 16 },
  row: { flexDirection: 'row', gap: 12 },
  text: { flex: 1, minWidth: 0 },
});
